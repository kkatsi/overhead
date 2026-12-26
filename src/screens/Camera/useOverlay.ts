import { aimPoint, LENS_RADIUS_PX } from '../../domain/view'
import { calloutShape } from './callout'
import type { CameraFrame } from './camera-frame'
import { calloutText, issLabel } from './camera-text'
import { edgePoint } from './overlay-layout'

/** What is drawn over the camera picture. */
export function useOverlay(state: {
  frame: () => CameraFrame | null
  size: () => { w: number; h: number }
  corner: () => { left: number; top: number } | null
  calibrating: () => boolean
  withCallout: () => boolean
}) {
  const aim = () => aimPoint(state.size().w, state.size().h)
  /** Null too while the compass can't be trusted. */
  const aimed = () => (state.calibrating() ? null : state.frame())

  /** The ISS on the screen, with its ring and trail. */
  const found = () => {
    const current = aimed()
    if (!current?.projection.onScreen) return null
    const { projection, view, trail } = current
    return {
      x: projection.x,
      y: projection.y,
      ringRadius: LENS_RADIUS_PX,
      uncertaintyRadius: view.ringRadiusPx,
      trail: trail.map(({ x, y }) => `${x},${y}`).join(' '),
      below: view.mode === 'below',
      label: issLabel(view),
    }
  }

  /** The arrow at the edge, towards an ISS that is off screen. */
  const edge = () => {
    const current = aimed()
    if (!current || current.projection.onScreen) return null
    const angleDeg = current.projection.edgeAngleDeg
    const { x, y } = edgePoint(angleDeg, state.size().w, state.size().h, state.corner())
    return { x, y, right: x > aim().x, rotationDeg: 90 - angleDeg }
  }

  const callout = () => {
    const current = aimed()
    if (!current?.view.locked || !state.withCallout()) return null
    const { side, top, dot, leader } = calloutShape(current.projection, state.size().w, state.size().h)
    const place = 'left' in side ? { left: `${side.left}px` } : { right: `${side.right}px` }
    return {
      place: { ...place, top: `${top}px` },
      dot,
      leader,
      ...calloutText(current.iss, current.view, navigator.language),
    }
  }

  return {
    aim,
    /** The cross to bring the ISS to. Gone once it is there. */
    aiming: () => !state.calibrating() && !state.frame()?.view.locked,
    calibrating: state.calibrating,
    found,
    edge,
    callout,
  }
}

export type OverlayModel = ReturnType<typeof useOverlay>
