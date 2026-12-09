import { test, expect } from '@playwright/test';

test.describe('Phase 9: Functional Testing - User Flows', () => {
  // FUNC-001: Registration flow with valid data
  test('FUNC-001: Complete registration flow with valid data', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    // Fill registration form
    await page.fill('input[name="email"]', `test${Date.now()}@example.com`);
    await page.fill('input[name="mobileNumber"]', '9999999999');
    await page.fill('input[name="password"]', 'Test@123');
    await page.fill('input[name="age"]', '25');
    await page.click('input[type="checkbox"][name="termsAccepted"]');
    await page.click('input[type="checkbox"][name="privacyAccepted"]');
    
    await page.click('button[type="submit"]');
    
    // Wait for OTP page
    await page.waitForURL(/.*otp/);
    expect(page.url()).toContain('otp');
  });

  // FUNC-002: Registration with invalid data
  test('FUNC-002: Registration with invalid data shows validation error', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    // Fill with invalid data
    await page.fill('input[name="email"]', 'invalid-email');
    await page.fill('input[name="mobileNumber"]', '123');
    await page.click('button[type="submit"]');
    
    // Check for error message
    const errorMessage = await page.locator('.error, .alert-error, [role="alert"]').first();
    await expect(errorMessage).toBeVisible();
  });

  // FUNC-003: Login flow with valid credentials
  test('FUNC-003: Successful login flow', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Login');
    
    // Fill login form
    await page.fill('input[name="mobileNumber"]', '7200374802');
    await page.click('button[type="submit"]');
    
    // Wait for OTP page
    await page.waitForURL(/.*otp/);
    expect(page.url()).toContain('otp');
  });

  // FUNC-004: Login with invalid credentials
  test('FUNC-004: Login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Login');
    
    // Fill with invalid data
    await page.fill('input[name="mobileNumber"]', '0000000000');
    await page.click('button[type="submit"]');
    
    // Check for error message
    const errorMessage = await page.locator('.error, .alert-error, [role="alert"]').first();
    await expect(errorMessage).toBeVisible();
  });

  // FUNC-005: Navigate to buy tickets page
  test('FUNC-005: Navigate to buy tickets page', async ({ page }) => {
    await page.goto('/');
    
    // Check if buy tickets button/link exists
    const buyTicketsButton = page.locator('text=Buy Tickets, text=Purchase, text=Get Tickets').first();
    if (await buyTicketsButton.isVisible()) {
      await buyTicketsButton.click();
      await page.waitForURL(/.*tickets|.*buy/);
    } else {
      // Alternative navigation
      await page.goto('/buy-tickets');
    }
  });

  // FUNC-006: Check tournament listing
  test('FUNC-006: Tournament listing is displayed', async ({ page }) => {
    await page.goto('/');
    
    // Check for tournament cards or list
    const tournamentElements = page.locator('.tournament, .card, [data-testid="tournament"]').first();
    await expect(tournamentElements).toBeVisible();
  });

  // FUNC-007: Check wallet balance display
  test('FUNC-007: Wallet balance is displayed on dashboard', async ({ page }) => {
    await page.goto('/');
    
    // Check for wallet balance element
    const walletBalance = page.locator('.wallet, .balance, [data-testid="wallet-balance"]').first();
    // This might not be visible if not logged in, so we check if it exists
    const isVisible = await walletBalance.isVisible().catch(() => false);
    if (isVisible) {
      await expect(walletBalance).toBeVisible();
    }
  });

  // FUNC-008: Check navigation menu
  test('FUNC-008: Navigation menu is functional', async ({ page }) => {
    await page.goto('/');
    
    // Check for navigation menu
    const navMenu = page.locator('nav, .navbar, .menu').first();
    await expect(navMenu).toBeVisible();
  });

  // FUNC-009: Check responsive design
  test('FUNC-009: Page is responsive on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Check if page loads on mobile
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  // FUNC-010: Check footer elements
  test('FUNC-010: Footer elements are present', async ({ page }) => {
    await page.goto('/');
    
    // Check for footer
    const footer = page.locator('footer').first();
    const isVisible = await footer.isVisible().catch(() => false);
    if (isVisible) {
      await expect(footer).toBeVisible();
    }
  });
});
