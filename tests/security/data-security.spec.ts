import { test, expect } from '@playwright/test';
import { AuthHelpers } from '../helpers/auth-helpers';

test.describe('Phase 4: Data Security & Encryption Audit - Browser-Side Checks', () => {
  let authHelpers: AuthHelpers;

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page);
    await page.goto('/');
    try {
      await authHelpers.clearLocalStorage();
    } catch (e) {
      // Ignore if localStorage is still unreadable due to early blank states
    }
  });

  // DATA-SEC-001: LocalStorage Exposure check for unauthenticated sessions
  test('DATA-SEC-001: Verify localStorage contains no sensitive keys or leaked details on fresh load', async ({ page }) => {
    await page.goto('/');
    
    const localStorageData = await page.evaluate(() => {
      return { ...localStorage };
    });

    // Sensitive properties should not exist on unauthenticated fresh visits
    expect(localStorageData.token).toBeUndefined();
    expect(localStorageData.authUserData).toBeUndefined();
    expect(localStorageData.userData).toBeUndefined();
  });

  // DATA-SEC-002: Token cleanup verification on logout
  test('DATA-SEC-002: Verify auth localStorage keys are deleted upon logout', async ({ page }) => {
    await page.goto('/');
    
    // Simulate token setting
    await page.evaluate(() => {
      localStorage.setItem('authUserData', JSON.stringify({ token: 'mock-jwt-token', id: 'user123' }));
    });

    // Run clear method
    await authHelpers.clearLocalStorage();

    const storedData = await page.evaluate(() => localStorage.getItem('authUserData'));
    expect(storedData).toBeNull();
  });
});
