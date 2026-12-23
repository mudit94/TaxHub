import {defineConfig,devices} from '@playwright/test';

export default defineConfig({
  testDir:'./tests/smoke',
  timeout:90000,
  expect:{timeout:15000},
  workers:1,
  retries:0,
  forbidOnly:true,
  reporter:[['list'],['html',{open:'never'}]],
  use:{
    ...devices['Desktop Chrome'],
    baseURL:process.env.LIVE_BASE_URL || 'https://taxhub-cguu.netlify.app',
    locale:'en-US',
    colorScheme:'light',
    trace:'retain-on-failure',
    screenshot:'only-on-failure'
  }
});
