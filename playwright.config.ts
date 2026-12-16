import { devices, defineConfig } from '@playwright/test'

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:3000'
const sharedUse = {
  baseURL,
  trace: 'retain-on-failure' as const,
  screenshot: 'only-on-failure' as const,
  video: 'retain-on-failure' as const,
}

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.spec.ts',
  use: sharedUse,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...sharedUse, browserName: 'chromium' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...sharedUse, browserName: 'firefox' } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...sharedUse, browserName: 'webkit' } },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: 'pnpm exec next dev --hostname 127.0.0.1 --port 3000',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
