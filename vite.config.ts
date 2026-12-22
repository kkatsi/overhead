import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/overhead/',
  plugins: [basicSsl()],
  build: { rolldownOptions: { input: ['index.html', 'debug.html'] } },
  // satellite.js bundles a worker with top-level await, which the default format rejects.
  worker: { format: 'es' },
  test: { include: ['src/**/*.test.ts'] },
})
