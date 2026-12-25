import { defineConfig } from '@playwright/test'

const env = { E2E: '1', TMDB_API_KEY: 'test-key', TMDB_ENDPOINT: 'http://127.0.0.1:4010/3', TMDB_IMAGE_ENDPOINT: 'http://127.0.0.1:4010/img' }

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 20_000,
  use: { baseURL: 'http://127.0.0.1:3010', locale: 'vi-VN' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1360, height: 820 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 800 }, hasTouch: true } },
    { name: 'failure', testMatch: /failure/, dependencies: ['desktop', 'mobile'] }, // làm hỏng TMDB giả nên chạy sau cùng
  ].map(p => (p.name === 'failure' ? p : { ...p, testIgnore: /failure/ })),
  webServer: [
    { command: 'node e2e/tmdb.mjs', port: 4010 },
    { command: 'rm -rf .next-e2e && next build && next start -p 3010 -H 127.0.0.1', port: 3010, env, timeout: 120_000 },
  ],
})
