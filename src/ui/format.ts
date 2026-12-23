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

function formatHours(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  return days > 0 ? `${days}d ${hours % 24}h` : `${hours}h ${minutes % 60}m`
}

export function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)

  if (minutes >= 60) return `in ${formatHours(minutes)}`
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

export function formatWait(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000))
  return minutes < 60 ? `${minutes} min` : formatHours(minutes)
}

export function formatWhen(at: Date, now: Date): string {
  const day = at.toLocaleDateString('en-GB', { weekday: 'short' })
  const time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${day} ${time} · in ${formatWait(at.getTime() - now.getTime())}`
}
