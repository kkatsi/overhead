import type { SatRec } from 'satellite.js'
import { enuFromAzEl, type Pose } from '../domain/ar/pose'
import { project } from '../domain/ar/project'
import { issState } from '../domain/orbit/iss'
import type { Observer } from '../domain/orbit/types'
import { aimPoint, LENS_RADIUS_PX } from '../domain/view'

const TRAIL_POINTS = 12
const TRAIL_STEP_MS = 5_000
/** How far from the aim point the ring reaches while locked. */
const LOCKED_REACH_PX = 2 * LENS_RADIUS_PX
/** The widest the callout gets, "through the Earth". */
const CALLOUT = { width: 158, height: 57 }
const PREVIEW_REACH_MS = 30 * 86_400_000

type Corner = { left: number; top: number }
type Size = { w: number; h: number }

export type Target = { azDeg: number; elDeg: number }

function parsePair(text: string | null): [number, number] | null {
  // Number('') is 0, so a blank part has to be refused by hand.
  const [a, b, ...rest] = (text ?? '').split(',').map((part) => (part.trim() ? Number(part) : NaN))
  if (a === undefined || b === undefined || rest.length > 0) return null
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null
}

export function parseTarget(search: string): Target | null {
  const [azDeg, elDeg] = parsePair(new URLSearchParams(search).get('target')) ?? [NaN, NaN]
  return Math.abs(elDeg) <= 90 ? { azDeg, elDeg } : null
}

/** Another time and place to look from. In the hash, because browsers never send it to the server. */
export function parsePreview(hash: string, now: Date): { at: Date | null; from: Observer | null } {
  const params = new URLSearchParams(hash.slice(1))
  const at = new Date(params.get('at') ?? NaN)
  const inReach = Math.abs(at.getTime() - now.getTime()) <= PREVIEW_REACH_MS
  const [latDeg, lonDeg] = parsePair(params.get('from')) ?? [NaN, NaN]
  const onEarth = Math.abs(latDeg) <= 90 && Math.abs(lonDeg) <= 180
  return { at: inReach ? at : null, from: onEarth ? { latDeg, lonDeg, heightKm: 0 } : null }
}

/** Where the ISS will be over the next minute, nearest first, without the points off screen. */
export function trailPoints(
  satrec: SatRec,
  obs: Observer,
  pose: Pose,
  now: Date,
  w: number,
  h: number,
): { x: number; y: number }[] {
  return Array.from({ length: TRAIL_POINTS }, (_, i) => {
    const at = new Date(now.getTime() + (i + 1) * TRAIL_STEP_MS)
    const { azDeg, elDeg } = issState(satrec, obs, at)
    return project(enuFromAzEl(azDeg, elDeg), pose, w, h)
  })
    .filter(({ onScreen }) => onScreen)
    .map(({ x, y }) => ({ x, y }))
}

/** Where the off-screen arrow is centred: from the aim point towards the target, clear of the bar and card. */
export function edgePoint(
  edgeAngleDeg: number,
  w: number,
  h: number,
  card: Corner | null,
): { x: number; y: number } {
  const aim = aimPoint(w, h)
  const [left, right, top, bottom] =
    w > h
      ? [92, Math.min(0.55 * w, card ? card.left - 40 : Infinity), 108, h - 88]
      : [46, w - 46, Math.min(150, aim.y - 32), card ? card.top - 82 : 0.63 * h]
  const dx = Math.cos((edgeAngleDeg * Math.PI) / 180)
  const dy = -Math.sin((edgeAngleDeg * Math.PI) / 180)
  const toSide = ((dx > 0 ? right : left) - aim.x) / dx
  const toEnd = ((dy > 0 ? bottom : top) - aim.y) / dy
  const distance = Math.min(toSide, toEnd)
  return { x: aim.x + distance * dx, y: aim.y + distance * dy }
}

/** The callout's corner stays 142 px from the aim point, just clear of a locked ring. */
export function calloutPlace(w: number, h: number): Corner & { dot: { x: number; y: number } } {
  const reach = LOCKED_REACH_PX + 2
  const aim = aimPoint(w, h)
  if (w <= h) {
    const top = aim.y + reach
    return { left: w - 16 - CALLOUT.width, top, dot: { x: w - 50, y: top - 10 } }
  }
  const down = Math.min(114, h / 2 - 62)
  const top = aim.y + down
  const left = aim.x + Math.sqrt(reach ** 2 - down ** 2)
  return { left, top, dot: { x: left + 36, y: top - 10 } }
}

export function cardFits(card: Corner, w: number, h: number, withCallout: boolean): boolean {
  const aim = aimPoint(w, h)
  const callout = calloutPlace(w, h)
  if (w <= h) {
    return card.top >= (withCallout ? callout.top + CALLOUT.height : aim.y + LOCKED_REACH_PX)
  }
  const clear = withCallout ? callout.left + CALLOUT.width : aim.x + LOCKED_REACH_PX
  return card.top >= 12 && card.left >= clear
}

/** May cover the lower part of the ring, but not the dot at the aim point. */
export function calibrateFits(card: Corner, w: number, h: number): boolean {
  return card.top >= (w <= h ? aimPoint(w, h).y + 12 : 12)
}

/** Where a screen point lies in the camera picture (0 to 1), and how far one CSS px reaches there. */
export function lensUv(
  point: { x: number; y: number },
  video: Size,
  screen: Size,
): { u: number; v: number; du: number; dv: number } {
  // The video element uses object-fit: cover, centred.
  const scale = Math.max(screen.w / video.w, screen.h / video.h)
  const du = 1 / (video.w * scale)
  const dv = 1 / (video.h * scale)
  return {
    u: 0.5 + (point.x - screen.w / 2) * du,
    v: 0.5 + (point.y - screen.h / 2) * dv,
    du,
    dv,
  }
}
