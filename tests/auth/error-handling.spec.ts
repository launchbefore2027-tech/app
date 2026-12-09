import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser } from '../fixtures/auth-data';

test.describe('Error Handling', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // ERR-001: Network error during registration
  test('ERR-001: Network error during registration', async ({ page, context }) => {
    // Mock network failure
    await context.route('**/api/user/register', route => route.abort('failed'));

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

    // Should show error toast
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toBeTruthy();
  });

  // ERR-002: Network error during login
  test('ERR-002: Network error during login', async ({ page, context }) => {
    // Mock network failure
    await context.route('**/api/user/login', route => route.abort('failed'));

    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.email);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should show error toast
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toBeTruthy();
  });

  // ERR-003: Network error during OTP verification
  test('ERR-003: Network error during OTP verification', async ({ page, context }) => {
    // Mock network failure for OTP verification
    await context.route('**/api/user/verify-otp', route => route.abort('failed'));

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

    // Try to verify OTP
    await authHelpers.fillOTP('123456');
    await authHelpers.submitOTP();

    // Should stay on verify-otp page
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/verify-otp');
  });

  // ERR-004: 401 Unauthorized on protected route
  test('ERR-004: 401 Unauthorized on protected route', async ({ page, context }) => {
    // Mock 401 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Unauthorized' }),
      });
    });

    // Try to access a protected route
    await page.goto('/home');

    // Should redirect to login
    await page.waitForTimeout(2000);
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/login');

    // localStorage should be cleared
    const authData = await authHelpers.getLocalStorageItem('authUserData');
    expect(authData).toBeNull();
  });

  // ERR-005: 403 Forbidden on API call
  test('ERR-005: 403 Forbidden on API call', async ({ page, context }) => {
    // Mock 403 response
    await context.route('**/api/user/**', route => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Forbidden' }),
      });
    });

    // Set a fake token
    await authHelpers.setLocalStorageItem('authUserData', JSON.stringify({ token: 'fake-token' }));

    // Try to access a protected route
    await page.goto('/home');

    // Should redirect to login
    await page.waitForTimeout(2000);
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/login');

    // localStorage should be cleared
    const authData = await authHelpers.getLocalStorageItem('authUserData');
    expect(authData).toBeNull();
  });

  // ERR-006: 500 Internal Server Error
  test('ERR-006: 500 Internal Server Error', async ({ page, context }) => {
    // Mock 500 response
    await context.route('**/api/user/register', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      });
    });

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

    // Should show error toast
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toBeTruthy();
  });

  // ERR-007: Duplicate registration (409)
  test('ERR-007: Duplicate registration (409)', async ({ page, context }) => {
    // First, register successfully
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

    // Mock 409 response for duplicate
    await context.route('**/api/user/register', route => {
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ 
          code: 'USER_EXISTS',
          message: 'User already exists.',
          existingEmail: validTestUser.email
        }),
      });
    });

    // Try to register again
    await authHelpers.gotoRegister();
    const duplicateData = {
      username: 'differentuser',
      email: validTestUser.email,
      mobile: '9999999999',
      termsAccepted: true,
      ageConfirmed: true,
    };
    await authHelpers.fillRegisterForm(duplicateData);
    await authHelpers.submitRegisterForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to login
    await authHelpers.waitForNavigation(/.*login/);
    expect(await authHelpers.getCurrentUrl()).toContain('/login');
  });

  // ERR-014: Corrupted localStorage data
  test('ERR-014: Corrupted localStorage data', async ({ page }) => {
    // Set corrupted data
    await authHelpers.setLocalStorageItem('authUserData', 'invalid-json');

    // Try to access a protected route
    await page.goto('/home');

    // Should clear corrupted data and redirect to login
    await page.waitForTimeout(2000);
    const authData = await authHelpers.getLocalStorageItem('authUserData');
    expect(authData).toBeNull();
  });
});
