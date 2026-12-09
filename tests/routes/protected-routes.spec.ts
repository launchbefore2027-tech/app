import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData, testRoutes } from '../fixtures/route-data';

test.describe('Protected Routes', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // PROT-001: Access protected route without token
  test('PROT-001: Access protected route without token', async ({ page }) => {
    await routeHelpers.navigateTo('/home');
    
    // Should redirect to login
    await page.waitForTimeout(2000);
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // PROT-002: Access protected route with valid token
  test('PROT-002: Access protected route with valid token', async ({ page, context }) => {
    // Mock successful user data response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            id: 'test-user-id',
            email_id: 'test@example.com',
            mobile_number: '9876543210',
            verified: true,
            amount_wallet: 100,
          }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await routeHelpers.waitForLoadingComplete();

    // Should stay on home page
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });

  // PROT-003: Access protected route with expired token
  test('PROT-003: Access protected route with expired token', async ({ page, context }) => {
    // Mock 401 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Unauthorized' }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.expired);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
    
    // Token should be cleared
    const authData = await routeHelpers.getAuthData();
    expect(authData).toBeNull();
  });

  // PROT-004: Access protected route with invalid token
  test('PROT-004: Access protected route with invalid token', async ({ page }) => {
    await routeHelpers.setAuthToken('invalid-token-format');
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // PROT-005: Access protected route with network error
  test('PROT-005: Access protected route with network error', async ({ page, context }) => {
    // Mock network error
    await context.route('**/api/user/**', route => route.abort('failed'));

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should show error with retry button
    expect(await routeHelpers.isErrorVisible()).toBeTruthy();
    expect(await routeHelpers.isRetryVisible()).toBeTruthy();
  });

  // PROT-006: Retry after network error
  test('PROT-006: Retry after network error', async ({ page, context }) => {
    let attemptCount = 0;
    
    // Mock network error first, then success
    await context.route('**/api/user/**', route => {
      attemptCount++;
      if (attemptCount === 1) {
        route.abort('failed');
      } else {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: { id: 'test-user-id', email_id: 'test@example.com' }
          }),
        });
      }
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Click retry
    await routeHelpers.clickRetry();
    await page.waitForTimeout(2000);

    // Should load successfully
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });

  // PROT-007: Access protected route with 403 error
  test('PROT-007: Access protected route with 403 error', async ({ page, context }) => {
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

  // PROT-008: Refresh on protected route
  test('PROT-008: Refresh on protected route', async ({ page, context }) => {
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

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await routeHelpers.waitForLoadingComplete();

    // Refresh page
    await routeHelpers.refresh();
    await page.waitForTimeout(2000);

    // Should stay on home page
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });

  // PROT-009: Access multiple protected routes
  test('PROT-009: Access multiple protected routes', async ({ page, context }) => {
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

    await routeHelpers.setAuthUserData(authUserData.valid);
    
    // Navigate to multiple protected routes
    for (const route of testRoutes.protected) {
      await routeHelpers.navigateTo(route);
      await page.waitForTimeout(1000);
      const url = await routeHelpers.getCurrentUrl();
      expect(url).toContain(route);
    }
  });

  // PROT-010: Protected route loading state
  test('PROT-010: Protected route loading state', async ({ page, context }) => {
    // Mock slow response
    await context.route('**/api/user/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'test-user-id', email_id: 'test@example.com' }
        }),
      });
    });

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');

    // Should show loading spinner
    expect(await routeHelpers.isLoading()).toBeTruthy();
  });

  // PROT-011: Protected route error state
  test('PROT-011: Protected route error state', async ({ page, context }) => {
    // Mock network error
    await context.route('**/api/user/**', route => route.abort('failed'));

    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(3000);

    // Should show error message
    expect(await routeHelpers.isErrorVisible()).toBeTruthy();
    const errorMessage = await routeHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
  });

  // PROT-012: Post-login redirect to original
  test('PROT-012: Post-login redirect to original', async ({ page, context }) => {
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

    // Try to access protected route without auth
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();

    // Login (set token)
    await routeHelpers.setAuthUserData(authUserData.valid);
    await routeHelpers.navigateTo('/home');
    await routeHelpers.waitForLoadingComplete();

    // Should be on home page
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/home');
  });
});
