import {defineConfig, devices} from '@playwright/test';

export default defineConfig({
  testDir:'./tests/e2e',
  fullyParallel:true,
  timeout:60000,
  forbidOnly:Boolean(process.env.CI),
  retries:process.env.CI ? 1 : 0,
  workers:process.env.CI ? 2 : undefined,
  reporter:[['list'],['html',{open:'never'}]],
  use:{
    baseURL:'http://127.0.0.1:8766',
    locale:'en-US',
    colorScheme:'light',
    trace:'retain-on-failure',
    screenshot:'only-on-failure'
  },
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome']}},
    {name:'mobile',use:{...devices['Pixel 7']}}
  ],
  webServer:{
    command:'npm start',
    url:'http://127.0.0.1:8766',
    reuseExistingServer:!process.env.CI,
    timeout:120000
  }
});
