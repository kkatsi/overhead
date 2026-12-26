import type { Places } from '../domain/orbit/places'

/** Null when the map can't be had. */
export async function loadPlaces(): Promise<Places | null> {
  try {
    return await (await fetch(`${import.meta.env.BASE_URL}places.json`)).json()
  } catch {
    return null
  }
}
