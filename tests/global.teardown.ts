// tests/global.teardown.ts
import { FullConfig } from '@playwright/test';

export default async function globalTeardown(config: FullConfig) {
  console.log(`[Global Teardown] Finished suite | workers: ${config.workers ?? 'auto'}`);
  // Clean up temporary test artifacts or reset synthetic test state here
}