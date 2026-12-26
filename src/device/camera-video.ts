/**
 * Not written as JSX: Solid copies its elements from a template, and an iPhone plays the camera in
 * such a copy without ever drawing it.
 */
export function createCameraVideo(): HTMLVideoElement {
  const video = document.createElement('video')
  video.autoplay = true
  video.muted = true
  video.playsInline = true
  return video
}
