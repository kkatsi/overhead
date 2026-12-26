/** Where you stand, in the 342 × 170 drawing. */
const YOU_X = 171
const HORIZON_UP = 150
const HORIZON_DOWN = 20
const ISS_RADIUS = 119.5
const ANGLE_RADIUS = 60
const LABEL_RADIUS = 72
/** Below this, the number has no room between the horizon and the line. */
const LABEL_FROM_DEG = 20

type Point = { x: number; y: number }

export type DiagramShape = {
  horizon: number
  /** SVG paths. */
  dome: string
  angle: string
  iss: Point
  /** The whole number of degrees and its place. Null when it doesn't fit. */
  degrees: (Point & { value: number }) | null
  you: Point
}

/** Side view: the horizon, you in the middle, and the line to the ISS. */
export function diagramShape(elDeg: number): DiagramShape {
  const up = elDeg >= 0
  const horizon = up ? HORIZON_UP : HORIZON_DOWN
  const at = (radius: number, deg = elDeg): Point => ({
    x: YOU_X + radius * Math.cos((deg * Math.PI) / 180),
    y: horizon - radius * Math.sin((deg * Math.PI) / 180),
  })
  const arc = at(ANGLE_RADIUS)
  const label = at(LABEL_RADIUS, elDeg / 2)
  return {
    horizon,
    dome: `M40 ${horizon}A131 131 0 0 ${up ? 1 : 0} 302 ${horizon}`,
    angle: `M231 ${horizon}A60 60 0 0 ${up ? 0 : 1} ${arc.x} ${arc.y}`,
    iss: at(ISS_RADIUS),
    degrees:
      Math.abs(elDeg) >= LABEL_FROM_DEG
        ? { value: Math.round(Math.abs(elDeg)), x: label.x, y: label.y + (up ? 9 : 4) }
        : null,
    you: { x: YOU_X, y: up ? 168 : 12 },
  }
}

export function diagramLabel(azDeg: number, elDeg: number): string {
  return (
    `ISS at ${Math.round(azDeg) % 360} degrees, ${Math.round(Math.abs(elDeg))} degrees ` +
    `${elDeg >= 0 ? 'above' : 'below'} the horizon`
  )
}
