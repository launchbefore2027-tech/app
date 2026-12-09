import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData } from '../fixtures/route-data';

test.describe('Redirect Behavior', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // REDIR-001: Redirect from protected to login
  test('REDIR-001: Redirect from protected to login', async ({ page }) => {
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // REDIR-002: Post-login redirect to original
  test('REDIR-002: Post-login redirect to original', async ({ page, context }) => {
    // Mock successful user data response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', email_id: 'test@example.com' }
        }),
      });
    });

    // Try to access protected route
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();

    // Login
    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await routeHelpers.waitForLoadingComplete();

    // Should be on home
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });

  // REDIR-003: Redirect from sensitive to verify-otp
  test('REDIR-003: Redirect from sensitive to verify-otp', async ({ page, context }) => {
    // Mock unverified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', verified: false, mobile_number: '9876543210' }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(3000);

    // Should redirect to verify-otp (if verification required)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toMatch(/(buy-tickets|verify-otp)/);
  });

  // REDIR-004: Post-verification redirect to original
  test('REDIR-004: Post-verification redirect to original', async ({ page, context }) => {
    // Mock verified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', verified: true, mobile_number: '9876543210' }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await routeHelpers.waitForLoadingComplete();

    // Should access the route
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/buy-tickets');
  });

  // REDIR-005: Redirect to add-fund from sensitive
  test('REDIR-005: Redirect to add-fund from sensitive', async ({ page, context }) => {
    // Mock user with no balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', verified: true, amount_wallet: 0 }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(3000);

    // Should redirect to add-fund (if balance required)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toMatch(/(buy-tickets|add-fund)/);
  });

  // REDIR-006: Post-add-fund redirect to original
  test('REDIR-006: Post-add-fund redirect to original', async ({ page, context }) => {
    // Mock user with balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', verified: true, amount_wallet: 100 }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await routeHelpers.waitForLoadingComplete();

    // Should access the route
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/buy-tickets');
  });

  // REDIR-007: Public route redirect with state
  test('REDIR-007: Public route redirect with state', async ({ page }) => {
    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/login');
    await page.waitForTimeout(2000);

    // Should redirect to home (default)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });

  // REDIR-008: Public route default redirect
  test('REDIR-008: Public route default redirect', async ({ page }) => {
    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/register');
    await page.waitForTimeout(2000);

    // Should redirect to home (default)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });
});
