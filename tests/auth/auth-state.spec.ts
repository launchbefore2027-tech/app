import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser } from '../fixtures/auth-data';

test.describe('Authentication State', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // AUTH-001: Token storage after OTP verify
  test('AUTH-001: Token storage after OTP verify', async ({ page, context }) => {
    // Mock successful OTP verification
    await context.route('**/api/user/verify-otp', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            userData: {
              id: 'test-id',
              token: 'test-token',
              email_id: validTestUser.email,
              mobile_number: validTestUser.mobile,
            }
          }
        }),
      });
    });

    // Register first
    await authHelpers.gotoRegister();
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();
    await authHelpers.waitForLoadingComplete();
    await authHelpers.waitForNavigation(/.*verify-otp/);

    // Verify OTP
    await authHelpers.fillOTP('123456');
    await authHelpers.submitOTP();

    // Wait for navigation
    await page.waitForTimeout(2000);

    // Check if token is saved in localStorage
    const authData = await authHelpers.getLocalStorageItem('authUserData');
    expect(authData).toBeTruthy();
    
    const parsedData = JSON.parse(authData || '{}');
    expect(parsedData.token).toBe('test-token');
  });

  // AUTH-002: Token retrieval on page load
  test('AUTH-002: Token retrieval on page load', async ({ page }) => {
    // Set token in localStorage
    const authData = {
      id: 'test-id',
      token: 'test-token',
      email_id: validTestUser.email,
      mobile_number: validTestUser.mobile,
    };
    await authHelpers.setLocalStorageItem('authUserData', JSON.stringify(authData));

    // Reload page
    await page.reload();

    // Token should still be present
    const retrievedData = await authHelpers.getLocalStorageItem('authUserData');
    expect(retrievedData).toBeTruthy();
    
    const parsedData = JSON.parse(retrievedData || '{}');
    expect(parsedData.token).toBe('test-token');
  });

  // AUTH-003: Token removal on logout
  test('AUTH-003: Token removal on logout', async ({ page }) => {
    // Set token in localStorage
    const authData = {
      id: 'test-id',
      token: 'test-token',
      email_id: validTestUser.email,
      mobile_number: validTestUser.mobile,
    };
    await authHelpers.setLocalStorageItem('authUserData', JSON.stringify(authData));

    // Navigate to home (simulating logged in state)
    await page.goto('/home');

    // Click logout button
    const logoutButton = page.locator('button:has-text("Logout"), text=Logout');
    if (await logoutButton.isVisible()) {
      await logoutButton.click();
    }

    // Token should be cleared
    await page.waitForTimeout(1000);
    const retrievedData = await authHelpers.getLocalStorageItem('authUserData');
    expect(retrievedData).toBeNull();
  });

  // AUTH-004: Token removal on 403 error
  test('AUTH-004: Token removal on 403 error', async ({ page, context }) => {
    // Set token in localStorage
    const authData = {
      id: 'test-id',
      token: 'test-token',
      email_id: validTestUser.email,
      mobile_number: validTestUser.mobile,
    };
    await authHelpers.setLocalStorageItem('authUserData', JSON.stringify(authData));

    // Mock 403 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Forbidden' }),
      });
    });

    // Try to access a protected route
    await page.goto('/home');

    // Wait for redirect
    await page.waitForTimeout(2000);

    // Token should be cleared
    const retrievedData = await authHelpers.getLocalStorageItem('authUserData');
    expect(retrievedData).toBeNull();

    // Should redirect to login
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/login');
  });

  // AUTH-005: Protected route without token
  test('AUTH-005: Protected route without token', async ({ page }) => {
    // Ensure no token
    await authHelpers.clearLocalStorage();

    // Try to access a protected route directly
    await page.goto('/home');

    // Should redirect to login
    await page.waitForTimeout(2000);
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/login');
  });

  // AUTH-006: Auth state persistence across pages
  test('AUTH-006: Auth state persistence across pages', async ({ page }) => {
    // Set token in localStorage
    const authData = {
      id: 'test-id',
      token: 'test-token',
      email_id: validTestUser.email,
      mobile_number: validTestUser.mobile,
    };
    await authHelpers.setLocalStorageItem('authUserData', JSON.stringify(authData));

    // Navigate to home
    await page.goto('/home');
    await page.waitForTimeout(1000);

    // Navigate to another page
    await page.goto('/tournaments');
    await page.waitForTimeout(1000);

    // Navigate to my-account
    await page.goto('/my-account');
    await page.waitForTimeout(1000);

    // Token should still be present
    const retrievedData = await authHelpers.getLocalStorageItem('authUserData');
    expect(retrievedData).toBeTruthy();
    
    const parsedData = JSON.parse(retrievedData || '{}');
    expect(parsedData.token).toBe('test-token');
  });
});
