import { LENS_RADIUS_PX } from '../../domain/view'
import { calloutPlace } from './overlay-layout'

type Point = { x: number; y: number }

/** The leader's last stretch, which is level. */
const LEVEL_PX = 36

/** The callout beside a locked ring: its box, and the line that ends in a dot above it. */
export function calloutShape(
  icon: Point,
  w: number,
  h: number,
): { side: { left: number } | { right: number }; top: number; dot: Point; leader: string } {
  const { left, top, dot } = calloutPlace(w, h)
  return { side: w > h ? { left } : { right: 16 }, top, dot, leader: leaderPath(icon, dot) }
}

/** From the edge of the ring to the dot. */
function leaderPath(icon: Point, dot: Point): string {
  const bend = { x: dot.x - LEVEL_PX, y: dot.y }
  const share = LENS_RADIUS_PX / Math.hypot(bend.x - icon.x, bend.y - icon.y)
  const x = icon.x + share * (bend.x - icon.x)
  const y = icon.y + share * (bend.y - icon.y)
  return `M${x} ${y}L${bend.x} ${bend.y}H${dot.x}`
}
