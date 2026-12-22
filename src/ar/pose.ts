/** East, north, up. */
export type Vec3 = [number, number, number]

/** Camera axes as unit vectors. */
export type Pose = { forward: Vec3; up: Vec3; right: Vec3 }

const RAD = Math.PI / 180

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

export function normalise(v: Vec3): Vec3 {
  const length = Math.hypot(...v)
  return [v[0] / length, v[1] / length, v[2] / length]
}

export function enuFromAzEl(azDeg: number, elDeg: number): Vec3 {
  const az = azDeg * RAD
  const el = elDeg * RAD
  return [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)]
}

export function azimuthDeg([east, north]: Vec3): number {
  return (Math.atan2(east, north) / RAD + 360) % 360
}

/** W3C device orientation, Rz(α)·Rx(β)·Ry(γ), with α counter-clockwise from north. */
export function poseFromEuler(
  alphaDeg: number,
  betaDeg: number,
  gammaDeg: number,
  screenAngleDeg: number,
): Pose {
  const sa = Math.sin(alphaDeg * RAD)
  const ca = Math.cos(alphaDeg * RAD)
  const sb = Math.sin(betaDeg * RAD)
  const cb = Math.cos(betaDeg * RAD)
  const sg = Math.sin(gammaDeg * RAD)
  const cg = Math.cos(gammaDeg * RAD)

  const deviceX: Vec3 = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg]
  const deviceY: Vec3 = [-sa * cb, ca * cb, sb]
  const forward: Vec3 = [-(ca * sg + sa * sb * cg), -(sa * sg - ca * sb * cg), -(cb * cg)]

  return {
    forward,
    up: rotateAbout(forward, deviceY, screenAngleDeg),
    right: rotateAbout(forward, deviceX, screenAngleDeg),
  }
}

/** Right-handed rotation of `v` about `axis`; the two must be perpendicular. */
function rotateAbout(axis: Vec3, v: Vec3, deg: number): Vec3 {
  const c = Math.cos(deg * RAD)
  const s = Math.sin(deg * RAD)
  const w = cross(axis, v)
  return [v[0] * c + w[0] * s, v[1] * c + w[1] * s, v[2] * c + w[2] * s]
}
