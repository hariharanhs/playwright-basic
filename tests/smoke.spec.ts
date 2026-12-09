import { test, expect } from '@playwright/test';

test.describe('Task Board — Smoke @smoke', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo-app.html');
  });

  test('displays header and initial seed tasks @smoke', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Task & Release Board' })).toBeVisible();
    await expect(page.getByTestId('task-item')).toHaveCount(2);
    await expect(page.getByText('Verify login flow')).toBeVisible();
  });

  test('filters tasks by search keyword @smoke', async ({ page }) => {
    const searchBox = page.getByLabel('Filter:');
    await searchBox.fill('checkout');

    await expect(page.getByText('Validate checkout totals')).toBeVisible();
    await expect(page.getByText('Verify login flow')).toBeHidden();
  });
});