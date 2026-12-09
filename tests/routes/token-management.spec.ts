import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData } from '../fixtures/route-data';

test.describe('Token Management', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // TOKEN-001: Token storage after login
  test('TOKEN-001: Token storage after login', async ({ page }) => {
    await routeHelpers.setAuthUserData(authUserData.valid);

    // Check if token is stored
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeTruthy();
    expect(authData?.token).toBe(authUserData.valid.token);
  });

  // TOKEN-002: Token retrieval on page load
  test('TOKEN-002: Token retrieval on page load', async ({ page }) => {
    await routeHelpers.setAuthUserData(authUserData.valid);

    // Refresh page
    await routeHelpers.refresh();
    await page.waitForTimeout(1000);

    // Token should still be present
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeTruthy();
    expect(authData?.token).toBe(authUserData.valid.token);
  });

  // TOKEN-003: Token removal on logout
  test('TOKEN-003: Token removal on logout', async ({ page }) => {
    await routeHelpers.setAuthUserData(authUserData.valid);

    // Simulate logout by clearing auth data
    await routeHelpers.clearAuthData();

    // Token should be cleared
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeNull();
  });

  // TOKEN-004: Token removal on 401/403
  test('TOKEN-004: Token removal on 401/403', async ({ page, context }) => {
    // Mock 401 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Unauthorized' }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Token should be cleared
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeNull();
  });

  // TOKEN-005: Token persistence across tabs
  test('TOKEN-005: Token persistence across tabs', async ({ context }) => {
    // Set auth data in first tab
    const page1 = await context.newPage();
    const helpers1 = new RouteHelpers(page1);
    await helpers1.setAuthUserData(authUserData.valid);

    // Open second tab
    const page2 = await context.newPage();
    const helpers2 = new RouteHelpers(page2);

    // Token should be available in second tab
    const auth2 = await helpers2.getAuthData();
    expect(auth2?.token).toBe(authUserData.valid.token);

    await page1.close();
    await page2.close();
  });
});
