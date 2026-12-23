// Writes dist/sw.js, the service worker that keeps the app offline. `npm run build` runs this after Vite:
//   node scripts/build-sw.mjs
import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const DIST = new URL('../dist/', import.meta.url)
const SOURCE = new URL('./sw.js', import.meta.url)

const KEPT = [
  /^index\.html$/,
  /^places\.json$/,
  /^manifest\.webmanifest$/,
  /^icons\/.+\.png$/,
  /^assets\/(?!debug-).+\.(js|css)$/,
  /^assets\/.+-latin-(?!ext-).+\.woff2$/,
]

/** The files to keep offline, from all paths in `dist`. The page is `./`. */
export function offlineFiles(paths) {
  return paths
    .filter((path) => KEPT.some((pattern) => pattern.test(path)))
    .map((path) => (path === 'index.html' ? './' : path))
    .sort()
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex')

/** `overhead-` and a hash over names and contents. */
export function cacheName(files) {
  const entries = files.map(({ path, content }) => `${sha256(path)}${sha256(content)}`).sort()
  return `overhead-${sha256(entries.join()).slice(0, 16)}`
}

async function main() {
  const list = offlineFiles(await readdir(DIST, { recursive: true }))
  const files = await Promise.all(
    list.map(async (path) => ({
      path,
      content: await readFile(new URL(path === './' ? 'index.html' : path, DIST)),
    })),
  )
  const constants = `const CACHE = '${cacheName(files)}'\nconst FILES = ${JSON.stringify(list, null, 2)}\n\n`
  await writeFile(new URL('sw.js', DIST), constants + (await readFile(SOURCE, 'utf8')))
  console.log(`dist/sw.js keeps ${list.length} files offline`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
