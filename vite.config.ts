import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/overhead/',
  plugins: [basicSsl()],
  build: { rolldownOptions: { input: ['index.html', 'debug.html'] } },
  test: { include: ['src/**/*.test.ts'] },
})
