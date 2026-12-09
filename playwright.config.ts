import { defineConfig, devices } from '@playwright/test';

try {
  process.loadEnvFile('.env.task1');
} catch {
  // Fallback to OS/CI environment variables if .env.task1 is absent
}

const toBool = (val: string | undefined, fallback: boolean): boolean => {
  if (val === undefined || val.trim() === '') return fallback;
  return val.trim().toLowerCase() === 'true' || val.trim() === '1';
};

const toNum = (val: string | undefined, fallback: number): number => {
  if (val === undefined || val.trim() === '') return fallback;
  const parsed = Number(val);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const toOptionalNum = (val: string | undefined): number | undefined => {
  if (val === undefined || val.trim() === '') return undefined;
  const parsed = Number(val);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const toList = (val: string | undefined, fallback: string[]): string[] => {
  if (val === undefined || val.trim() === '') return fallback;
  return val
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const isCI = toBool(process.env.CI, false);
const chromeChannel = process.env.CHROME_CHANNEL?.trim() || undefined;

export default defineConfig({
  testDir: process.env.TEST_DIR || './tests',
  forbidOnly: isCI,
  fullyParallel: toBool(process.env.FULLY_PARALLEL, true),

  grep: process.env.PLAYWRIGHT_GREP?.trim()
    ? new RegExp(process.env.PLAYWRIGHT_GREP.trim())
    : undefined,
  grepInvert: process.env.GREP_INVERT?.trim()
    ? new RegExp(process.env.GREP_INVERT.trim())
    : undefined,

  maxFailures: toNum(process.env.MAX_FAILURES, isCI ? 5 : 0),
  repeatEach: toNum(process.env.REPEAT_EACH, 1),

  reporter: isCI
    ? [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/report.json' }]]
    : [['list'], ['html', { open: 'on-failure' }]],

  retries: toNum(process.env.RETRIES, isCI ? 2 : 0),
  workers: toOptionalNum(process.env.WORKERS) ?? (isCI ? 4 : undefined),

  timeout: toNum(process.env.TIMEOUT, 30_000),
  globalTimeout: toNum(process.env.GLOBAL_TIMEOUT, isCI ? 15 * 60 * 1000 : 0),

  expect: {
    timeout: toNum(process.env.EXPECT_TIMEOUT, 5_000),
  },

  testMatch: process.env.TEST_MATCH?.trim()
    ? new RegExp(process.env.TEST_MATCH.trim())
    : /.*\.spec\.ts/,
  testIgnore: toList(process.env.TEST_IGNORE, [
    '**/helpers/**',
    '**/fixtures/**',
    '**/*.skip.spec.ts',
  ]),

  metadata: {
    team: process.env.META_TEAM || 'QA-Automation',
    domain: process.env.META_DOMAIN || 'Order-Portal',
    standardVersion: process.env.META_STANDARD_VERSION || '1.0.0',
  },

  quiet: toBool(process.env.QUIET, isCI),

  globalSetup: require.resolve('./tests/global.setup.ts'),
  globalTeardown: require.resolve('./tests/global.teardown.ts'),

  use: {
    baseURL: process.env.APP_BASE_URL || 'http://127.0.0.1:5500',
    headless: toBool(process.env.HEADLESS, isCI),
    viewport: {
      width: toNum(process.env.VIEWPORT_WIDTH, 1280),
      height: toNum(process.env.VIEWPORT_HEIGHT, 720),
    },
    actionTimeout: toNum(process.env.ACTION_TIMEOUT, 10_000),
    navigationTimeout: toNum(process.env.NAVIGATION_TIMEOUT, 15_000),
    screenshot: (process.env.SCREENSHOT as 'off' | 'on' | 'only-on-failure') || 'only-on-failure',
    trace: (process.env.TRACE as 'off' | 'on' | 'retain-on-failure' | 'on-first-retry') || 'on-first-retry',
    video: (process.env.VIDEO as 'off' | 'on' | 'retain-on-failure' | 'on-first-retry') || 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      teardown: 'cleanup',
    },
    {
      name: 'cleanup',
      testMatch: /auth\.teardown\.ts/,
    },
    {
      name: 'chrome',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        ...(chromeChannel ? { channel: chromeChannel } : {}),
      },
    },
  ],
});