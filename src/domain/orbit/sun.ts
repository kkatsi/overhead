import { ecfToLookAngles, eciToEcf, gstime, jday, radiansToDegrees, shadowFraction, sunPos } from 'satellite.js'
import { toGeodetic } from './iss'
import type { IssState, Observer } from './types'

const KM_PER_AU = 149597870.7
const CIVIL_TWILIGHT_DEG = -6

export function sunElevationDeg(obs: Observer, at: Date): number {
  const { x, y, z } = sunPos(jday(at)).rsun
  const sunEciKm = { x: x * KM_PER_AU, y: y * KM_PER_AU, z: z * KM_PER_AU }
  const look = ecfToLookAngles(toGeodetic(obs), eciToEcf(sunEciKm, gstime(at)))
  return radiansToDegrees(look.elevation)
}

export function isSkyDark(obs: Observer, at: Date): boolean {
  return sunElevationDeg(obs, at) < CIVIL_TWILIGHT_DEG
}

export function isIssSunlit(issEciKm: IssState['eciKm'], at: Date): boolean {
  return shadowFraction(sunPos(jday(at)).rsun, issEciKm) < 0.5
}
