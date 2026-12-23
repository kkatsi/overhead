// Writes public/live.json, the id of NASA's current ISS stream on YouTube. NASA restarts its streams every few weeks,
// each time with a new id. The deploy workflow runs this before every build and a few times a day:
//   node scripts/live-video.mjs
import { appendFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const CHANNEL = 'https://www.youtube.com/@NASA/streams'
const DEPLOYED = 'https://kkatsi.github.io/overhead/live.json'
const OUTPUT = new URL('../public/live.json', import.meta.url)

/** Null when no ISS stream is live. Throws when the page can't be read. */
export function findStream(html) {
  const data = /var ytInitialData = (\{.*?\});<\/script>/s.exec(html)?.[1]
  if (!data) throw new Error('no data in the page')
  const videos = []
  JSON.parse(data, (key, value) => {
    if (key === 'lockupViewModel') videos.push(value)
    return value
  })
  if (videos.length === 0) throw new Error('no videos in the page')

  const title = (video) => video.metadata?.lockupMetadataViewModel?.title?.content ?? ''
  const live = videos.filter(
    (video) =>
      title(video).includes('International Space Station') &&
      JSON.stringify(video).includes('BADGE_STYLE_LIVE"'),
  )
  const stream = live.find((video) => title(video).includes('High-Definition')) ?? live[0]
  return stream?.contentId ?? null
}

async function load(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response
}

async function main() {
  const deployed = await load(DEPLOYED)
    .then((response) => response.json())
    .then(({ videoId }) => videoId ?? null)
    .catch(() => null)

  let videoId = deployed
  try {
    const page = await load(CHANNEL, { headers: { 'accept-language': 'en-US' } })
    videoId = findStream(await page.text())
    console.log(`NASA's ISS stream: ${videoId ?? 'none is live'}`)
  } catch (error) {
    // The build goes on with the last known id. Without one, the app links to NASA's page.
    console.log(`::warning::Kept the deployed id (${deployed}): ${error.message}`)
  }

  await writeFile(OUTPUT, `${JSON.stringify({ videoId })}\n`)
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `changed=${videoId !== deployed}\n`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
