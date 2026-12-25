const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    actionTimeout: 5000,
    baseURL: 'http://localhost:4801/casaapp/',
    viewport: { width: 390, height: 844 },
    locale: 'it-IT',
    timezoneId: 'Europe/Rome',
  },
  projects: [
    { name: 'Chrome' },
    // Playwright prova l'uso senza rete solo in Chromium
    { name: 'iPhone', use: devices['iPhone 15'], testIgnore: 'installazione.spec.js' },
  ],
  webServer: {
    command: 'npm run build && node tests/server.mjs',
    url: 'http://localhost:4801/casaapp/',
    timeout: 120_000,
    stdout: 'pipe', // altrimenti gli errori della build non si vedono
  },
});
