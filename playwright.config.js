import {defineConfig} from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
export default defineConfig({
  testDir:'./tests',
  outputDir:path.join(os.tmpdir(),'peezy-demo-test-results'),
  fullyParallel:true,
  workers:4,
  reporter:'list',
  use:{baseURL:'http://127.0.0.1:4187/Peezy/',browserName:'chromium',headless:true},
  webServer:{command:'npm run dev',url:'http://127.0.0.1:4187/Peezy/',reuseExistingServer:false},
});
