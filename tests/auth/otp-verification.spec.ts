import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser, otpTestData } from '../fixtures/auth-data';

test.describe('OTP Verification', () => {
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

  // OTP-001: Verify with correct OTP (Register flow)
  test('OTP-001: Verify with correct OTP (Register flow)', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Mock OTP verification - in real scenario, we'd intercept the API call
    // For now, we'll test the UI flow
    await authHelpers.fillOTP(otpTestData.validOTP);
    
    // Check if verify button is enabled
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();

    // Note: Actual OTP verification requires backend integration
    // This test validates the UI flow
  });

  // OTP-002: Verify with correct OTP (Login flow)
  test('OTP-002: Verify with correct OTP (Login flow)', async ({ page }) => {
    // First register
    await registerAndNavigateToOTP();
    
    // Go to login
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.email);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();
    await authHelpers.waitForNavigation(/.*verify-otp/);

    // Fill OTP
    await authHelpers.fillOTP(otpTestData.validOTP);
    
    // Check if verify button is enabled
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();
  });

  // OTP-003: Verify with incorrect OTP
  test('OTP-003: Verify with incorrect OTP', async ({ page }) => {
    await registerAndNavigateToOTP();

    await authHelpers.fillOTP(otpTestData.invalidOTP);
    await authHelpers.submitOTP();

    // Should show error message
    // Note: This depends on backend response
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/verify-otp');
  });

  // OTP-004: Verify with expired OTP
  test('OTP-004: Verify with expired OTP', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Wait for OTP to expire (simulated)
    await page.waitForTimeout(300000); // 5 minutes

    await authHelpers.fillOTP(otpTestData.validOTP);
    await authHelpers.submitOTP();

    // Should show error about expired OTP
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/verify-otp');
  });

  // OTP-005: Verify with incomplete OTP (less than 6 digits)
  test('OTP-005: Verify with incomplete OTP (less than 6 digits)', async ({ page }) => {
    await registerAndNavigateToOTP();

    await authHelpers.fillOTP(otpTestData.incompleteOTP);
    
    // Verify button should be disabled
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeTruthy();
  });

  // OTP-006: Verify OTP from auto-send (SensitiveRoute)
  test('OTP-006: Verify OTP from auto-send (SensitiveRoute)', async ({ page }) => {
    // Navigate to verify-otp page
    await authHelpers.gotoVerifyOtp();

    // OTP should be sent when identifier is present
    // Note: This test validates the UI flow for auto-send scenario
    await page.waitForTimeout(2000);

    // Fill OTP
    await authHelpers.fillOTP(otpTestData.validOTP);
    
    // Check if verify button is enabled
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();
  });

  // OTP-007: Verify OTP with email identifier
  test('OTP-007: Verify OTP with email identifier', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Check if email is displayed
    const displayedText = await page.locator('.font-medium').textContent();
    expect(displayedText).toContain(validTestUser.email);

    await authHelpers.fillOTP(otpTestData.validOTP);
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();
  });

  // OTP-008: Verify OTP with mobile identifier
  test('OTP-008: Verify OTP with mobile identifier', async ({ page }) => {
    await registerAndNavigateToOTP();

    // Check if mobile is displayed
    const displayedText = await page.locator('.font-medium').textContent();
    expect(displayedText).toContain(validTestUser.mobile);

    await authHelpers.fillOTP(otpTestData.validOTP);
    const isDisabled = await authHelpers.isButtonDisabled('Verify OTP');
    expect(isDisabled).toBeFalsy();
  });
});
