import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData } from '../fixtures/route-data';

test.describe('Error Handling', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // ERR-001: 401 error on protected route
  test('ERR-001: 401 error on protected route', async ({ page, context }) => {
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

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
    
    // Token should be cleared
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeNull();
  });

  // ERR-002: 403 error on protected route
  test('ERR-002: 403 error on protected route', async ({ page, context }) => {
    // Mock 403 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Forbidden' }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
    
    // Token should be cleared
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeNull();
  });

  // ERR-003: 500 error on protected route
  test('ERR-003: 500 error on protected route', async ({ page, context }) => {
    // Mock 500 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should show error with retry button
    expect(await routeHelpers.isErrorVisible()).toBeTruthy();
    expect(await routeHelpers.isRetryVisible()).toBeTruthy();
  });

  // ERR-004: Network error on protected route
  test('ERR-004: Network error on protected route', async ({ page, context }) => {
    // Mock network error
    await context.route('**/api/user/**', route => route.abort('failed'));

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should show error with retry button
    expect(await routeHelpers.isErrorVisible()).toBeTruthy();
    expect(await routeHelpers.isRetryVisible()).toBeTruthy();
  });

  // ERR-005: Max retry attempts exceeded
  test('ERR-005: Max retry attempts exceeded', async ({ page, context }) => {
    // Mock persistent network error
    await context.route('**/api/user/**', route => route.abort('failed'));

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Click retry 3 times
    for (let i = 0; i < 3; i++) {
      await routeHelpers.clickRetry();
      await page.waitForTimeout(2000);
    }

    // Should show max retries error
    const errorMessage = await routeHelpers.getErrorMessage();
    expect(errorMessage).toContain('Maximum retry');
  });

  // ERR-006: Invalid user data from API
  test('ERR-006: Invalid user data from API', async ({ page, context }) => {
    // Mock invalid response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, data: null }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should show error
    expect(await routeHelpers.isErrorVisible()).toBeTruthy();
  });
});
