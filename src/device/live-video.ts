/** Written by scripts/live-video.mjs, because the id changes every few weeks. Null without a stream. */
export async function loadStreamId(): Promise<string | null> {
  try {
    const url = `${import.meta.env.BASE_URL}live.json`
    const { videoId } = await (await fetch(url, { cache: 'no-cache' })).json()
    return /^[\w-]{11}$/.test(videoId) ? videoId : null
  } catch {
    return null
  }
}

export function playerUrl(streamId: string): string {
  // Muted, because browsers refuse to start a video with sound on their own.
  return `https://www.youtube-nocookie.com/embed/${streamId}?autoplay=1&mute=1&playsinline=1&rel=0`
}
