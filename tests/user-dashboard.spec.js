// @ts-check
import { test, expect } from '@playwright/test';

const USER_EMAIL = 'saman@sliit.lk';
const INITIAL_PASSWORD = 'Test1234@';

function createState() {
  return {
    name: 'Saman Kumara',
    password: INITIAL_PASSWORD,
    orders: [
      {
        _id: 'order-1',
        merchandise: {
          _id: 'merch-1',
          title: 'Orientation Cap',
          faculty: 'Computing',
          event: 'Orientation 2026',
        },
        size: 'M',
        quantity: 1,
        totalAmount: 1500,
        paymentReference: 'PAY-001',
        paymentStatus: 'paid',
        collected: false,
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
        totalRaised: 12000,
        sponsors: [{ company: 'ABC Holdings', percentage: 24 }],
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
        totalRaised: 0,
        sponsors: [],
      },
    ],
    merchandise: [
      {
        _id: 'merch-1',
        title: 'SLIIT Welcome Hoodie',
        description: 'Soft cotton hoodie for new students.',
        faculty: 'Computing',
        event: 'Orientation 2026',
        batchYear: 2026,
        imageUrl: '',
        price: 1500,
        status: 'published',
        sizeChart: [
          { size: 'S', quantity: 3 },
          { size: 'M', quantity: 5 },
          { size: 'L', quantity: 2 },
        ],
      },
    ],
    registrations: new Set(),
    applications: [
      {
        _id: 'app-1',
        eventName: 'Creative Night',
        motivation: 'I want to help run the event smoothly.',
        score: 65,
        status: 'accepted',
        createdAt: '2026-04-21T00:00:00.000Z',
      },
    ],
    score: {
      total: 72,
      daysSinceJoin: 180,
      accountAgeScore: 28,
      orderCount: 1,
      merchandiseScore: 12,
      loginStreak: 4,
      loginStreakScore: 12,
      suggested: true,
    },
  };
}

async function installParticipantMocks(page, state) {
  await page.route('**/api/auth/login', async (route) => {
    const body = route.request().postDataJSON();
    if (body?.email !== USER_EMAIL || body?.password !== state.password) {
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
          _id: 'user-1',
          name: state.name,
          email: USER_EMAIL,
          role: 'participant',
          createdAt: '2025-10-01T00:00:00.000Z',
        },
        token: 'mock-participant-token',
      }),
    });
  });

  await page.route('**/api/auth/profile', async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            _id: 'user-1',
            name: state.name,
            email: USER_EMAIL,
            role: 'participant',
            createdAt: '2025-10-01T00:00:00.000Z',
          },
        }),
      });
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
          _id: 'user-1',
          name: state.name,
          email: USER_EMAIL,
          role: 'participant',
          createdAt: '2025-10-01T00:00:00.000Z',
        },
      }),
    });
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
    const item = state.merchandise.find((entry) => entry._id === body?.merchandiseId);
    const order = {
      _id: `order-${state.orders.length + 1}`,
      merchandise: item,
      size: body?.size ?? 'M',
      quantity: Number(body?.quantity ?? 1),
      totalAmount: Number(item?.price ?? 0) * Number(body?.quantity ?? 1),
      paymentReference: `PAY-${state.orders.length + 1}`,
      paymentStatus: 'paid',
      collected: false,
    };

    state.orders.unshift(order);

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify(order),
    });
  });

  await page.route('**/api/oc-applications/my-score', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.score),
    });
  });

  await page.route('**/api/oc-applications/my', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.applications),
    });
  });

  await page.route('**/api/oc-applications', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback();
      return;
    }

    const body = route.request().postDataJSON();
    const application = {
      _id: `app-${state.applications.length + 1}`,
      eventName: body?.eventName ?? 'Unknown',
      motivation: body?.motivation ?? '',
      score: state.score.total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    state.applications.unshift(application);

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify(application),
    });
  });

  await page.route('**/api/events/my-registrations', async (route) => {
    const registrations = state.events
      .filter((event) => state.registrations.has(event._id))
      .map((event) => ({ event }));

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(registrations),
    });
  });

  await page.route('**/api/events', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.events),
    });
  });

  await page.route('**/api/voting/contexts', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.route(/\/api\/events\/[^/]+\/register$/, async (route) => {
    const eventId = route.request().url().split('/').slice(-2, -1)[0];
    if (route.request().method() === 'POST') {
      state.registrations.add(eventId);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Registered' }),
      });
      return;
    }

    if (route.request().method() === 'DELETE') {
      state.registrations.delete(eventId);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Cancelled' }),
      });
      return;
    }

    await route.fallback();
  });

  await page.route('**/api/merchandise', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.merchandise),
    });
  });
}

async function signIn(page, password = INITIAL_PASSWORD) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(USER_EMAIL);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign In →' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.describe('user dashboard', () => {
  test('basic sign in and dashboard component validation', async ({ page }) => {
    const state = createState();
    await installParticipantMocks(page, state);

    await signIn(page);

    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true }).first()).toBeVisible();
    await expect(page.getByText('Welcome back', { exact: false })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Saman Kumara', exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Participant', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Member since', { exact: false })).toBeVisible();

    await expect(page.getByRole('button', { name: 'Dashboard', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Merchandise', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Events', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apply for OC', exact: true })).toBeVisible();

    await expect(page.locator('main').getByText('My Orders', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('published events', { exact: false })).toBeVisible();
    await expect(page.locator('main').getByText('Engagement', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('OC Applications', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Quick Access', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Browse & order event items', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Explore upcoming events', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Join the organising committee', { exact: true })).toBeVisible();
  });

  test('participant can update profile and change password end to end', async ({ page }) => {
    const state = createState();
    await installParticipantMocks(page, state);

    await signIn(page);

    await page.locator('header').getByText('Saman Kumara', { exact: true }).click();
    await page.getByRole('button', { name: 'Profile Info', exact: true }).click();
    await page.locator('input[type="text"]').fill('Saman Perera');
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();

    await expect(page.getByText('Name updated successfully!')).toBeVisible();
    await expect(page.locator('header').getByText('Saman Perera', { exact: true })).toBeVisible();

    await page.locator('header').getByText('Saman Perera', { exact: true }).click();
    await page.getByRole('button', { name: 'Change Password', exact: true }).click();
    await page.locator('input[placeholder="Enter current password"]').fill(INITIAL_PASSWORD);
    await page.locator('input[placeholder="Minimum 6 characters"]').fill('NewPass123@');
    await page.locator('input[placeholder="Re-enter new password"]').fill('NewPass123@');
    await page.getByRole('button', { name: 'Update Password', exact: true }).click();

    await expect(page.getByText('Password changed successfully!')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    await signIn(page, 'NewPass123@');
    await expect(page.getByRole('heading', { name: 'Saman Perera', exact: true })).toBeVisible();
  });

  test('participant can buy merchandise and see the order in my orders', async ({ page }) => {
    const state = createState();
    await installParticipantMocks(page, state);

    await signIn(page);
    await page.getByRole('button', { name: 'Merchandise', exact: true }).click();

    await expect(page.locator('main').getByRole('heading', { name: 'Merchandise', exact: true })).toBeVisible();
    await expect(page.getByText('SLIIT Welcome Hoodie', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Buy', exact: true }).click();
    await page.getByRole('button', { name: /^M\s*\(/ }).click();
    await page.getByRole('button', { name: 'Pay LKR 1,500', exact: true }).click();

    await expect(page.getByText('Purchase successful!', { exact: false })).toBeVisible();
    await page.waitForTimeout(2200);

    await expect(page.getByRole('button', { name: /^My Orders/ })).toBeVisible();
    await expect(page.getByText('SLIIT Welcome Hoodie', { exact: true })).toBeVisible();
  });

  test('participant can register and unregister from an event', async ({ page }) => {
    const state = createState();
    await installParticipantMocks(page, state);

    await signIn(page);
    await page.getByRole('button', { name: 'Events', exact: true }).click();

    await expect(page.locator('main').getByRole('heading', { name: 'Events', exact: true })).toBeVisible();
    await expect(page.getByText('Code Rush 2026', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Register', exact: true }).first().click();
    await page.getByRole('button', { name: /^My Registrations/ }).click();

    await expect(page.getByText('Code Rush 2026', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel Registration', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Cancel Registration', exact: true }).click();
    await expect(page.getByText('No registrations yet', { exact: true })).toBeVisible();
  });

  test('participant can submit an OC application from the dashboard', async ({ page }) => {
    const state = createState();
    await installParticipantMocks(page, state);

    await signIn(page);
    await page.getByRole('button', { name: 'Apply for OC', exact: true }).click();

    await expect(page.locator('main').getByRole('heading', { name: 'OC Application', exact: true })).toBeVisible();
    await expect(page.getByText('System Recommended', { exact: false })).toBeVisible();
    await expect(page.getByText('Apply to join the Organising Committee for an event', { exact: true })).toBeVisible();

    await page.locator('select').first().selectOption({ label: 'Code Rush 2026' });
    await page.locator('textarea').fill('I want to help deliver a well-organized event for other students.');
    await page.getByRole('button', { name: 'Submit Application', exact: true }).click();

    await expect(page.getByText('Application submitted successfully!', { exact: true })).toBeVisible();
    await expect(page.getByText('I want to help deliver a well-organized event for other students.', { exact: true })).toBeVisible();
    await expect(page.getByText('Under Review', { exact: false })).toBeVisible();
  });
});


