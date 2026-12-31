import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir:'./tests/browser',
  workers:1,
  retries:0,
  timeout:45000,
  reporter:[['list'],['html',{open:'never'}]],
  use:{
    baseURL:'http://127.0.0.1:5173',
    screenshot:'only-on-failure',
    video:'on',
    trace:'retain-on-failure',
    colorScheme:'light',
    reducedMotion:'reduce'
  },
  webServer:{
    command:'npm run dev',
    url:'http://127.0.0.1:5173',
    reuseExistingServer:false,
    timeout:30000
  },
  projects:[
    {name:'desktop-chromium',use:{...devices['Desktop Chrome'],viewport:{width:1280,height:900}}},
    {name:'mobile-chromium',use:{...devices['Pixel 7'],defaultBrowserType:'chromium'}}
  ]
});
