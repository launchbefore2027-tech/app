import { test, expect } from '@playwright/test';

test.describe('Phase 6: Database Performance & Indexing Audit', () => {
  // DBPERF-001: User dashboard load time
  test('DBPERF-001: User dashboard loads within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Dashboard should load within 2 seconds
    expect(loadTime).toBeLessThan(2000);
    console.log(`Dashboard load time: ${loadTime}ms`);
  });

  // DBPERF-002: Login endpoint response time
  test('DBPERF-002: Login API responds within acceptable time', async ({ page, request }) => {
    const startTime = Date.now();
    const response = await request.post('http://localhost:5000/api/user/login', {
      data: {
        mobileNumber: '7200374802'
      }
    });
    const responseTime = Date.now() - startTime;
    
    // Login should respond within 500ms
    expect(responseTime).toBeLessThan(500);
    console.log(`Login API response time: ${responseTime}ms`);
  });

  // DBPERF-003: Registration endpoint response time
  test('DBPERF-003: Registration API responds within acceptable time', async ({ page, request }) => {
    const uniqueEmail = `test${Date.now()}@example.com`;
    const startTime = Date.now();
    const response = await request.post('http://localhost:5000/api/user/register', {
      data: {
        email: uniqueEmail,
        mobileNumber: '9999999999',
        password: 'Test@123',
        age: 25,
        termsAccepted: true,
        privacyAccepted: true
      }
    });
    const responseTime = Date.now() - startTime;
    
    // Registration should respond within 500ms
    expect(responseTime).toBeLessThan(500);
    console.log(`Registration API response time: ${responseTime}ms`);
  });

  // DBPERF-004: OTP verification response time
  test('DBPERF-004: OTP verification API responds within acceptable time', async ({ page, request }) => {
    const startTime = Date.now();
    const response = await request.post('http://localhost:5000/api/user/verify-otp', {
      data: {
        mobileNumber: '7200374802',
        otp: '123456'
      }
    });
    const responseTime = Date.now() - startTime;
    
    // OTP verification should respond within 300ms
    expect(responseTime).toBeLessThan(300);
    console.log(`OTP verification API response time: ${responseTime}ms`);
  });

  // DBPERF-005: Page navigation performance
  test('DBPERF-005: Page navigation completes within acceptable time', async ({ page }) => {
    await page.goto('/');
    
    const startTime = Date.now();
    await page.click('text=Login');
    await page.waitForURL(/.*login/);
    const navTime = Date.now() - startTime;
    
    // Navigation should complete within 1 second
    expect(navTime).toBeLessThan(1000);
    console.log(`Navigation time: ${navTime}ms`);
  });

  // DBPERF-006: Data fetching performance
  test('DBPERF-006: Data fetching operations complete efficiently', async ({ page }) => {
    await page.goto('/');
    
    // Measure time for initial data load
    const startTime = Date.now();
    await page.waitForLoadState('networkidle');
    const dataLoadTime = Date.now() - startTime;
    
    // Data load should complete within 3 seconds
    expect(dataLoadTime).toBeLessThan(3000);
    console.log(`Data load time: ${dataLoadTime}ms`);
  });

  // DBPERF-007: Concurrent request handling
  test('DBPERF-007: Server handles concurrent requests efficiently', async ({ page, request }) => {
    const requests = [];
    const startTime = Date.now();
    
    // Make 5 concurrent requests
    for (let i = 0; i < 5; i++) {
      requests.push(
        request.get('http://localhost:5000/api/user/tournaments')
      );
    }
    
    await Promise.all(requests);
    const totalTime = Date.now() - startTime;
    
    // Concurrent requests should complete within 2 seconds
    expect(totalTime).toBeLessThan(2000);
    console.log(`Concurrent requests total time: ${totalTime}ms`);
  });
});
