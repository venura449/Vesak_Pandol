// @ts-check
import { test, expect } from '@playwright/test';

test('sponsor can log in and navigate the sponsor dashboard', async ({ page }) => {
  let currentName = 'Gayasha';
  let currentPassword = 'Gayasha123@';

  await page.route('**/api/auth/login', async (route) => {
    const body = route.request().postDataJSON();
    if (body?.password !== currentPassword) {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: 'sponsor-1',
          name: currentName,
          email: 'abc@gmail.com',
          role: 'sponsor',
          createdAt: '2026-04-22T00:00:00.000Z',
        },
        token: 'mock-sponsor-token',
      }),
    });
  });

  await page.route('**/api/sponsors/me/profile', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        company: 'ABC Holdings',
        donationBudget: 50000,
      }),
    });
  });

  await page.route('**/api/sponsors/me/invitations', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.route('**/api/sponsors/me/donations', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.route('**/api/events', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.route('**/api/sponsors/me/event-totals', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({}),
    });
  });

  await page.route('**/api/auth/profile', async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.fallback();
      return;
    }

    const body = route.request().postDataJSON();

    if (body?.newPassword) {
      if (body.currentPassword !== currentPassword) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Current password is incorrect.' }),
        });
        return;
      }

      currentPassword = body.newPassword;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Password changed successfully!' }),
      });
      return;
    }

    if (body?.name) {
      currentName = body.name;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: 'sponsor-1',
          name: currentName,
          email: 'abc@gmail.com',
          role: 'sponsor',
          createdAt: '2026-04-22T00:00:00.000Z',
        },
      }),
    });
  });

  await page.goto('/login');

  await page.locator('input[name="email"]').fill('abc@gmail.com');
  await page.locator('input[name="password"]').fill('Gayasha123@');
  await page.getByRole('button', { name: 'Sign In →' }).click();

  await expect(page).toHaveURL(/\/sponsor$/);
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();

  await expect(page.getByRole('button', { name: 'Browse Events', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Invitations', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'My Events', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'My Donations', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Browse Events', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Browse Events', exact: true })).toBeVisible();
  await expect(page.getByText('Events Seeking Sponsors')).toBeVisible();

  await page.getByRole('button', { name: 'Invitations', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Invitations', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'My Events', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My Events', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'My Donations', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My Donations', exact: true })).toBeVisible();

  await page.locator('header').getByText('Gayasha', { exact: true }).click();
  await expect(page.getByText('Edit Profile')).toBeVisible();

  await page.locator('input[type="text"]').first().fill('Gayasha Updated');
  await page.getByRole('button', { name: 'Save', exact: true }).click();

  await expect(page.getByText('Name updated!')).toBeVisible();
  await expect(page.getByText('Edit Profile')).toBeHidden();
  await expect(page.locator('header').getByText('Gayasha Updated', { exact: true })).toBeVisible();

  await page.locator('header').getByText('Gayasha Updated', { exact: true }).click();
  await page.getByRole('button', { name: 'Password', exact: true }).click();

  await page.locator('input[type="password"]').first().fill('Gayasha123@');
  await page.locator('input[type="password"]').nth(1).fill('NewSponsor123@');
  await page.locator('input[type="password"]').nth(2).fill('NewSponsor123@');
  await page.getByRole('button', { name: 'Update Password', exact: true }).click();

  await expect(page.getByText('Password changed!')).toBeVisible();
  await expect(page.getByText('Edit Profile')).toBeHidden();

  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.locator('input[name="email"]').fill('abc@gmail.com');
  await page.locator('input[name="password"]').fill('NewSponsor123@');
  await page.getByRole('button', { name: 'Sign In →' }).click();

  await expect(page).toHaveURL(/\/sponsor$/);
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();

  await page.locator('header').getByText('Gayasha Updated', { exact: true }).click();
  await page.getByRole('button', { name: 'Password', exact: true }).click();
  await page.locator('input[type="password"]').first().fill('NewSponsor123@');
  await page.locator('input[type="password"]').nth(1).fill('Gayasha123@');
  await page.locator('input[type="password"]').nth(2).fill('Gayasha123@');
  await page.getByRole('button', { name: 'Update Password', exact: true }).click();

  await expect(page.getByText('Password changed!')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.locator('input[name="email"]').fill('abc@gmail.com');
  await page.locator('input[name="password"]').fill('Gayasha123@');
  await page.getByRole('button', { name: 'Sign In →' }).click();

  await expect(page).toHaveURL(/\/sponsor$/);
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
});
