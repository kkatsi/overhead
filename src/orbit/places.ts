/** Names are final, article included. Rings are `[lon, lat]` pairs, outer rings and holes together. */
export type Places = { features: { name: string; kind: 'land' | 'sea'; rings: number[][][] }[] }

/** Even-odd rule over all rings at once, so a point in a hole is outside. */
function isInside(latDeg: number, lonDeg: number, rings: number[][][]): boolean {
  let inside = false
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      const [lonA, latA] = ring[i - 1]
      const [lonB, latB] = ring[i]
      if (latA > latDeg === latB > latDeg) continue
      const crossingLon = lonA + ((latDeg - latA) / (latB - latA)) * (lonB - lonA)
      if (lonDeg < crossingLon) inside = !inside
    }
  }
  return inside
}

export function placeName(latDeg: number, lonDeg: number, { features }: Places): string {
  const under = features.filter(({ rings }) => isInside(latDeg, lonDeg, rings))
  const place = under.find(({ kind }) => kind === 'land') ?? under[0]
  return place?.name ?? 'the ocean'
}
