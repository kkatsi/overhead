// Writes public/places.json, the outline map behind src/domain/orbit/places.ts, from Natural Earth 1:110m (public domain):
//   node scripts/build-places.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import mapshaper from 'mapshaper'

const SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson'
const OUTPUT = new URL('../public/places.json', import.meta.url)
const MAX_BYTES = 160_000

const RENAMED = {
  'United States of America': 'the United States',
  "People's Republic of China": 'China',
  'Turkish Republic of Northern Cyprus': 'Northern Cyprus',
  'The Bahamas': 'the Bahamas',
  'The Gambia': 'the Gambia',
  'INDIAN OCEAN': 'the Indian Ocean',
  'SOUTHERN OCEAN': 'the Southern Ocean',
}

const COUNTRIES_WITH_ARTICLE = [
  'Central African Republic',
  'Czech Republic',
  'Democratic Republic of the Congo',
  'Dominican Republic',
  'Falkland Islands',
  'French Southern and Antarctic Lands',
  'Netherlands',
  'Philippines',
  'Republic of the Congo',
  'Solomon Islands',
  'United Arab Emirates',
  'United Kingdom',
]
const SEAS_WITHOUT_ARTICLE = ['Baffin Bay', 'Hudson Bay']

async function simplified(file, percent) {
  const response = await fetch(`${SOURCE}/${file}.geojson`)
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
  const output = await mapshaper.applyCommands(
    `-i in.json -simplify ${percent}% keep-shapes -o out.json format=geojson precision=0.1`,
    { 'in.json': await response.text() },
  )
  return JSON.parse(output['out.json']).features
}

function toPlace(kind, name, takesArticle, geometry) {
  const coordinates = geometry?.coordinates ?? []
  return {
    name: RENAMED[name] ?? (takesArticle ? `the ${name}` : name),
    kind,
    rings: geometry?.type === 'MultiPolygon' ? coordinates.flat() : coordinates,
  }
}

const countries = await simplified('ne_110m_admin_0_countries', 60)
const seas = await simplified('ne_110m_geography_marine_polys', 10)

const features = [
  ...countries.map(({ properties: { NAME_EN: name }, geometry }) =>
    toPlace('land', name, COUNTRIES_WITH_ARTICLE.includes(name), geometry),
  ),
  ...seas.map(({ properties: { name }, geometry }) =>
    toPlace('sea', name, !SEAS_WITHOUT_ARTICLE.includes(name), geometry),
  ),
]

const badNames = features.map(({ name }) => name).filter((name) => /[./]|[A-Z]{2}|^The /.test(name))
if (badNames.length > 0) throw new Error(`bad names: ${badNames.join(', ')}`)

const ringless = features.filter(({ rings }) => rings.length === 0).map(({ name }) => name)
if (ringless.length > 0) throw new Error(`no rings: ${ringless.join(', ')}`)

const json = JSON.stringify({ features })
const bytes = Buffer.byteLength(json)
if (bytes > MAX_BYTES) throw new Error(`${bytes} bytes, over the limit of ${MAX_BYTES}`)

await mkdir(new URL('.', OUTPUT), { recursive: true })
await writeFile(OUTPUT, json)
console.log(`${countries.length} countries, ${seas.length} seas, ${bytes} bytes`)
