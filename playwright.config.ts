import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir:'tests',
  testMatch:'*.spec.ts',
  workers:2,
  use:{baseURL:'http://127.0.0.1:5181',channel:process.env.PLAYWRIGHT_CHANNEL},
  webServer:{
    command:process.env.PLAYWRIGHT_PREVIEW?'npm run preview -- --port 5181 --strictPort':'npm run dev -- --port 5181 --strictPort',
    url:'http://127.0.0.1:5181',
    reuseExistingServer:!process.env.CI,
  },
});
