export type Target = { azDeg: number; elDeg: number }

export function parseTarget(search: string): Target | null {
  const parts = new URLSearchParams(search).get('target')?.split(',') ?? []
  // Number('') is 0, so a blank part has to be refused by hand.
  const [azDeg, elDeg, ...rest] = parts.map((part) => (part.trim() ? Number(part) : NaN))

  if (azDeg === undefined || elDeg === undefined || rest.length > 0) return null
  if (!Number.isFinite(azDeg) || !Number.isFinite(elDeg) || Math.abs(elDeg) > 90) return null
  return { azDeg, elDeg }
}
