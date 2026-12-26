import type { Observer } from '../domain/orbit/types'
import type { Target } from '../domain/sky'

const PREVIEW_REACH_MS = 30 * 86_400_000

function parsePair(text: string | null): [number, number] | null {
  // Number('') is 0, so a blank part has to be refused by hand.
  const [a, b, ...rest] = (text ?? '').split(',').map((part) => (part.trim() ? Number(part) : NaN))
  if (a === undefined || b === undefined || rest.length > 0) return null
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null
}

export function wantsLens(search: string): boolean {
  return !new URLSearchParams(search).has('nolens')
}

export function parseTarget(search: string): Target | null {
  const [azDeg, elDeg] = parsePair(new URLSearchParams(search).get('target')) ?? [NaN, NaN]
  return Math.abs(elDeg) <= 90 ? { azDeg, elDeg } : null
}

/** Another time and place to look from. In the hash, because browsers never send it to the server. */
export function parsePreview(hash: string, now: Date): { at: Date | null; from: Observer | null } {
  const params = new URLSearchParams(hash.slice(1))
  const at = new Date(params.get('at') ?? NaN)
  const inReach = Math.abs(at.getTime() - now.getTime()) <= PREVIEW_REACH_MS
  const [latDeg, lonDeg] = parsePair(params.get('from')) ?? [NaN, NaN]
  const onEarth = Math.abs(latDeg) <= 90 && Math.abs(lonDeg) <= 180
  return { at: inReach ? at : null, from: onEarth ? { latDeg, lonDeg, heightKm: 0 } : null }
}
