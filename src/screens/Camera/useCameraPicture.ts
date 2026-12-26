import { onSettled } from 'solid-js'
import { createCameraVideo } from '../../device/camera-video'
import type { Grants } from '../../device/permissions'

/** The picture behind everything. Stops the camera when the view goes. */
export function useCameraPicture(props: { grants: Grants }) {
  const video = createCameraVideo()

  /** Another tab, or the player in the sheet, may have paused the camera. */
  function resume() {
    if (!props.grants.camera || !video.paused || document.visibilityState !== 'visible') return
    video.play().catch(() => {
      // Closing the view stops the playback before it starts.
    })
  }

  onSettled(() => {
    const { camera } = props.grants
    if (camera) {
      video.srcObject = camera
      resume()
    }
    document.addEventListener('visibilitychange', resume)
    return () => {
      document.removeEventListener('visibilitychange', resume)
      camera?.getTracks().forEach((track) => track.stop())
    }
  })

  return { video, resume }
}
