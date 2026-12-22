export type Observer = { latDeg: number; lonDeg: number; heightKm: number }

export type IssState = {
  /** From the observer. Azimuth is clockwise from north, 0 to 360. */
  azDeg: number
  elDeg: number
  rangeKm: number
  /** The point on the ground straight below the ISS. */
  latDeg: number
  lonDeg: number
  altKm: number
  speedKmS: number
  eciKm: { x: number; y: number; z: number }
}
