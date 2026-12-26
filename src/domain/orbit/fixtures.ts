import type { Observer } from './types'

// ISS (ZARYA), epoch 2026-12-21
export const L1 = '1 25544U 98067A   26355.96305320  .00003915  00000+0  76697-4 0  9995'
export const L2 = '2 25544  51.6326  90.7088 0006854 153.8566 206.2770 15.49944934600860'

export const HERAKLION: Observer = { latDeg: 35.3387, lonDeg: 25.1442, heightKm: 0.05 }

// Everything below comes from Skyfield, for Heraklion: see scripts/fixtures.py.
export const REF = [
  { at: '2026-12-22T00:00:00Z', azDeg: 27.005, elDeg: -81.475, rangeKm: 13035.0, latDeg: -20.65, lonDeg: -162.781, altKm: 419.7, sunlit: true },
  { at: '2026-12-22T06:00:00Z', azDeg: 100.93, elDeg: -21.977, rangeKm: 5723.0, latDeg: 13.792, lonDeg: 77.332, altKm: 412.3, sunlit: true },
  { at: '2026-12-22T12:00:00Z', azDeg: 303.971, elDeg: -25.759, rangeKm: 6408.3, latDeg: 43.888, lonDeg: -52.236, altKm: 417.5, sunlit: true },
  { at: '2026-12-22T18:00:00Z', azDeg: 32.563, elDeg: -39.31, rangeKm: 8726.8, latDeg: 49.054, lonDeg: 150.648, altKm: 421.7, sunlit: false },
]

/** After 2026-12-22T00:00Z. */
export const FIRST_RISE = '2026-12-22T00:47:10Z'

/** After 2026-12-22T18:00Z, when the ISS is in Earth's shadow. */
export const FIRST_SUNLIGHT = '2026-12-22T18:04:20Z'

/** The first visible windows after 2026-12-22T00:00Z. The first lasts 34 s, too short to count as a pass. */
export const VISIBLE_WINDOWS = [
  { start: '2026-12-25T04:57:15Z', peak: '2026-12-25T04:57:49Z', end: '2026-12-25T04:57:49Z', maxElDeg: 10.97 },
  { start: '2026-12-27T04:56:03Z', peak: '2026-12-27T04:58:35Z', end: '2026-12-27T04:58:35Z', maxElDeg: 22.63 },
  { start: '2026-12-28T04:08:29Z', peak: '2026-12-28T04:10:14Z', end: '2026-12-28T04:12:18Z', maxElDeg: 15.36 },
]
