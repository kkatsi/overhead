import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  propagate,
  radiansToDegrees,
  type GeodeticLocation,
  type PositionAndVelocity,
  type SatRec,
} from 'satellite.js'
import type { IssState, Observer } from './types'

/** For what is the same for every observer: the speed, and the point under the ISS. */
export const ANYWHERE: Observer = { latDeg: 0, lonDeg: 0, heightKm: 0 }

export function toGeodetic({ latDeg, lonDeg, heightKm }: Observer): GeodeticLocation {
  return {
    latitude: degreesToRadians(latDeg),
    longitude: degreesToRadians(lonDeg),
    height: heightKm,
  }
}

export function propagateAt(satrec: SatRec, at: Date): PositionAndVelocity {
  const propagated = propagate(satrec, at)
  if (!propagated) throw new Error('propagation failed')
  return propagated
}

export function issState(satrec: SatRec, obs: Observer, at: Date): IssState {
  const { position, velocity } = propagateAt(satrec, at)
  const gmst = gstime(at)
  const look = ecfToLookAngles(toGeodetic(obs), eciToEcf(position, gmst))
  const ground = eciToGeodetic(position, gmst)

  return {
    azDeg: radiansToDegrees(look.azimuth),
    elDeg: radiansToDegrees(look.elevation),
    rangeKm: look.rangeSat,
    latDeg: radiansToDegrees(ground.latitude),
    lonDeg: radiansToDegrees(ground.longitude),
    altKm: ground.height,
    speedKmS: Math.hypot(velocity.x, velocity.y, velocity.z),
    eciKm: position,
  }
}
