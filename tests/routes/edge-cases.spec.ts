import { test, expect } from '@playwright/test';
import { RouteHelpers } from '../helpers/route-helpers';
import { authUserData, testTokens } from '../fixtures/route-data';

test.describe('Edge Cases', () => {
  let routeHelpers: RouteHelpers;

  test.beforeEach(async ({ page }) => {
    routeHelpers = new RouteHelpers(page);
    await routeHelpers.clearAuthData();
  });

  // EDGE-001: Token format validation
  test('EDGE-001: Token format validation', async ({ page }) => {
    // Set malformed token
    await routeHelpers.setAuthToken('not-a-string');
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // EDGE-002: Empty localStorage
  test('EDGE-002: Empty localStorage', async ({ page }) => {
    // Ensure localStorage is empty
    await routeHelpers.clearAuthData();
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // EDGE-003: Corrupted localStorage data
  test('EDGE-003: Corrupted localStorage data', async ({ page }) => {
    // Set corrupted data
    try {
      await page.evaluate(() => {
        localStorage.setItem('authUserData', 'invalid-json');
      });
    } catch (error) {
      console.log('Could not set corrupted data:', error);
    }

    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);

    // Should redirect to login
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();
  });

  // EDGE-004: Rapid navigation between routes
  test('EDGE-004: Rapid navigation between routes', async ({ page, context }) => {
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

    // Rapid navigation
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(500);
    await routeHelpers.navigateTo('/tournaments');
    await page.waitForTimeout(500);
    await routeHelpers.navigateTo('/my-account');
    await page.waitForTimeout(500);

    // Should handle gracefully
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toContain('/my-account');
  });

  // EDGE-005: Browser back button after redirect
  test('EDGE-005: Browser back button after redirect', async ({ page }) => {
    await routeHelpers.navigateTo('/home');
    await page.waitForTimeout(2000);
    expect(await routeHelpers.isRedirectedToLogin()).toBeTruthy();

    // Press back
    await routeHelpers.goBack();
    await page.waitForTimeout(1000);

    // Should handle state correctly
    const url = await routeHelpers.getCurrentUrl();
    expect(url).toMatch(/(home|login)/);
  });

  // EDGE-006: Multiple tabs with same session
  test('EDGE-006: Multiple tabs with same session', async ({ context }) => {
    // Set auth data in first tab
    const page1 = await context.newPage();
    const helpers1 = new RouteHelpers(page1);
    await helpers1.setAuthUserData(authUserData.valid);
    await page1.goto('/home');
    await page1.waitForTimeout(2000);

    // Open second tab
    const page2 = await context.newPage();
    const helpers2 = new RouteHelpers(page2);
    await page2.goto('/home');
    await page2.waitForTimeout(2000);

    // Both should have same auth state
    const auth1 = await helpers1.getAuthData();
    const auth2 = await helpers2.getAuthData();

    expect(auth1?.token).toBe(auth2?.token);

    await page1.close();
    await page2.close();
  });
});
