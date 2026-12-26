import solid from '@solidjs/vite-plugin'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/overhead/',
  plugins: [basicSsl(), solid()],
  build: { rolldownOptions: { input: ['index.html', 'debug.html'] } },
  // satellite.js bundles a worker with top-level await, which the default format rejects.
  worker: { format: 'es' },
  test: { include: ['src/**/*.test.ts', 'fixtures/*.test.mjs', 'scripts/**/*.test.mjs'] },
})
