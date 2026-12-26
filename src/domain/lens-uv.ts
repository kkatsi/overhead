type Size = { w: number; h: number }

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
