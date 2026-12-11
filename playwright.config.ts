import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const chromePath =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5199',
    headless: true,
    viewport: { width: 1280, height: 900 },
    launchOptions: existsSync(chromePath) ? { executablePath: chromePath } : {},
  },
  webServer: {
    command: 'npm run dev -- --port 5199 --strictPort --bypass-lock',
    url: 'http://localhost:5199',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
