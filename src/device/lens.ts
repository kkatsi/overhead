import { lensUv } from '../domain/lens-uv'
import { LENS_RADIUS_PX } from '../domain/view'
import fragmentSource from './lens.frag?raw'

const VERTEX_SOURCE = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x, -corner.y);
  gl_Position = vec4(corner, 0.0, 1.0);
}`

/**
 * Null when WebGL is unavailable. `draw` returns false while there is no camera picture yet. It does
 * not report a lost context: listen for `webglcontextlost` on the canvas.
 */
export function createLens(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
): { draw(x: number, y: number, w: number, h: number): boolean; dispose(): void } | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) return null

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SOURCE],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  // WebGL 1 needs these for a picture whose sides are not powers of two.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)

  const centre = gl.getUniformLocation(program, 'centre')
  const reach = gl.getUniformLocation(program, 'reach')

  return {
    draw(x, y, w, h) {
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) return false
      const side = Math.round(2 * LENS_RADIUS_PX * devicePixelRatio)
      if (canvas.width !== side || canvas.height !== side) {
        canvas.width = side
        canvas.height = side
        gl.viewport(0, 0, side, side)
      }
      const picture = { w: video.videoWidth, h: video.videoHeight }
      const { u, v, du, dv } = lensUv({ x, y }, picture, { w, h })
      gl.uniform2f(centre, u, v)
      gl.uniform2f(reach, LENS_RADIUS_PX * du, LENS_RADIUS_PX * dv)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      return true
    },
    /** Browsers keep only a few contexts alive, and free one late when its canvas just goes away. */
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
