import { expect, test } from 'vitest'
import { cacheName, offlineFiles } from './build-sw.mjs'

const KEPT = [
  'assets/desktop-BmTlf_Gf.js',
  'assets/index-9L-sq3yn.js',
  'assets/index-D06zeWCS.css',
  'assets/tokens-D5YrirEF.js',
  'assets/tokens-DxHqRTQw.css',
  'assets/unbounded-latin-300-normal-BdeIjcOy.woff2',
  'assets/unbounded-latin-500-normal-4slEIF53.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'manifest.webmanifest',
  'places.json',
]
const LEFT_OUT = [
  'assets',
  'assets/debug-CFS9CVVs.js',
  'assets/unbounded-cyrillic-300-normal-Dr-uXUMt.woff2',
  'assets/unbounded-cyrillic-ext-300-normal-Dr-uXUMt.woff2',
  'assets/unbounded-latin-300-normal-BtI4HK4V.woff',
  'assets/unbounded-latin-ext-300-normal-CKK3PwcU.woff2',
  'assets/unbounded-vietnamese-300-normal-eJ0d3wNH.woff2',
  'debug.html',
  'icons',
  'live.json',
  'sw.js',
]

test('keeps the page as ./ and what the app needs, and nothing else', () => {
  expect(offlineFiles([...LEFT_OUT, 'index.html', ...KEPT])).toEqual(['./', ...KEPT])
})

test('gives the same list whatever the order of the paths', () => {
  const paths = ['index.html', ...KEPT]
  expect(offlineFiles(paths.toReversed())).toEqual(offlineFiles(paths))
})

const file = (path, content) => ({ path, content: Buffer.from(content) })
const page = file('./', '<main></main>')
const places = file('places.json', '[]')

test('names the cache overhead- and a hash, whatever the order of the files', () => {
  expect(cacheName([page, places])).toMatch(/^overhead-[0-9a-f]+$/)
  expect(cacheName([places, page])).toBe(cacheName([page, places]))
})

test.each([
  ['a content', [page, file('places.json', '[1]')]],
  ['a name', [page, file('places2.json', '[]')]],
  ['the border between name and content', [page, file('places.json[', ']')]],
  ['which file has which content', [file('./', '[]'), file('places.json', '<main></main>')]],
  ['the number of files', [page]],
])('changes the cache name with %s', (_case, files) => {
  expect(cacheName(files)).not.toBe(cacheName([page, places]))
})
