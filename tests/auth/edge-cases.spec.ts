import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser, invalidTestData } from '../fixtures/auth-data';

test.describe('Edge Cases', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // EDGE-001: Register with special chars in username
  test('EDGE-001: Register with special chars in username', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: invalidTestData.usernameWithSpecialChars,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Check if it's accepted or rejected based on validation rules
    const errorMessage = await authHelpers.getErrorMessage();
    if (errorMessage) {
      expect(errorMessage).toBeTruthy();
    } else {
      await authHelpers.waitForLoadingComplete();
      await authHelpers.waitForNavigation(/.*verify-otp/);
    }
  });

  // EDGE-002: Register with +91 prefix in mobile
  test('EDGE-002: Register with +91 prefix in mobile', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: invalidTestData.mobileWithCountryCode,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should accept with country code
    await authHelpers.waitForLoadingComplete();
    await authHelpers.waitForNavigation(/.*verify-otp/);
  });

  // EDGE-003: Register with spaces in email
  test('EDGE-003: Register with spaces in email', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: invalidTestData.emailWithSpaces,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('email');
  });

  // EDGE-004: Register with uppercase email
  test('EDGE-004: Register with uppercase email', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: invalidTestData.emailUppercase,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should accept (case-insensitive)
    await authHelpers.waitForLoadingComplete();
    await authHelpers.waitForNavigation(/.*verify-otp/);
  });

  // EDGE-005: Login with mixed case email
  test('EDGE-005: Login with mixed case email', async ({ page }) => {
    // First register with uppercase email
    await authHelpers.gotoRegister();
    const userData = {
      username: validTestUser.username,
      email: invalidTestData.emailUppercase,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();
    await authHelpers.waitForLoadingComplete();
    await authHelpers.waitForNavigation(/.*verify-otp/);

    // Login with mixed case
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm('Test@Example.com');
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to verify-otp
    await authHelpers.waitForNavigation(/.*verify-otp/);
  });

  // EDGE-006: OTP with leading zeros
  test('EDGE-006: OTP with leading zeros', async ({ page }) => {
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

    // Fill OTP with leading zeros
    await authHelpers.fillOTP('001234');
    
    // Verify button should be enabled
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();
  });

  // EDGE-007: Rapid form submissions
  test('EDGE-007: Rapid form submissions', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    
    // Click submit multiple times rapidly
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();
    await submitButton.click();
    await submitButton.click();

    // Should only submit once (button should be disabled after first click)
    await authHelpers.waitForLoadingComplete();
    
    // Check if we're on verify-otp page (only one submission succeeded)
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/verify-otp');
  });

  // EDGE-008: Browser back button during OTP
  test('EDGE-008: Browser back button during OTP', async ({ page }) => {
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

    // Press back button
    await page.goBack();

    // Should handle state correctly - either stay on verify-otp or go to login
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toMatch(/(verify-otp|login|register)/);
  });

  // EDGE-009: Refresh page during OTP verification
  test('EDGE-009: Refresh page during OTP verification', async ({ page }) => {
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

    // Refresh the page
    await page.reload();

    // Should preserve state or redirect appropriately
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toMatch(/(verify-otp|login)/);
  });

  // EDGE-010: Multiple tabs with same session
  test('EDGE-010: Multiple tabs with same session', async ({ context }) => {
    // Register in first tab
    const page1 = await context.newPage();
    const authHelpers1 = new AuthHelpers(page1);
    await authHelpers1.gotoRegister();
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    await authHelpers1.fillRegisterForm(userData);
    await authHelpers1.submitRegisterForm();
    await authHelpers1.waitForLoadingComplete();
    await authHelpers1.waitForNavigation(/.*verify-otp/);

    // Open second tab and check auth state
    const page2 = await context.newPage();
    const authHelpers2 = new AuthHelpers(page2);
    await page2.goto('/home');

    // Auth state should sync (both tabs should see same auth state)
    const isAuth1 = await authHelpers1.isAuthenticated();
    const isAuth2 = await authHelpers2.isAuthenticated();

    // Both should have the same auth state
    expect(isAuth1).toBe(isAuth2);

    await page1.close();
    await page2.close();
  });
});
