// tests/global.setup.ts
import { FullConfig } from '@playwright/test';

export default async function globalSetup(config: FullConfig) {
  console.log(`[Global Setup] Starting suite | metadata: ${JSON.stringify(config.metadata)}`);
  // Initialize test data, seed DB, or verify environment readiness here
}