const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    actionTimeout: 5000,
    baseURL: 'http://localhost:4801/casaapp/',
    viewport: { width: 390, height: 844 },
    locale: 'it-IT',
    timezoneId: 'Europe/Rome',
  },
  webServer: {
    command: 'npm run build && node tests/server.mjs',
    url: 'http://localhost:4801/casaapp/',
    timeout: 120_000,
    stdout: 'pipe', // altrimenti gli errori della build non si vedono
  },
});
