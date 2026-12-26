import type { SatRec } from 'satellite.js'
import { enuFromAzEl, type Pose } from '../../domain/ar/pose'
import { project } from '../../domain/ar/project'
import { issState } from '../../domain/orbit/iss'
import type { Observer } from '../../domain/orbit/types'
import { aimPoint, LENS_RADIUS_PX } from '../../domain/view'

const TRAIL_POINTS = 12
const TRAIL_STEP_MS = 5_000
/** How far from the aim point the ring reaches while locked. */
const LOCKED_REACH_PX = 2 * LENS_RADIUS_PX
/** The widest the callout gets, "through the Earth". */
const CALLOUT = { width: 158, height: 57 }

/** The leader's last stretch, which is level. */
const LEVEL_PX = 36

type Point = { x: number; y: number }
type Corner = { left: number; top: number }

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
function calloutPlace(w: number, h: number): Corner & { dot: { x: number; y: number } } {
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

/** The callout beside a locked ring: where its box is, and the line that ends in a dot above it. */
export function calloutShape(
  icon: Point,
  w: number,
  h: number,
): { style: { top: string; left?: string; right?: string }; dot: Point; leader: string } {
  const { left, top, dot } = calloutPlace(w, h)
  const side = w > h ? { left: `${left}px` } : { right: '16px' }
  return { style: { ...side, top: `${top}px` }, dot, leader: leaderPath(icon, dot) }
}

/** From the edge of the ring to the dot. */
function leaderPath(icon: Point, dot: Point): string {
  const bend = { x: dot.x - LEVEL_PX, y: dot.y }
  const share = LENS_RADIUS_PX / Math.hypot(bend.x - icon.x, bend.y - icon.y)
  const x = icon.x + share * (bend.x - icon.x)
  const y = icon.y + share * (bend.y - icon.y)
  return `M${x} ${y}L${bend.x} ${bend.y}H${dot.x}`
}

/**
 * In landscape, a tall card reaches up beside the status and the video button. How far from the right
 * those have to stay then, or null when they can stay where they are.
 */
export function cardRoom(card: Corner, w: number, h: number, barBottom: number): number | null {
  if (w <= h || card.top > barBottom + 8) return null
  return w - card.left + 8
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
