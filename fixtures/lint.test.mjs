// A rule that matches nothing looks the same as one that is satisfied. So every file in `fixtures/src`
// marks its forbidden lines, and the real config has to report exactly those.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

const folder = fileURLToPath(new URL('src/', import.meta.url))
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url))
const config = fileURLToPath(new URL('../oxlint.config.mjs', import.meta.url))
const files = readdirSync(folder, { recursive: true }).filter((name) => /\.tsx?$/.test(name))

const { stdout } = spawnSync(oxlint, ['-c', config, '--format=json', '.'], { cwd: folder, encoding: 'utf8' })
const { diagnostics } = JSON.parse(stdout)

test.each(files)('%s', (name) => {
  const lines = readFileSync(folder + name, 'utf8').split('\n')
  const marked = lines.flatMap((line, i) => (line.endsWith('// forbidden') ? [i + 1] : []))
  const reported = diagnostics
    .filter(({ filename }) => filename === name)
    .map(({ labels }) => labels[0].span.line)
  expect([...new Set(reported)].sort((a, b) => a - b)).toEqual(marked)
})

test('there are files with and without forbidden lines', () => {
  expect(files.filter((name) => /good/i.test(name)).length).toBeGreaterThan(5)
  expect(files.filter((name) => /bad/i.test(name)).length).toBeGreaterThan(5)
})
