import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser, invalidTestData, testScenarios } from '../fixtures/auth-data';

test.describe('Login Flow', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // LOGIN-001: Login with valid email
  test('LOGIN-001: Login with valid email', async ({ page }) => {
    // First register a user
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

    // Now login with the same email
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.email);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // LOGIN-002: Login with valid mobile
  test('LOGIN-002: Login with valid mobile', async ({ page }) => {
    // First register a user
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

    // Now login with the same mobile
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.mobile);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // LOGIN-003: Login with unregistered email
  test('LOGIN-003: Login with unregistered email', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(testScenarios.login.unregisteredEmail.identifier);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should show error with Sign Up button
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toContain('not registered');
    
    // Check if Sign Up button is present in toast
    const signUpButton = page.locator('button:has-text("Sign Up")');
    expect(await signUpButton.isVisible()).toBeTruthy();
  });

  // LOGIN-004: Login with unregistered mobile
  test('LOGIN-004: Login with unregistered mobile', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(testScenarios.login.unregisteredMobile.identifier);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should show error with Sign Up button
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toContain('not registered');
    
    // Check if Sign Up button is present in toast
    const signUpButton = page.locator('button:has-text("Sign Up")');
    expect(await signUpButton.isVisible()).toBeTruthy();
  });

  // LOGIN-005: Login with invalid email format
  test('LOGIN-005: Login with invalid email format', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(invalidTestData.invalidEmail);
    await authHelpers.submitLoginForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('valid');
  });

  // LOGIN-006: Login with invalid mobile format
  test('LOGIN-006: Login with invalid mobile format', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(invalidTestData.invalidMobileShort);
    await authHelpers.submitLoginForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('valid');
  });

  // LOGIN-007: Login with empty field
  test('LOGIN-007: Login with empty field', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm('');
    await authHelpers.submitLoginForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('enter');
  });

  // LOGIN-008: Login from register redirect (existing account)
  test('LOGIN-008: Login from register redirect (existing account)', async ({ page }) => {
    // First register a user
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

    // Go to register again
    await authHelpers.gotoRegister();
    
    // Try to register again - should redirect to login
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

    // Should redirect to login with "Account Found" message
    await authHelpers.waitForNavigation(/.*login/);
    expect(await authHelpers.getCurrentUrl()).toContain('/login');
    
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toContain('Account Found');
  });

  // LOGIN-009: Login with mobile (MSG91 enabled)
  test('LOGIN-009: Login with mobile (MSG91 enabled)', async ({ page }) => {
    // First register a user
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

    // Login with mobile
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.mobile);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // LOGIN-010: Login with email (MSG91 disabled)
  test('LOGIN-010: Login with email (MSG91 disabled)', async ({ page }) => {
    // First register a user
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

    // Login with email
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm(validTestUser.email);
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });
});
