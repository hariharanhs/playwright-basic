import { test, expect } from '@playwright/test';

// 24. Per-describe execution mode, retries, and timeout
test.describe('Task Creation Workflow @regression', () => {
  test.describe.configure({
    mode: 'serial', // Run steps in order within this block when state builds sequentially
    retries: 1,     // Override retries specifically for this group
    timeout: 20_000,
  });

  test('adds a new task and shows confirmation status', async ({ page }, testInfo) => {
    // Retry strategy example: reset/log diagnostics only when a retry attempt runs
    if (testInfo.retry > 0) {
      console.warn(`Retry attempt #${testInfo.retry} for: ${testInfo.title}`);
    }

    await page.goto('/demo-app.html');

    const uniqueTask = `Release sign-off #${testInfo.parallelIndex}-${testInfo.retry}`;
    await page.getByLabel('New Task Title').fill(uniqueTask);
    await page.getByRole('button', { name: 'Add Task' }).click();

    await expect(page.getByRole('status')).toHaveText(`Added "${uniqueTask}"`);
    await expect(page.getByTestId('task-item')).toHaveCount(3);
  });
});