import { twoline2satrec } from 'satellite.js'
import { propagateAt } from '../domain/orbit/iss'

export type Tle = { line1: string; line2: string; fetchedAt: number }

const TLE_URL = 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE'
const KEY = 'overhead.tle'
const FRESH_MS = 12 * 60 * 60 * 1000
const TIMEOUT_MS = 10_000

/** Falls back to a stored copy of any age: check `fetchedAt`. Throws `no-orbit` when there is none. */
export async function getTle(
  now: number,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fetchFn: typeof fetch,
): Promise<Tle> {
  const stored = readStored(now, storage)
  if (stored && stored.fetchedAt <= now && now - stored.fetchedAt < FRESH_MS) return stored

  let tle: Tle
  try {
    tle = await fetchTle(now, fetchFn)
  } catch {
    if (stored) return stored
    throw new Error('no-orbit')
  }
  try {
    storage.setItem(KEY, JSON.stringify(tle))
  } catch {
    // Full or blocked storage only costs a new fetch next time.
  }
  return tle
}

/** The orbit for the app, from the browser's own storage and network. */
export function loadTle(now: number): Promise<Tle> {
  return getTle(now, browserStorage(), fetch)
}

/** Reading `localStorage` itself throws when site data is blocked. */
function browserStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    return localStorage
  } catch {
    return { getItem: () => null, setItem: () => {} }
  }
}

function readStored(now: number, storage: Pick<Storage, 'getItem'>): Tle | null {
  try {
    return checkTle(JSON.parse(storage.getItem(KEY) ?? 'null'), now)
  } catch {
    return null
  }
}

async function fetchTle(now: number, fetchFn: typeof fetch): Promise<Tle> {
  const controller = new AbortController()
  // Aborting rejects both a pending answer and a pending body read.
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetchFn(TLE_URL, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const [, line1, line2] = (await response.text()).split(/\r?\n/)
    return checkTle({ line1, line2, fetchedAt: now }, now)
  } finally {
    clearTimeout(timer)
  }
}

/** Returns the copy when both lines are an ISS orbit that reaches `now`, and throws otherwise. */
function checkTle(tle: Tle, now: number): Tle {
  // satellite.js turns garbage lines into NaN positions without an error.
  if (!/^1 25544.{62}$/.test(tle.line1) || !/^2 25544.{62}$/.test(tle.line2)) throw new Error('not a TLE')
  if (!Number.isFinite(tle.fetchedAt)) throw new Error('no fetchedAt')
  propagateAt(twoline2satrec(tle.line1, tle.line2), new Date(now))
  return tle
}
