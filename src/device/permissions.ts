export type Grants = {
  camera: MediaStream | null
  location: GeolocationPosition | null
  motion: boolean
}

/** Call from a tap. iOS may refuse any request that starts after the first `await`. */
export async function requestAll(): Promise<Grants> {
  const motion = attempt(requestMotion, false)
  const camera = attempt(requestCamera, null)
  const location = attempt(requestLocation, null)
  return { camera: await camera, location: await location, motion: await motion }
}

export function stopCamera({ camera }: Pick<Grants, 'camera'>) {
  camera?.getTracks().forEach((track) => track.stop())
}

/** Safe on page load: never opens the permission prompt. */
export function grantedLocation(): Promise<GeolocationPosition | null> {
  return attempt(async () => {
    const { state } = await navigator.permissions.query({ name: 'geolocation' })
    return state === 'granted' ? requestLocation() : null
  }, null)
}

/** May open the permission prompt. */
export function askLocation(): Promise<GeolocationPosition | null> {
  return attempt(requestLocation, null)
}

async function attempt<T, F>(request: () => Promise<T>, refused: F): Promise<T | F> {
  try {
    return await request()
  } catch {
    return refused
  }
}

/**
 * 4:3, because the projection assumes the picture's long side is never cropped. At 1920 × 1440 an
 * iPhone sends HDR, and Safari gives the lens its raw values, which look too light.
 */
const SIZE = { width: { ideal: 1440 }, height: { ideal: 1080 } }

async function requestCamera(): Promise<MediaStream> {
  const openRear = () =>
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', ...SIZE } })

  const stream = await openRear()
  const main = await attempt(mainAndroidCamera, null)
  if (!main || stream.getVideoTracks()[0]?.label === main.label) return stream

  // Android may refuse to open a second camera while the first is on.
  stream.getTracks().forEach((track) => track.stop())
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: main.deviceId }, ...SIZE },
    })
  } catch {
    return openRear()
  }
}

/**
 * Chrome on Android can answer `environment` with the ultra-wide camera, whose view is far wider
 * than the projection assumes. It names cameras "camera2 0, facing back"; the lowest is the main one.
 */
async function mainAndroidCamera(): Promise<MediaDeviceInfo | null> {
  const number = ({ label }: MediaDeviceInfo) =>
    Number(/^camera2? (\d+), facing back/.exec(label)?.[1] ?? NaN)
  const rear = (await navigator.mediaDevices.enumerateDevices()).filter(
    (device) => device.kind === 'videoinput' && !Number.isNaN(number(device)),
  )
  return rear.sort((a, b) => number(a) - number(b))[0] ?? null
}

function requestLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10_000 })
  })
}

/** Only iOS asks for permission. */
async function requestMotion(): Promise<boolean> {
  const event = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
  return event.requestPermission ? (await event.requestPermission()) === 'granted' : true
}
