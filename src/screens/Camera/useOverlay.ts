import { aimPoint, LENS_RADIUS_PX } from '../../domain/view'
import type { CameraFrame } from './camera-frame'
import { calloutText, issLabel } from './camera-text'
import { calloutShape, edgePoint } from './overlay-layout'

export type OverlayProps = {
  frame: CameraFrame | null
  size: { w: number; h: number }
  /** The card's top left corner. */
  corner: { left: number; top: number } | null
  calibrating: boolean
  withCallout: boolean
  day: boolean
}

export function useOverlay(props: OverlayProps) {
  const aim = () => aimPoint(props.size.w, props.size.h)
  /** Null too while the compass can't be trusted. */
  const aimed = () => (props.calibrating ? null : props.frame)

  return {
    aim,
    /** The ISS on the screen, with its ring and trail. */
    found: () => {
      const frame = aimed()
      if (!frame?.projection.onScreen) return null
      return {
        x: frame.projection.x,
        y: frame.projection.y,
        ringRadius: LENS_RADIUS_PX,
        uncertaintyRadius: frame.ringRadiusPx,
        trail: frame.trail.map(({ x, y }) => `${x},${y}`).join(' '),
        below: frame.mode === 'below',
        label: issLabel(frame),
      }
    },
    /** The arrow at the edge, towards an ISS that is off screen. */
    edge: () => {
      const frame = aimed()
      if (!frame || frame.projection.onScreen) return null
      const angleDeg = frame.projection.edgeAngleDeg
      const { x, y } = edgePoint(angleDeg, props.size.w, props.size.h, props.corner)
      return { x, y, right: x > aim().x, rotationDeg: 90 - angleDeg }
    },
    callout: () => {
      const frame = aimed()
      if (!frame?.locked || !props.withCallout) return null
      return {
        ...calloutShape(frame.projection, props.size.w, props.size.h),
        ...calloutText(frame.iss, frame, navigator.language),
      }
    },
  }
}
