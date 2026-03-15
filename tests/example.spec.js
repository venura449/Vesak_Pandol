// @ts-check
import { test, expect } from '@playwright/test';

test('user can log in and reach the dashboard', async ({ page }) => {
  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'participant',
          createdAt: '2026-04-22T00:00:00.000Z',
        },
        token: 'mock-token',
      }),
    });
  });

  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

  await page.locator('input[name="email"]').fill('test@example.com');
  await page.locator('input[name="password"]').fill('password123');
  await page.getByRole('button', { name: 'Sign In →' }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText('Welcome back')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Test User' })).toBeVisible();
});
