import { defineConfig, devices } from '@playwright/test';

const siteUrl = new URL(process.env.SITE_URL || 'https://hard-rox.github.io/dotnet-rest-api');
const basePath = `${siteUrl.pathname.replace(/\/+$/, '')}/`;
const existingServerUrl = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: existingServerUrl || `http://127.0.0.1:4322${basePath}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: existingServerUrl ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322',
    url: `http://127.0.0.1:4322${basePath}`,
    reuseExistingServer: false,
  },
});
