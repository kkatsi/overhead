import { cross, normalise, type Pose, type Vec3 } from './pose'

/** Averages vectors, not angles, so a heading wrap never swings. `k` applies per sample. */
export function createPoseSmoother(k = 0.15): (p: Pose) => Pose {
  let last: Pose | undefined
  return (p) => {
    if (!last) {
      last = p
      return p
    }
    const forward = normalise(mix(last.forward, p.forward, k))
    const right = normalise(cross(forward, mix(last.up, p.up, k)))
    last = { forward, up: cross(right, forward), right }
    return last
  }
}

function mix(a: Vec3, b: Vec3, k: number): Vec3 {
  return [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]), a[2] + k * (b[2] - a[2])]
}
