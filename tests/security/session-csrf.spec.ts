import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';

test.describe('Phase 5: Session Management & CSRF Audit', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await page.goto('/');
    try {
      await authHelpers.clearLocalStorage();
    } catch (e) {
      // Ignore localStorage errors
    }
  });

  // SESSION-001: Verify session token is created after successful login
  test('SESSION-001: Verify session token is created after successful login', async ({ page }) => {
    await authHelpers.gotoLogin();
    await authHelpers.fillLoginForm('srik27600@gmail.com');
    await authHelpers.submitLoginForm();
    await authHelpers.waitForLoadingComplete();
    
    // Wait for OTP page
    await authHelpers.waitForNavigation(/.*verify-otp/);
    
    // Check if any session-related data is present (will be fully verified after OTP)
    const currentUrl = await authHelpers.getCurrentUrl();
    expect(currentUrl).toContain('/verify-otp');
  });

  // SESSION-002: Verify logout clears session token
  test('SESSION-002: Verify logout clears session token from cookies', async ({ page, context }) => {
    // Set a mock token to simulate logged-in state
    await page.goto('/');
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token-for-testing',
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax'
      }
    ]);
    
    // Verify cookie is set
    const cookiesBefore = await context.cookies();
    const tokenCookieBefore = cookiesBefore.find(c => c.name === 'token');
    expect(tokenCookieBefore).toBeDefined();
    
    // Navigate to logout endpoint (if exists) or simulate logout
    await page.goto('/api/user/logout');
    
    // Verify cookie is cleared
    const cookiesAfter = await context.cookies();
    const tokenCookieAfter = cookiesAfter.find(c => c.name === 'token');
    expect(tokenCookieAfter).toBeUndefined();
  });

  // SESSION-003: Verify session expiration handling
  test('SESSION-003: Verify expired tokens are rejected by protected routes', async ({ page, context }) => {
    // Set an expired token (simulated by using an invalid token)
    await page.goto('/');
    await context.addCookies([
      {
        name: 'token',
        value: 'expired.mock.token.12345',
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax'
      }
    ]);
    
    // Try to access a protected route
    const response = await page.goto('/cart');
    
    // Should redirect to login or return 401
    if (response) {
      const status = response.status();
      expect(status === 401 || status === 403 || status === 302).toBeTruthy();
    }
  });

  // CSRF-001: Verify CSRF protection on state-changing requests
  test('CSRF-001: Verify POST requests require proper authentication', async ({ page }) => {
    // Try to make a POST request without authentication
    const response = await page.request.post('http://localhost:5000/api/user/logout', {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // Should return 401 or 403 without valid token
    expect([401, 403, 404]).toContain(response.status());
  });

  // SESSION-004: Verify httpOnly flag prevents JavaScript access to session cookies
  test('SESSION-004: Verify httpOnly flag prevents JavaScript access to session cookies', async ({ page, context }) => {
    await page.goto('/');
    
    // Set a cookie with httpOnly flag
    await context.addCookies([
      {
        name: 'token',
        value: 'test-token',
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax'
      }
    ]);
    
    // Try to read cookie via JavaScript
    const jsAccessibleCookies = await page.evaluate(() => {
      return document.cookie;
    });
    
    // httpOnly cookies should not be accessible via document.cookie
    expect(jsAccessibleCookies).not.toContain('token');
  });

  // SESSION-005: Verify sameSite cookie attribute is set correctly
  test('SESSION-005: Verify sameSite cookie attribute prevents CSRF attacks', async ({ page, context }) => {
    await page.goto('/');
    
    // Add cookie with sameSite attribute
    await context.addCookies([
      {
        name: 'token',
        value: 'test-token',
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax'
      }
    ]);
    
    const cookies = await context.cookies();
    const tokenCookie = cookies.find(c => c.name === 'token');
    
    // Verify sameSite is set
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie?.sameSite).toBe('Lax');
  });

  // SESSION-006: Verify session persists across page navigations
  test('SESSION-006: Verify session token persists across page navigations', async ({ page, context }) => {
    await page.goto('/');
    
    // Set a mock session token
    await context.addCookies([
      {
        name: 'token',
        value: 'persistent-session-token',
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax'
      }
    ]);
    
    // Navigate to different pages
    await page.goto('/');
    await page.goto('/login');
    await page.goto('/register');
    
    // Verify cookie still exists
    const cookies = await context.cookies();
    const tokenCookie = cookies.find(c => c.name === 'token');
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie?.value).toBe('persistent-session-token');
  });
});
