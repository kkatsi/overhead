const MILES_PER_KM = 0.621371

export function formatDistance(km: number, locale: string): string {
  const miles = locale === 'en-US'
  const value = Math.round(miles ? km * MILES_PER_KM : km)
  return `${value.toLocaleString(locale)} ${miles ? 'mi' : 'km'}`
}

/** To the nearest 100, so the number doesn't flicker. */
export function formatSpeed(kmS: number, locale: string): string {
  const miles = locale === 'en-US'
  const kmH = kmS * 3600
  const value = Math.round((miles ? kmH * MILES_PER_KM : kmH) / 100) * 100
  return `${value.toLocaleString(locale)} ${miles ? 'mph' : 'km/h'}`
}

export function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `in ${days}d ${hours % 24}h`
  if (hours > 0) return `in ${hours}h ${minutes % 60}m`
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
