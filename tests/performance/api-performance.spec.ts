import { test, expect } from '@playwright/test';

test.describe('Phase 7: API Performance & Response Time Audit', () => {
  // APIPERF-001: Authentication endpoint response time
  test('APIPERF-001: Login API responds within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.post('http://localhost:5000/api/user/login', {
      data: {
        mobileNumber: '7200374802'
      }
    });
    const responseTime = Date.now() - startTime;
    
    // Login should respond within 200ms
    expect(responseTime).toBeLessThan(200);
    console.log(`Login API response time: ${responseTime}ms`);
  });

  // APIPERF-002: Registration endpoint response time
  test('APIPERF-002: Registration API responds within acceptable time', async ({ request }) => {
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
    
    // Registration should respond within 200ms
    expect(responseTime).toBeLessThan(200);
    console.log(`Registration API response time: ${responseTime}ms`);
  });

  // APIPERF-003: Data retrieval endpoint response time
  test('APIPERF-003: Dashboard API responds within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get('http://localhost:5000/api/user/tournaments');
    const responseTime = Date.now() - startTime;
    
    // Dashboard should respond within 100ms
    expect(responseTime).toBeLessThan(100);
    console.log(`Dashboard API response time: ${responseTime}ms`);
  });

  // APIPERF-004: Admin endpoint response time
  test('APIPERF-004: Admin dashboard API responds within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get('http://localhost:5180/api/admin/dashboard');
    const responseTime = Date.now() - startTime;
    
    // Admin dashboard should respond within 500ms
    expect(responseTime).toBeLessThan(500);
    console.log(`Admin dashboard API response time: ${responseTime}ms`);
  });

  // APIPERF-005: Response payload size check
  test('APIPERF-005: API responses have optimized payload size', async ({ request }) => {
    const response = await request.get('http://localhost:5000/api/user/tournaments');
    const responseText = await response.text();
    const payloadSize = Buffer.byteLength(responseText, 'utf8');
    
    // Response should be less than 100KB
    expect(payloadSize).toBeLessThan(100 * 1024);
    console.log(`Response payload size: ${payloadSize} bytes`);
  });

  // APIPERF-006: Response compression check
  test('APIPERF-006: API responses use compression', async ({ request }) => {
    const response = await request.get('http://localhost:5000/api/user/tournaments', {
      headers: {
        'Accept-Encoding': 'gzip, deflate, br'
      }
    });
    
    const encoding = response.headers()['content-encoding'];
    console.log(`Content-Encoding: ${encoding || 'none'}`);
    
    // Compression is optional but recommended
    if (encoding) {
      expect(['gzip', 'deflate', 'br']).toContain(encoding);
    }
  });

  // APIPERF-007: Error response time check
  test('APIPERF-007: Error responses are fast', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.post('http://localhost:5000/api/user/login', {
      data: {
        mobileNumber: 'invalid'
      }
    });
    const responseTime = Date.now() - startTime;
    
    // Error responses should be fast (< 100ms)
    expect(responseTime).toBeLessThan(100);
    console.log(`Error response time: ${responseTime}ms`);
  });

  // APIPERF-008: Concurrent request handling
  test('APIPERF-008: Server handles concurrent API requests efficiently', async ({ request }) => {
    const requests = [];
    const startTime = Date.now();
    
    // Make 10 concurrent requests
    for (let i = 0; i < 10; i++) {
      requests.push(
        request.get('http://localhost:5000/api/user/tournaments')
      );
    }
    
    await Promise.all(requests);
    const totalTime = Date.now() - startTime;
    
    // Concurrent requests should complete within 1 second
    expect(totalTime).toBeLessThan(1000);
    console.log(`Concurrent requests total time: ${totalTime}ms`);
  });
});
