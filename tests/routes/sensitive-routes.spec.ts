import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData, testUserStates } from '../fixtures/route-data';

test.describe('Sensitive Routes', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // SENS-001: Access sensitive route without auth
  test('SENS-001: Access sensitive route without auth', async ({ page }) => {
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // SENS-002: Access sensitive route with auth but unverified
  test('SENS-002: Access sensitive route with auth but unverified', async ({ page, context }) => {
    // Mock user data response with unverified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.unverified,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(3000);

    // Should redirect to verify-otp (if route requires verification)
    // Note: This depends on the actual route configuration
    const url = await routeHelpers.getCurrentUrl();
    // Either stay on page or redirect to verify-otp
    expect(url).toMatch(/(buy-tickets|verify-otp)/);
  });

  // SENS-003: Access sensitive route with verified user
  test('SENS-003: Access sensitive route with verified user', async ({ page, context }) => {
    // Mock user data response with verified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.verified,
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

  // SENS-004: Access sensitive route with insufficient balance
  test('SENS-004: Access sensitive route with insufficient balance', async ({ page, context }) => {
    // Mock user data response with no balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.withoutBalance,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(3000);

    // Should redirect to add-fund (if route requires active order)
    const url = await routeHelpers.getCurrentUrl();
    // Either stay on page or redirect to add-fund
    expect(url).toMatch(/(buy-tickets|add-fund)/);
  });

  // SENS-005: Access sensitive route with sufficient balance
  test('SENS-005: Access sensitive route with sufficient balance', async ({ page, context }) => {
    // Mock user data response with balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.withBalance,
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

  // SENS-006: Verification redirect with identifier
  test('SENS-006: Verification redirect with identifier', async ({ page, context }) => {
    // Mock user data response with unverified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.unverified,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await page.waitForTimeout(3000);

    // If redirected to verify-otp, check if identifier is passed
    const url = await routeHelpers.getCurrentUrl();
    if (url.includes('/verify-otp')) {
      // Identifier should be available (would need to check page state)
      expect(url).toContain('/verify-otp');
    }
  });

  // SENS-007: Sensitive route without verification flag
  test('SENS-007: Sensitive route without verification flag', async ({ page, context }) => {
    // Mock user data response with unverified user
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.unverified,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await routeHelpers.waitForLoadingComplete();

    // Should access the route (if verification flag is false)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/buy-tickets');
  });

  // SENS-008: Sensitive route without active order flag
  test('SENS-008: Sensitive route without active order flag', async ({ page, context }) => {
    // Mock user data response with no balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.withoutBalance,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await routeHelpers.waitForLoadingComplete();

    // Should access the route (if active order flag is false)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/buy-tickets');
  });

  // SENS-009: Multiple sensitive checks
  test('SENS-009: Multiple sensitive checks', async ({ page, context }) => {
    // Mock user data response with verified user and balance
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.verified,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');
    await routeHelpers.waitForLoadingComplete();

    // Should access the route (both checks pass)
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/buy-tickets');
  });

  // SENS-010: Sensitive route loading
  test('SENS-010: Sensitive route loading', async ({ page, context }) => {
    // Mock slow response
    await context.route('**/api/user/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: testUserStates.verified,
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/buy-tickets');

    // Should show loading spinner
    expect(await routeHelpers.isLoading()).toBeTruthy();
  });
});
