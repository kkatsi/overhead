import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { L1, L2 } from '../domain/orbit/fixtures'
import { getTle, type Tle } from './tle'

const TLE_URL = 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE'
const HOUR = 3_600_000
const now = Date.parse('2026-12-22T00:00:00Z')
const answer = `ISS (ZARYA)             \r\n${L1}\r\n${L2}\r\n`
const html = '<!DOCTYPE html>\n<html>\n<body>Down for maintenance</body>\n</html>\n'

// Differs from the fetched lines, so a test can tell the two apart.
const OLD_L1 = L1.replace('999', '998')
const copy = (fetchedAt: number): Tle => ({ line1: OLD_L1, line2: L2, fetchedAt })
const fresh: Tle = { line1: L1, line2: L2, fetchedAt: now }

const getItem = vi.fn<Storage['getItem']>()
const setItem = vi.fn<Storage['setItem']>()
const fetchFn = vi.fn<typeof fetch>()
const get = (at = now) => getTle(at, { getItem, setItem }, fetchFn)
const store = (value: unknown) =>
  getItem.mockImplementation((key) => (key === 'overhead.tle' ? JSON.stringify(value) : null))
const refuse = () => Promise.reject(new TypeError('Failed to fetch'))

beforeEach(() => {
  getItem.mockReset().mockReturnValue(null)
  setItem.mockReset()
  fetchFn.mockReset().mockImplementation(async () => new Response(answer))
})

afterEach(() => vi.useRealTimers())

test.each([0, 12 * HOUR - 1])('a copy %d ms old is returned without a fetch', async (age) => {
  store(copy(now - age))
  expect(await get()).toEqual(copy(now - age))
  expect(fetchFn).not.toHaveBeenCalled()
})

test.each([
  ['no copy', null],
  ['a 12 h old copy', copy(now - 12 * HOUR)],
  ['a copy from the future', copy(now + 1)],
])('%s: fetches and stores new lines', async (_what, stored) => {
  store(stored)
  expect(await get()).toEqual(fresh)
  expect(fetchFn.mock.calls.map(([url]) => url)).toEqual([TLE_URL])
  expect(setItem).toHaveBeenCalledOnce()
  expect(setItem.mock.calls[0][0]).toBe('overhead.tle')
  expect(JSON.parse(setItem.mock.calls[0][1])).toEqual(fresh)
})

const failures: [string, typeof fetch][] = [
  ['a rejected fetch', refuse],
  ['a 503', async () => new Response(answer, { status: 503 })],
  ['an HTML page', async () => new Response(html)],
  ['a missing line 1', async () => new Response(`ISS (ZARYA)\r\n${L2}\r\n`)],
  ['a missing line 2', async () => new Response(`ISS (ZARYA)\r\n${L1}\r\n`)],
]

test.each(failures)('%s falls back to the stored copy and keeps it', async (_what, failure) => {
  const old = copy(now - 30 * 24 * HOUR)
  store(old)
  fetchFn.mockImplementation(failure)
  expect(await get()).toEqual(old)
  expect(setItem).not.toHaveBeenCalled()
})

test.each(failures)('%s with no copy throws no-orbit', async (_what, failure) => {
  fetchFn.mockImplementation(failure)
  await expect(get()).rejects.toThrow('no-orbit')
  expect(setItem).not.toHaveBeenCalled()
})

test('a failed fetch falls back to a copy from the future', async () => {
  store(copy(now + HOUR))
  fetchFn.mockImplementation(refuse)
  expect(await get()).toEqual(copy(now + HOUR))
})

test('a copy too old to propagate is not usable', async () => {
  store(copy(now))
  fetchFn.mockImplementation(refuse)
  await expect(get(Date.parse('2039-12-08T18:00Z'))).rejects.toThrow('no-orbit')
})

test.each([
  ['invalid JSON', '{'],
  ['null', 'null'],
  ['a number', '42'],
  ['no lines', JSON.stringify({ fetchedAt: now })],
  ['a cut line', JSON.stringify({ ...fresh, line2: L2.slice(0, -1) })],
  ['garbage lines', JSON.stringify({ line1: 'hello', line2: 'world', fetchedAt: now })],
  ['no fetchedAt', JSON.stringify({ line1: OLD_L1, line2: L2 })],
  ['a text fetchedAt', JSON.stringify({ ...copy(now), fetchedAt: String(now) })],
])('a stored value with %s counts as no copy', async (_what, value) => {
  getItem.mockReturnValue(value)
  expect(await get()).toEqual(fresh)
  fetchFn.mockImplementation(refuse)
  await expect(get()).rejects.toThrow('no-orbit')
})

test.each([
  ['read', getItem],
  ['write', setItem],
])('storage that throws on %s does not lose the fetched lines', async (_what, method) => {
  method.mockImplementation(() => {
    throw new DOMException('refused', 'SecurityError')
  })
  expect(await get()).toEqual(fresh)
})

/** Never ends by itself, but rejects when aborted, as a real request does. */
const stall = (signal: AbortSignal) =>
  new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))

test.each<[string, typeof fetch]>([
  ['before the answer', (_url, init) => stall(init!.signal!)],
  [
    'in the body, after a 6 s wait for the answer',
    async (_url, init) => {
      await new Promise((resolve) => setTimeout(resolve, 6_000))
      return Object.assign(new Response(), { text: () => stall(init!.signal!) })
    },
  ],
])('a stall %s fails after 10 s in total', async (_where, stalled) => {
  vi.useFakeTimers()
  fetchFn.mockImplementation(stalled)
  const settled = vi.fn()
  get().catch(settled)
  await vi.advanceTimersByTimeAsync(9_999)
  expect(settled).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(settled).toHaveBeenCalledWith(new Error('no-orbit'))

  const old = copy(now - 24 * HOUR)
  store(old)
  const pending = get()
  await vi.advanceTimersByTimeAsync(10_000)
  expect(await pending).toEqual(old)
})
