import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env.CI;
const configured = process.env.BASE_URL || 'https://pavansri8886.github.io/open-vent-sim/';
// The URL must end with /
const baseURL = configured.endsWith('/') ? configured : `${configured}/`;
// Slow mode, e.g. SLOW_MO=500 (milliseconds)
const slowMo = Number(process.env.SLOW_MO) || 500;
const viewport = { width: 1440, height: 900 };

// Headed mode: full window with sound
if (process.argv.includes('--headed') || process.argv.includes('--debug')) process.env.PW_MAXIMIZED = '1';
const maximized = !!process.env.PW_MAXIMIZED;
// A maximized window does not allow deviceScaleFactor
const { deviceScaleFactor: _scale, ...desktopChrome } = devices['Desktop Chrome'];

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 1 : 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'en-GB',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Chromium runs all tests, the others run only @smoke
    {
      name: 'chromium',
      use: {
        ...desktopChrome,
        viewport: maximized ? null : viewport,
        launchOptions: { slowMo, args: maximized ? ['--start-maximized'] : ['--mute-audio'] },
      },
    },
    { name: 'firefox', grep: /@smoke/, use: { ...devices['Desktop Firefox'], viewport, launchOptions: { slowMo } } },
    { name: 'webkit', grep: /@smoke/, use: { ...devices['Desktop Safari'], viewport, launchOptions: { slowMo } } },
  ],
});
