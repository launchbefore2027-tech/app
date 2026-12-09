import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser } from '../fixtures/auth-data';

test.describe('Resend OTP', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // Helper to register and navigate to OTP page
  async function registerAndNavigateToOTP() {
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
  }

  // RESEND-001: Resend OTP before timer expires
  test('RESEND-001: Resend OTP before timer expires', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Check if resend button is disabled initially
    const isDisabled = await authHelpers.isButtonDisabled('Resend Code');
    expect(isDisabled).toBeTruthy();

    // Check if timer is visible
    const timerElement = page.locator('text=/Resend available in/');
    expect(await timerElement.isVisible()).toBeTruthy();
  });

  // RESEND-002: Resend OTP after timer expires
  test('RESEND-002: Resend OTP after timer expires', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Wait for timer to expire (30 seconds)
    await page.waitForTimeout(31000);

    // Check if resend button is now enabled
    const isDisabled = await authHelpers.isButtonDisabled('Resend Code');
    expect(isDisabled).toBeFalsy();

    // Click resend
    await authHelpers.clickResendOTP();

    // Timer should reset to 30 seconds
    const timerElement = page.locator('text=/Resend available in/');
    expect(await timerElement.isVisible()).toBeTruthy();
  });

  // RESEND-003: Resend OTP multiple times
  test('RESEND-003: Resend OTP multiple times', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Wait for timer to expire
    await page.waitForTimeout(31000);

    // Resend first time
    await authHelpers.clickResendOTP();
    await page.waitForTimeout(31000);

    // Resend second time
    await authHelpers.clickResendOTP();

    // Check if button is disabled again
    const isDisabled = await authHelpers.isButtonDisabled('Resend Code');
    expect(isDisabled).toBeTruthy();
  });

  // RESEND-004: Resend OTP with email identifier
  test('RESEND-004: Resend OTP with email identifier', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Wait for timer to expire
    await page.waitForTimeout(31000);

    // Check displayed identifier is email
    const displayedText = await page.locator('.font-medium').textContent();
    expect(displayedText).toContain(validTestUser.email);

    // Click resend
    await authHelpers.clickResendOTP();

    // Timer should reset
    const timerElement = page.locator('text=/Resend available in/');
    expect(await timerElement.isVisible()).toBeTruthy();
  });

  // RESEND-005: Resend OTP with mobile identifier
  test('RESEND-005: Resend OTP with mobile identifier', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Wait for timer to expire
    await page.waitForTimeout(31000);

    // Check displayed identifier is mobile
    const displayedText = await page.locator('.font-medium').textContent();
    expect(displayedText).toContain(validTestUser.mobile);

    // Click resend
    await authHelpers.clickResendOTP();

    // Timer should reset
    const timerElement = page.locator('text=/Resend available in/');
    expect(await timerElement.isVisible()).toBeTruthy();
  });
});
