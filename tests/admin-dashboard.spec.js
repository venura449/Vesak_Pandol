// @ts-check
import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'IT23150416@my.sliit.lk';
const INITIAL_PASSWORD = 'Gayasha123@';
const UPDATED_PASSWORD = 'AdminPass123@';
const INITIAL_NAME = 'ITPM Admin';
const UPDATED_NAME = 'ITPM Admin Updated';

function createState() {
  return {
    name: INITIAL_NAME,
    password: INITIAL_PASSWORD,
    users: [
      {
        _id: 'user-1',
        name: 'Saman Kumara',
        email: 'saman@sliit.lk',
        role: 'participant',
        createdAt: '2025-10-01T00:00:00.000Z',
      },
      {
        _id: 'user-2',
        name: 'Kavindu Wickramasinghe',
        email: 'kavindu@sliit.lk',
        role: 'oc',
        createdAt: '2025-09-20T00:00:00.000Z',
      },
      {
        _id: 'admin-1',
        name: INITIAL_NAME,
        email: ADMIN_EMAIL,
        role: 'admin',
        createdAt: '2025-08-15T00:00:00.000Z',
      },
    ],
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
        sizeChart: [{ size: 'M', quantity: 4 }],
      },
      {
        _id: 'merch-2',
        title: 'SLIIT Welcome Hoodie',
        description: 'Soft cotton hoodie for new students.',
        faculty: 'Computing',
        event: 'Orientation 2026',
        batchYear: 2026,
        imageUrl: '',
        price: 2500,
        status: 'approved',
        sizeChart: [{ size: 'L', quantity: 8 }],
      },
      {
        _id: 'merch-3',
        title: 'Tech Summit Tee',
        description: 'Shirt for the annual summit.',
        faculty: 'Engineering',
        event: 'Tech Summit 2026',
        batchYear: 2026,
        imageUrl: '',
        price: 2000,
        status: 'published',
        sizeChart: [{ size: 'S', quantity: 5 }],
      },
    ],
    events: [
      {
        _id: 'event-1',
        title: 'Code Rush 2026',
        description: 'A fast-paced campus coding challenge.',
        faculty: 'Computing',
        category: 'Competition',
        date: '2026-04-30T10:00:00.000Z',
        location: 'Main Hall',
        budgetGoal: 50000,
        status: 'pending',
        createdBy: { name: 'OC Team' },
      },
      {
        _id: 'event-2',
        title: 'Creative Night',
        description: 'Showcase your creativity on stage.',
        faculty: 'Humanities',
        category: 'Night / Cultural',
        date: '2026-05-03T18:00:00.000Z',
        location: 'Auditorium',
        budgetGoal: 0,
        status: 'approved',
        createdBy: { name: 'Admin' },
      },
      {
        _id: 'event-3',
        title: 'Hack Expo',
        description: 'Published event used for overview metrics.',
        faculty: 'Computing',
        category: 'Workshop',
        date: '2026-05-10T09:00:00.000Z',
        location: 'Innovation Lab',
        budgetGoal: 10000,
        status: 'published',
        createdBy: { name: 'Admin' },
      },
    ],
    ocApplications: [
      {
        _id: 'app-1',
        eventName: 'Creative Night',
        status: 'pending',
        score: 72,
        createdAt: '2026-04-21T00:00:00.000Z',
        student: {
          name: 'Saman Kumara',
          email: 'saman@sliit.lk',
        },
        scoreBreakdown: {
          accountAgeScore: 28,
          merchandiseScore: 12,
          loginStreakScore: 32,
        },
      },
      {
        _id: 'app-2',
        eventName: 'Hack Expo',
        status: 'accepted',
        score: 61,
        createdAt: '2026-04-20T00:00:00.000Z',
        student: {
          name: 'Nethmi Silva',
          email: 'nethmi@sliit.lk',
        },
        scoreBreakdown: {
          accountAgeScore: 24,
          merchandiseScore: 10,
          loginStreakScore: 27,
        },
      },
    ],
    orders: [
      {
        _id: 'order-1',
        student: {
          name: 'Saman Kumara',
          email: 'saman@sliit.lk',
        },
        merchandise: {
          title: 'Orientation Cap',
          faculty: 'Computing',
        },
        size: 'M',
        quantity: 1,
        timeSlot: '2026-05-01T10:00:00.000Z',
        createdAt: '2026-04-22T10:00:00.000Z',
        collected: false,
      },
    ],
    sponsors: [
      {
        _id: 'sponsor-1',
        company: 'ABC Holdings',
        categories: ['Competition', 'Workshop'],
        donationBudget: 50000,
        user: {
          name: 'Gayasha',
          email: 'abc@gmail.com',
        },
      },
    ],
    invitations: [
      {
        _id: 'inv-1',
        status: 'pending',
        createdAt: '2026-04-22T00:00:00.000Z',
        event: {
          title: 'Code Rush 2026',
          faculty: 'Computing',
          category: 'Competition',
        },
        sponsorUser: {
          name: 'Gayasha',
          email: 'abc@gmail.com',
        },
      },
    ],
    donations: [
      {
        _id: 'don-1',
        amount: 25000,
        note: 'Main sponsor support',
        createdAt: '2026-04-22T00:00:00.000Z',
        sponsorUser: {
          name: 'Gayasha',
          email: 'abc@gmail.com',
        },
        event: {
          title: 'Hack Expo',
          faculty: 'Computing',
        },
      },
    ],
  };
}

function applyUserFilters(users, url) {
  const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
  const role = url.searchParams.get('role') ?? 'all';

  return users.filter((user) => {
    const matchesRole = role === 'all' || user.role === role;
    const matchesSearch =
      !search ||
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search);
    return matchesRole && matchesSearch;
  });
}

async function installAdminMocks(page, state) {
  await page.route('**/api/auth/login', async (route) => {
    const body = route.request().postDataJSON();
    if (body?.email !== ADMIN_EMAIL || body?.password !== state.password) {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid email or password' }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: 'admin-1',
          name: state.name,
          email: ADMIN_EMAIL,
          role: 'admin',
          createdAt: '2025-08-15T00:00:00.000Z',
        },
        token: 'mock-admin-token',
      }),
    });
  });

  await page.route('**/api/auth/profile', async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.fallback();
      return;
    }

    const body = route.request().postDataJSON();

    if (body?.newPassword) {
      if (body.currentPassword !== state.password) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Current password is incorrect.' }),
        });
        return;
      }

      state.password = body.newPassword;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Password changed successfully!' }),
      });
      return;
    }

    if (body?.name?.trim()) {
      state.name = body.name.trim();
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: {
          _id: 'admin-1',
          name: state.name,
          email: ADMIN_EMAIL,
          role: 'admin',
          createdAt: '2025-08-15T00:00:00.000Z',
        },
      }),
    });
  });

  await page.route(/\/api\/users(\?.*)?$/, async (route) => {
    const url = new URL(route.request().url());

    if (route.request().method() === 'GET') {
      const filtered = applyUserFilters(state.users, url);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(filtered),
      });
      return;
    }

    await route.fallback();
  });

  await page.route(/\/api\/users\/[^/]+$/, async (route) => {
    const userId = route.request().url().split('/').at(-1);
    const index = state.users.findIndex((user) => user._id === userId);

    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      if (index >= 0) {
        state.users[index] = {
          ...state.users[index],
          name: body?.name ?? state.users[index].name,
          email: body?.email ?? state.users[index].email,
          role: body?.role ?? state.users[index].role,
        };
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.users[index]),
      });
      return;
    }

    if (route.request().method() === 'DELETE') {
      state.users = state.users.filter((user) => user._id !== userId);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Deleted' }),
      });
      return;
    }

    await route.fallback();
  });

  const merchList = () => state.merchandise;
  await page.route('**/api/merchandise', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(merchList().filter((item) => item.status === 'published')),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/merchandise/pending', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(merchList().filter((item) => item.status === 'pending')),
    });
  });

  await page.route('**/api/merchandise/approved', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(merchList().filter((item) => item.status === 'approved')),
    });
  });

  await page.route(/\/api\/merchandise\/[^/]+(\/approve|\/publish|\/unpublish)?$/, async (route) => {
    const url = new URL(route.request().url());
    const parts = url.pathname.split('/');
    const id = parts[parts.indexOf('merchandise') + 1];
    const action = parts.at(-1);
    const item = state.merchandise.find((entry) => entry._id === id);

    if (route.request().method() === 'PUT' && item) {
      if (action === 'approve') item.status = 'approved';
      if (action === 'publish') item.status = 'published';
      if (action === 'unpublish') item.status = 'approved';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(item),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/events/all', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.events),
    });
  });

  await page.route(/\/api\/events\/[^/]+(\/approve|\/publish|\/unpublish)?$/, async (route) => {
    const url = new URL(route.request().url());
    const parts = url.pathname.split('/');
    const id = parts[parts.indexOf('events') + 1];
    const action = parts.at(-1);
    const ev = state.events.find((entry) => entry._id === id);

    if (route.request().method() === 'PUT' && ev) {
      if (action === 'approve') ev.status = 'approved';
      if (action === 'publish') ev.status = 'published';
      if (action === 'unpublish') ev.status = 'approved';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(ev),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/events/**/registrations', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.route('**/api/oc-applications', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.ocApplications),
      });
      return;
    }

    await route.fallback();
  });

  await page.route(/\/api\/oc-applications\/[^/]+\/status$/, async (route) => {
    const id = route.request().url().split('/').at(-2);
    const app = state.ocApplications.find((entry) => entry._id === id);

    if (route.request().method() === 'PUT' && app) {
      const body = route.request().postDataJSON();
      app.status = body?.status ?? app.status;
      app.reviewNote = body?.reviewNote ?? '';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(app),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/orders/slots', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.orders),
    });
  });

  await page.route('**/api/orders/assign-slots', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.orders),
    });
  });

  await page.route(/\/api\/orders\/[^/]+\/collect$/, async (route) => {
    const orderId = route.request().url().split('/').at(-2);
    const order = state.orders.find((entry) => entry._id === orderId);
    if (route.request().method() === 'PUT' && order) {
      order.collected = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(order),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/sponsors', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.sponsors),
    });
  });

  await page.route('**/api/sponsors/invitations', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.invitations),
    });
  });

  await page.route('**/api/sponsors/all-donations', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.donations),
    });
  });
}

async function signIn(page, password = INITIAL_PASSWORD) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe('admin dashboard', () => {
  test('admin can log in and inspect the main admin modules', async ({ page }) => {
    const state = createState();
    await installAdminMocks(page, state);

    await signIn(page);

    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
    await expect(page.locator('aside').getByText('Admin Portal', { exact: true })).toBeVisible();
    await expect(page.getByText(ADMIN_EMAIL, { exact: true })).toBeVisible();
    await expect(page.getByText('Welcome, ITPM Admin', { exact: false })).toBeVisible();

    await expect(page.getByRole('button', { name: 'Merchandise', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Collection Slots', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Events', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Users', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sponsors', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'OC Applications', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Users', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'User Management', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Merchandise', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Merchandise Management', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Collection Slots', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Collection Time Slots', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Events', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Event Management', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Sponsors', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Sponsor Management', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'OC Applications', exact: true }).click();
    await expect(page.locator('main h2', { hasText: 'OC Applications' })).toBeVisible();
  });

  test('admin can manage users, approvals, and OC applications end to end', async ({ page }) => {
    const state = createState();
    await installAdminMocks(page, state);

    await signIn(page);

    await page.getByRole('button', { name: 'Users', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'User Management', exact: true })).toBeVisible();

    const userRow = page.locator('tr', { hasText: 'Saman Kumara' }).first();
    await userRow.getByRole('button', { name: 'View', exact: true }).click();
    await expect(page.getByText('User Profile', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit This User', exact: true }).click();

    await page.locator('input[value="Saman Kumara"]').fill('Saman Perera');
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await expect(page.getByText('User updated successfully!', { exact: true })).toBeVisible();
    await expect(page.getByText('Saman Perera', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Merchandise', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Merchandise Management', exact: true })).toBeVisible();
    const merchRow = page.locator('tr', { hasText: 'Orientation Cap' }).first();
    await merchRow.getByRole('button', { name: 'Approve', exact: true }).click();
    await expect(merchRow.getByText('approved', { exact: true })).toBeVisible();
    await merchRow.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(merchRow.getByText('published', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Events', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Event Management', exact: true })).toBeVisible();
    const eventRow = page.locator('tr', { hasText: 'Code Rush 2026' }).first();
    await eventRow.getByRole('button', { name: 'Approve', exact: true }).click();
    await expect(eventRow.getByText('Approved', { exact: true })).toBeVisible();
    await eventRow.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(eventRow.getByText('Published', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'OC Applications', exact: true }).click();
    await expect(page.locator('main h2', { hasText: 'OC Applications' })).toBeVisible();
    await page.getByRole('button', { name: 'Accept', exact: true }).click();
    await page.getByRole('button', { name: 'Confirm Accept', exact: true }).click();
    await expect(
      page.locator('table tbody tr', { hasText: 'Saman Kumara' }).getByText('Accepted', { exact: true }),
    ).toBeVisible();
  });

  test('admin can update profile, change password, sign out, and sign back in', async ({ page }) => {
    const state = createState();
    await installAdminMocks(page, state);

    await signIn(page);

    await page.locator('header').getByText(INITIAL_NAME, { exact: true }).click();
    await page.getByRole('button', { name: 'Profile Info', exact: true }).click();
    await page.getByPlaceholder('Your full name').fill(UPDATED_NAME);
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();

    await expect(page.getByText('Name updated successfully!', { exact: true })).toBeVisible();
    await expect(page.locator('header').getByText(UPDATED_NAME, { exact: true })).toBeVisible();

    await page.locator('header').getByText(UPDATED_NAME, { exact: true }).click();
    await page.getByRole('button', { name: 'Change Password', exact: true }).click();
    await page.getByPlaceholder('Enter current password').fill(INITIAL_PASSWORD);
    await page.getByPlaceholder('Minimum 6 characters').fill(UPDATED_PASSWORD);
    await page.getByPlaceholder('Re-enter new password').fill(UPDATED_PASSWORD);
    await page.getByRole('button', { name: 'Update Password', exact: true }).click();

    await expect(page.getByText('Password changed successfully!', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);

    await signIn(page, UPDATED_PASSWORD);
    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
    await expect(page.getByText(UPDATED_NAME, { exact: true })).toBeVisible();
  });
});
