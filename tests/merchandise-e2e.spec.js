// @ts-check
import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'IT23150416@my.sliit.lk';
const ADMIN_PASSWORD = 'Gayasha123@';
const USER_EMAIL = 'saman@sliit.lk';
const USER_PASSWORD = 'Test1234@';

function createState() {
  return {
    adminName: 'ITPM Admin',
    userName: 'Saman Kumara',
    adminPassword: ADMIN_PASSWORD,
    userPassword: USER_PASSWORD,
    merchandise: [
      {
        _id: 'merch-1',
        title: 'Orientation Cap',
        description: 'Campus cap for new students.',
        faculty: 'Computing',
        event: 'Orientation 2026',
        batchYear: 2026,
        imageUrl: '',
        price: 1500,
        status: 'pending',
        sizeChart: [
          { size: 'M', quantity: 4 },
          { size: 'L', quantity: 2 },
        ],
      },
      {
        _id: 'merch-2',
        title: 'Published Hoodie',
        description: 'Already published merchandise item.',
        faculty: 'Computing',
        event: 'Orientation 2026',
        batchYear: 2026,
        imageUrl: '',
        price: 2500,
        status: 'published',
        sizeChart: [{ size: 'M', quantity: 5 }],
      },
    ],
    orders: [],
  };
}

async function installMerchandiseMocks(page, state) {
  await page.route('**/api/auth/login', async (route) => {
    const body = route.request().postDataJSON();
    const isAdmin = body?.email === ADMIN_EMAIL && body?.password === state.adminPassword;
    const isUser = body?.email === USER_EMAIL && body?.password === state.userPassword;

    if (!isAdmin && !isUser) {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid email or password' }),
      });
      return;
    }

    const role = isAdmin ? 'admin' : 'participant';
    const name = isAdmin ? state.adminName : state.userName;
    const email = isAdmin ? ADMIN_EMAIL : USER_EMAIL;

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: isAdmin ? 'admin-1' : 'user-1',
          name,
          email,
          role,
          createdAt: '2025-08-15T00:00:00.000Z',
        },
        token: `${role}-mock-token`,
      }),
    });
  });

  await page.route('**/api/auth/profile', async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.fallback();
      return;
    }

    const body = route.request().postDataJSON();
    if (body?.name?.trim()) {
      if (route.request().headers()['authorization']?.includes('admin-mock-token')) {
        state.adminName = body.name.trim();
      } else {
        state.userName = body.name.trim();
      }
    }

    const isAdmin = route.request().headers()['authorization']?.includes('admin-mock-token');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: isAdmin ? 'admin-1' : 'user-1',
          name: isAdmin ? state.adminName : state.userName,
          email: isAdmin ? ADMIN_EMAIL : USER_EMAIL,
          role: isAdmin ? 'admin' : 'participant',
          createdAt: '2025-08-15T00:00:00.000Z',
        },
      }),
    });
  });

  await page.route('**/api/merchandise', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.merchandise.filter((item) => item.status === 'published')),
      });
      return;
    }

    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON();
      const created = {
        _id: `merch-${state.merchandise.length + 1}`,
        title: body?.title ?? 'Untitled',
        description: body?.description ?? '',
        faculty: body?.faculty ?? '',
        event: body?.event ?? '',
        batchYear: Number(body?.batchYear ?? 2026),
        imageUrl: body?.imageUrl ?? '',
        price: Number(body?.price ?? 0),
        status: 'pending',
        sizeChart: body?.sizeChart ?? [],
      };
      state.merchandise.unshift(created);
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(created),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/merchandise/pending', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.merchandise.filter((item) => item.status === 'pending')),
    });
  });

  await page.route('**/api/merchandise/approved', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.merchandise.filter((item) => item.status === 'approved')),
    });
  });

  await page.route(/\/api\/merchandise\/[^/]+(\/approve|\/publish)?$/, async (route) => {
    const parts = new URL(route.request().url()).pathname.split('/');
    const id = parts[parts.indexOf('merchandise') + 1];
    const action = parts.at(-1);
    const item = state.merchandise.find((entry) => entry._id === id);

    if (route.request().method() === 'PUT' && item) {
      if (action === 'approve') item.status = 'approved';
      if (action === 'publish') item.status = 'published';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(item),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/orders/my', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.orders),
    });
  });

  await page.route('**/api/orders', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback();
      return;
    }

    const body = route.request().postDataJSON();
    const merch = state.merchandise.find((item) => item._id === body?.merchandiseId);
    const order = {
      _id: `order-${state.orders.length + 1}`,
      merchandise: merch,
      size: body?.size ?? 'M',
      quantity: Number(body?.quantity ?? 1),
      totalAmount: Number(merch?.price ?? 0) * Number(body?.quantity ?? 1),
      paymentReference: `PAY-${String(state.orders.length + 1).padStart(3, '0')}`,
      paymentStatus: 'paid',
      collected: false,
      createdAt: new Date().toISOString(),
    };

    state.orders.unshift(order);

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify(order),
    });
  });
}

async function signIn(page, email, password) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
}

test('admin publishes merchandise and participant buys it end to end', async ({ page }) => {
  const state = createState();
  await installMerchandiseMocks(page, state);

  await signIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await expect(page).toHaveURL(/\/admin$/);

  await page.getByRole('button', { name: 'Merchandise', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Merchandise Management', exact: true })).toBeVisible();

  const pendingRow = page.locator('tr', { hasText: 'Orientation Cap' }).first();
  await pendingRow.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(pendingRow.getByText('approved', { exact: true })).toBeVisible();
  await pendingRow.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(pendingRow.getByText('published', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  await signIn(page, USER_EMAIL, USER_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole('button', { name: 'Merchandise', exact: true }).click();
  await expect(page.locator('main').getByRole('heading', { name: 'Merchandise', exact: true })).toBeVisible();
  await expect(page.getByText('Orientation Cap', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Buy', exact: true }).first().click();
  await page.getByRole('button', { name: /^M\s*\(/ }).click();
  await page.getByRole('button', { name: 'Pay LKR 1,500', exact: true }).click();

  await expect(page.getByText('Purchase successful!', { exact: false })).toBeVisible();
  await page.waitForTimeout(2200);
  await page.getByRole('button', { name: /^My Orders/ }).click();
  await expect(page.getByText('Orientation Cap', { exact: true })).toBeVisible();
});
