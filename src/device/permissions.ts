export type Grants = {
  camera: MediaStream | null
  location: GeolocationPosition | null
  motion: boolean
}

/** Call from a tap. iOS may refuse any request that starts after the first `await`. */
export async function requestAll(): Promise<Grants> {
  const motion = attempt(requestMotion, false)
  const camera = attempt(
    () =>
      navigator.mediaDevices.getUserMedia({
        // 4:3, because the projection assumes the picture's long side is never cropped.
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } },
      }),
    null,
  )
  const location = attempt(requestLocation, null)
  return { camera: await camera, location: await location, motion: await motion }
}

/** Safe on page load: never opens the permission prompt. */
export function grantedLocation(): Promise<GeolocationPosition | null> {
  return attempt(async () => {
    const { state } = await navigator.permissions.query({ name: 'geolocation' })
    return state === 'granted' ? requestLocation() : null
  }, null)
}

async function attempt<T, F>(request: () => Promise<T>, refused: F): Promise<T | F> {
  try {
    return await request()
  } catch {
    return refused
  }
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
