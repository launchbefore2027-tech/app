import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';
import { validTestUser, invalidTestData, testScenarios } from '../fixtures/auth-data';

test.describe('Registration Flow', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await authHelpers.clearLocalStorage();
  });

  // REG-001: Register with valid email and mobile
  test('REG-001: Register with valid email and mobile', async ({ page }) => {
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

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // REG-002: Register with email only (MSG91 disabled)
  test('REG-002: Register with email only (MSG91 disabled)', async ({ page }) => {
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

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // REG-003: Register with mobile only (MSG91 enabled)
  test('REG-003: Register with mobile only (MSG91 enabled)', async ({ page }) => {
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

    // Should redirect to verify-otp page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    expect(await authHelpers.getCurrentUrl()).toContain('/verify-otp');
  });

  // REG-005: Register with invalid email format
  test('REG-005: Register with invalid email format', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = testScenarios.register.invalidEmail;
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('email');
  });

  // REG-006: Register with invalid mobile (less than 10 digits)
  test('REG-006: Register with invalid mobile (less than 10 digits)', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: invalidTestData.invalidMobileShort,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('mobile');
  });

  // REG-007: Register with invalid mobile (more than 10 digits)
  test('REG-007: Register with invalid mobile (more than 10 digits)', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: validTestUser.username,
      email: validTestUser.email,
      mobile: invalidTestData.invalidMobileLong,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('mobile');
  });

  // REG-008: Register without accepting terms
  test('REG-008: Register without accepting terms', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = testScenarios.register.noTerms;
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show error about terms
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('terms');
  });

  // REG-009: Register without age confirmation
  test('REG-009: Register without age confirmation', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = testScenarios.register.noAge;
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show error about age
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('age');
  });

  // REG-010: Register with username < 3 chars
  test('REG-010: Register with username < 3 chars', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: invalidTestData.shortUsername,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('Username');
  });

  // REG-011: Register with username > 30 chars
  test('REG-011: Register with username > 30 chars', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    const userData = {
      username: invalidTestData.longUsername,
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      termsAccepted: true,
      ageConfirmed: true,
    };
    
    await authHelpers.fillRegisterForm(userData);
    await authHelpers.submitRegisterForm();

    // Should show validation error
    const errorMessage = await authHelpers.getErrorMessage();
    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toContain('Username');
  });

  // REG-012: Register with existing email
  test('REG-012: Register with existing email', async ({ page }) => {
    await authHelpers.gotoRegister();
    
    // First, register a user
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

    // Go back to register and try with same email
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

    // Should redirect to login with "Account already exists" message
    await authHelpers.waitForNavigation(/.*login/);
    expect(await authHelpers.getCurrentUrl()).toContain('/login');
    
    const toastMessage = await authHelpers.getToastMessage();
    expect(toastMessage).toContain('already exists');
  });
});
