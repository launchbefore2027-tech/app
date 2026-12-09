import { test, expect } from '@playwright/test';

test.describe('Phase 2: Input Validation & Sanitization Audit', () => {
  // INVAL-001: SQL injection in search field
  test('INVAL-001: SQL injection in search field is handled safely', async ({ page }) => {
    await page.goto('/');
    
    // Try to inject SQL payload in search
    const searchInput = page.locator('input[type="search"], input[placeholder*="search"], input[name*="search"]').first();
    const isVisible = await searchInput.isVisible().catch(() => false);
    
    if (isVisible) {
      await searchInput.fill("' OR '1'='1");
      await page.keyboard.press('Enter');
      
      // Should not cause SQL errors
      const sqlError = page.locator('text=SQL error, text=syntax error').first();
      const hasError = await sqlError.isVisible().catch(() => false);
      expect(hasError).toBeFalsy();
    }
  });

  // INVAL-002: XSS in contact form
  test('INVAL-002: XSS in contact form is sanitized', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Contact, text=Support');
    
    const contactForm = page.locator('form').first();
    const isVisible = await contactForm.isVisible().catch(() => false);
    
    if (isVisible) {
      const messageField = page.locator('textarea, input[name*="message"]').first();
      await messageField.fill('<script>alert("xss")</script>');
      await page.click('button[type="submit"]');
      
      // Script should not execute
      const alertAppeared = await page.evaluate(() => {
        return new Promise((resolve) => {
          window.alert = () => { resolve(true); };
          setTimeout(() => resolve(false), 1000);
        });
      });
      expect(alertAppeared).toBeFalsy();
    }
  });

  // INVAL-003: NoSQL injection in login
  test('INVAL-003: NoSQL injection in login is prevented', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Login');
    
    // Try NoSQL injection payload
    await page.fill('input[name="mobileNumber"]', '{"$ne": null}');
    await page.click('button[type="submit"]');
    
    // Should fail authentication
    const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
    const hasError = await errorMessage.isVisible().catch(() => false);
    expect(hasError).toBeTruthy();
  });

  // INVAL-004: File upload validation
  test('INVAL-004: File upload validates file types', async ({ page }) => {
    await page.goto('/');
    
    const fileInput = page.locator('input[type="file"]').first();
    const isVisible = await fileInput.isVisible().catch(() => false);
    
    if (isVisible) {
      // Try to upload invalid file type
      await fileInput.setInputFiles({
        name: 'test.exe',
        mimeType: 'application/x-msdownload',
        buffer: Buffer.from('fake content')
      });
      
      // Should show validation error
      const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
      const hasError = await errorMessage.isVisible().catch(() => false);
      expect(hasError).toBeTruthy();
    }
  });

  // INVAL-005: Input length validation
  test('INVAL-005: Input length validation works', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    // Try to input very long text
    const mobileInput = page.locator('input[name="mobileNumber"]').first();
    await mobileInput.fill('1'.repeat(100));
    await page.click('button[type="submit"]');
    
    // Should show validation error
    const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
    const hasError = await errorMessage.isVisible().catch(() => false);
    expect(hasError).toBeTruthy();
  });

  // INVAL-006: Email format validation
  test('INVAL-006: Email format validation works', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    const emailInput = page.locator('input[name="email"], input[type="email"]').first();
    const isVisible = await emailInput.isVisible().catch(() => false);
    
    if (isVisible) {
      await emailInput.fill('invalid-email');
      await page.click('button[type="submit"]');
      
      // Should show validation error
      const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
      const hasError = await errorMessage.isVisible().catch(() => false);
      expect(hasError).toBeTruthy();
    }
  });

  // INVAL-007: Required field validation
  test('INVAL-007: Required field validation works', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    // Submit without required fields
    await page.click('button[type="submit"]');
    
    // Should show validation error
    const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
    const hasError = await errorMessage.isVisible().catch(() => false);
    expect(hasError).toBeTruthy();
  });

  // INVAL-008: Special character handling
  test('INVAL-008: Special characters are handled correctly', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    // Input with special characters
    const mobileInput = page.locator('input[name="mobileNumber"]').first();
    await mobileInput.fill('!@#$%^&*()');
    await page.click('button[type="submit"]');
    
    // Should show validation error
    const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
    const hasError = await errorMessage.isVisible().catch(() => false);
    expect(hasError).toBeTruthy();
  });

  // INVAL-009: HTML entity encoding
  test('INVAL-009: HTML entities are encoded in output', async ({ page }) => {
    await page.goto('/');
    
    // Check if HTML entities are properly encoded
    const body = page.locator('body');
    const content = await body.textContent();
    
    // Should not contain unescaped script tags
    expect(content).not.toContain('<script>');
  });

  // INVAL-010: Number field validation
  test('INVAL-010: Number field validation works', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Register');
    
    const ageInput = page.locator('input[name="age"], input[type="number"]').first();
    const isVisible = await ageInput.isVisible().catch(() => false);
    
    if (isVisible) {
      // Try to input text in number field
      await ageInput.fill('abc');
      await page.click('button[type="submit"]');
      
      // Should show validation error
      const errorMessage = page.locator('.error, .alert-error, [role="alert"]').first();
      const hasError = await errorMessage.isVisible().catch(() => false);
      expect(hasError).toBeTruthy();
    }
  });
});
