import type { SatRec } from 'satellite.js'
import { issState, propagateAt } from './iss'
import { isIssSunlit, isSkyDark } from './sun'
import type { Observer } from './types'

export type Pass = { start: Date; peak: Date; end: Date; maxElDeg: number }

const SECOND = 1000
const DAY = 86_400 * SECOND
const MIN_ELEVATION_DEG = 10
/** Shorter windows are not worth going out for, and a 30 s scan could miss them. */
const MIN_PASS = 60 * SECOND
const SCAN_STEP = 30 * SECOND
const SUNLIGHT_STEP = 10 * SECOND
/** Always in the day before the night: nights last at most 37 minutes, days at least 56. */
const NIGHT_LOOKBACK = 45 * 60 * SECOND

/** When `test` first differs from its value at `from`, to 1 s. Infinity if it does not before `until`. */
function nextChange(
  test: (time: number) => boolean,
  from: number,
  step: number,
  until = Infinity,
): number {
  const initial = test(from)
  for (let time = from + step; time <= until; time += step) {
    if (test(time) === initial) continue
    let before = time - step
    let after = time
    while (after - before > SECOND) {
      const middle = (before + after) / 2
      if (test(middle) === initial) before = middle
      else after = middle
    }
    return after
  }
  return Infinity
}

function isVisible(satrec: SatRec, obs: Observer, at: Date, minElevationDeg: number): boolean {
  const { elDeg, eciKm } = issState(satrec, obs, at)
  return elDeg >= minElevationDeg && isSkyDark(obs, at) && isIssSunlit(eciKm, at)
}

function describePass(satrec: SatRec, obs: Observer, start: number, end: number): Pass {
  let peak = start
  let maxElDeg = -Infinity
  for (let time = start; time <= end; time += SECOND) {
    const { elDeg } = issState(satrec, obs, new Date(time))
    if (elDeg > maxElDeg) {
      peak = time
      maxElDeg = elDeg
    }
  }
  return { start: new Date(start), peak: new Date(peak), end: new Date(end), maxElDeg }
}

export function nextVisiblePass(
  satrec: SatRec,
  obs: Observer,
  from: Date,
  days = 10,
): Pass | null {
  const visible = (time: number) => isVisible(satrec, obs, new Date(time), MIN_ELEVATION_DEG)
  const until = from.getTime() + days * DAY

  let time = from.getTime()
  while (true) {
    const start = visible(time) ? time : nextChange(visible, time, SCAN_STEP, until)
    if (start === Infinity) return null
    const end = nextChange(visible, start, SCAN_STEP)
    if (end - start >= MIN_PASS) return describePass(satrec, obs, start, end)
    time = end
  }
}

/** When the ISS stops being visible, down to the horizon. `from` when it already is not. */
export function visibleUntil(satrec: SatRec, obs: Observer, from: Date): Date {
  const visible = (time: number) => isVisible(satrec, obs, new Date(time), 0)
  // The search has no end where the ISS is never visible.
  if (!visible(from.getTime())) return from
  return new Date(nextChange(visible, from.getTime(), SUNLIGHT_STEP))
}

export function nextRise(satrec: SatRec, obs: Observer, from: Date, days = 3): Date | null {
  const up = (time: number) => issState(satrec, obs, new Date(time)).elDeg >= 0
  const until = from.getTime() + days * DAY

  const set = up(from.getTime()) ? nextChange(up, from.getTime(), SCAN_STEP) : from.getTime()
  const rise = nextChange(up, set, SCAN_STEP, until)
  return rise === Infinity ? null : new Date(rise)
}

function isSunlit(satrec: SatRec, time: number): boolean {
  const at = new Date(time)
  return isIssSunlit(propagateAt(satrec, at).position, at)
}

export function nextSunlit(satrec: SatRec, from: Date): Date {
  const sunlit = (time: number) => isSunlit(satrec, time)
  return sunlit(from.getTime()) ? from : new Date(nextChange(sunlit, from.getTime(), SUNLIGHT_STEP))
}

/** The night the ISS is in, from sunset to sunrise on board. Null in sunlight. */
export function nightSide(satrec: SatRec, at: Date): { start: Date; end: Date } | null {
  const sunlit = (time: number) => isSunlit(satrec, time)
  // The search has no end where the orbit has no night.
  if (sunlit(at.getTime())) return null
  const end = nextSunlit(satrec, at)
  const start = nextChange(sunlit, end.getTime() - NIGHT_LOOKBACK, SUNLIGHT_STEP)
  return { start: new Date(start), end }
}
