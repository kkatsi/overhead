import { focalPx } from './project'

export type Reading = {
  headingDeg: number
  elevationDeg: number
  /** Elevation of the top of the screen: +90 when the picture is upright and level. */
  upDeg: number
  screenAngleDeg: number
}

type Tilt = 'level' | 'up' | 'down'

export type Step = {
  text: string
  screenAngleDeg: 0 | 90 | 270
  tilt: Tilt
  /** Where the edge has to be, as a share of the screen's width. */
  mark: number
}

const LEFT_MARK = 0.1
const RIGHT_MARK = 0.9

/** One vertical edge, because its direction is the same at every height. */
export const STEPS: Step[] = [
  { text: 'Hold the phone upright. Put the line on the door frame.', screenAngleDeg: 0, tilt: 'level', mark: 0.5 },
  { text: 'Tilt up along the door frame, about 30°.', screenAngleDeg: 0, tilt: 'up', mark: 0.5 },
  { text: 'Tilt down along the door frame, about 30°.', screenAngleDeg: 0, tilt: 'down', mark: 0.5 },
  { text: 'Turn the phone on its side, top to the left. Put the line on the door frame.', screenAngleDeg: 90, tilt: 'level', mark: 0.5 },
  { text: 'Keep it on its side. Put the left line on the door frame.', screenAngleDeg: 90, tilt: 'level', mark: LEFT_MARK },
  { text: 'Now put the right line on the door frame.', screenAngleDeg: 90, tilt: 'level', mark: RIGHT_MARK },
  { text: 'Turn the phone on its other side, top to the right. Put the line on the door frame.', screenAngleDeg: 270, tilt: 'level', mark: 0.5 },
]

const TILT_RANGE: Record<Tilt, [min: number, max: number]> = {
  level: [-10, 10],
  up: [15, 50],
  down: [-50, -15],
}

const ROTATE = {
  0: 'Hold the phone upright.',
  90: 'Turn the top of the phone to the left. Rotation lock must be off.',
  270: 'Turn the top of the phone to the right. Rotation lock must be off.',
}

const HEADING_LIMIT_DEG = 10
const UP_LIMIT_DEG = 10
/** 7° at each side, inside the smallest dashed ring. */
const VIEW_LIMIT_DEG = 14

/** What to change before the step can be saved, or null when the phone is in position. */
export function problem({ screenAngleDeg, tilt }: Step, reading: Reading): string | null {
  if (reading.screenAngleDeg !== screenAngleDeg) return ROTATE[screenAngleDeg]
  const [min, max] = TILT_RANGE[tilt]
  if (reading.elevationDeg < min) return 'Tilt up a little.'
  if (reading.elevationDeg > max) return 'Tilt down a little.'
  return null
}

export type Result = { label: string; value: string; pass: boolean }

/** `readings` has one entry per step, in the order of `STEPS`. */
export function results(readings: Reading[]): Result[] {
  const [level, up, down, left, atLeftMark, atRightMark, right] = readings as [
    Reading, Reading, Reading, Reading, Reading, Reading, Reading,
  ]

  const heading = (label: string, reading: Reading) =>
    result(label, turn(level.headingDeg, reading.headingDeg), HEADING_LIMIT_DEG)
  const upright = (label: string, reading: Reading) =>
    result(label, reading.upDeg - 90, UP_LIMIT_DEG)

  const expected = (2 * Math.atan((RIGHT_MARK - 0.5) / focalPx(1, 0)) * 180) / Math.PI
  const measured = turn(atRightMark.headingDeg, atLeftMark.headingDeg)

  return [
    heading('Tilted up', up),
    heading('Tilted down', down),
    heading('Top to the left', left),
    heading('Top to the right', right),
    upright('Up, top to the left', left),
    upright('Up, top to the right', right),
    result('Left to right mark', measured - expected, VIEW_LIMIT_DEG),
  ]
}

function result(label: string, offDeg: number, limitDeg: number): Result {
  const sign = offDeg < 0 ? '−' : '+'
  return {
    label,
    value: `${sign}${Math.abs(offDeg).toFixed(1)}°`,
    pass: Math.abs(offDeg) <= limitDeg,
  }
}

/** Degrees clockwise from one heading to another, −180 to 180. */
function turn(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 540) % 360) - 180
}
