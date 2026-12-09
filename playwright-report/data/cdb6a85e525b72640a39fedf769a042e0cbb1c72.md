# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: security\session-csrf.spec.ts >> Phase 5: Session Management & CSRF Audit >> SESSION-003: Verify expired tokens are rejected by protected routes
- Location: tests\security\session-csrf.spec.ts:62:3

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - generic [ref=e6]:
      - generic [ref=e7]:
        - heading "Login to your account" [level=1] [ref=e8]
        - paragraph [ref=e9]: Enter your email or mobile number to log in.
      - generic [ref=e10]:
        - generic [ref=e11]:
          - generic [ref=e12]: Email/Mobile Number
          - textbox "Email/Mobile Number" [ref=e13]:
            - /placeholder: Enter email or mobile number
        - button "Send OTP" [ref=e14] [cursor=pointer]
      - generic [ref=e15]:
        - text: Don't have an account?
        - link "Sign up" [ref=e16] [cursor=pointer]:
          - /url: /register
    - img "Image" [ref=e18]
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { AuthHelpers } from '../helpers/auth-helpers';
  3   | 
  4   | test.describe('Phase 5: Session Management & CSRF Audit', () => {
  5   |   let authHelpers: AuthHelpers;
  6   | 
  7   |   test.beforeEach(async ({ page }) => {
  8   |     authHelpers = new AuthHelpers(page);
  9   |     await page.goto('/');
  10  |     try {
  11  |       await authHelpers.clearLocalStorage();
  12  |     } catch (e) {
  13  |       // Ignore localStorage errors
  14  |     }
  15  |   });
  16  | 
  17  |   // SESSION-001: Verify session token is created after successful login
  18  |   test('SESSION-001: Verify session token is created after successful login', async ({ page }) => {
  19  |     await authHelpers.gotoLogin();
  20  |     await authHelpers.fillLoginForm('srik27600@gmail.com');
  21  |     await authHelpers.submitLoginForm();
  22  |     await authHelpers.waitForLoadingComplete();
  23  |     
  24  |     // Wait for OTP page
  25  |     await authHelpers.waitForNavigation(/.*verify-otp/);
  26  |     
  27  |     // Check if any session-related data is present (will be fully verified after OTP)
  28  |     const currentUrl = await authHelpers.getCurrentUrl();
  29  |     expect(currentUrl).toContain('/verify-otp');
  30  |   });
  31  | 
  32  |   // SESSION-002: Verify logout clears session token
  33  |   test('SESSION-002: Verify logout clears session token from cookies', async ({ page, context }) => {
  34  |     // Set a mock token to simulate logged-in state
  35  |     await page.goto('/');
  36  |     await context.addCookies([
  37  |       {
  38  |         name: 'token',
  39  |         value: 'mock-jwt-token-for-testing',
  40  |         domain: 'localhost',
  41  |         path: '/',
  42  |         httpOnly: true,
  43  |         sameSite: 'Lax'
  44  |       }
  45  |     ]);
  46  |     
  47  |     // Verify cookie is set
  48  |     const cookiesBefore = await context.cookies();
  49  |     const tokenCookieBefore = cookiesBefore.find(c => c.name === 'token');
  50  |     expect(tokenCookieBefore).toBeDefined();
  51  |     
  52  |     // Navigate to logout endpoint (if exists) or simulate logout
  53  |     await page.goto('/api/user/logout');
  54  |     
  55  |     // Verify cookie is cleared
  56  |     const cookiesAfter = await context.cookies();
  57  |     const tokenCookieAfter = cookiesAfter.find(c => c.name === 'token');
  58  |     expect(tokenCookieAfter).toBeUndefined();
  59  |   });
  60  | 
  61  |   // SESSION-003: Verify session expiration handling
  62  |   test('SESSION-003: Verify expired tokens are rejected by protected routes', async ({ page, context }) => {
  63  |     // Set an expired token (simulated by using an invalid token)
  64  |     await page.goto('/');
  65  |     await context.addCookies([
  66  |       {
  67  |         name: 'token',
  68  |         value: 'expired.mock.token.12345',
  69  |         domain: 'localhost',
  70  |         path: '/',
  71  |         httpOnly: true,
  72  |         sameSite: 'Lax'
  73  |       }
  74  |     ]);
  75  |     
  76  |     // Try to access a protected route
  77  |     const response = await page.goto('/cart');
  78  |     
  79  |     // Should redirect to login or return 401
  80  |     if (response) {
  81  |       const status = response.status();
> 82  |       expect(status === 401 || status === 403 || status === 302).toBeTruthy();
      |                                                                  ^ Error: expect(received).toBeTruthy()
  83  |     }
  84  |   });
  85  | 
  86  |   // CSRF-001: Verify CSRF protection on state-changing requests
  87  |   test('CSRF-001: Verify POST requests require proper authentication', async ({ page }) => {
  88  |     // Try to make a POST request without authentication
  89  |     const response = await page.request.post('http://localhost:5000/api/user/logout', {
  90  |       headers: {
  91  |         'Content-Type': 'application/json'
  92  |       }
  93  |     });
  94  |     
  95  |     // Should return 401 or 403 without valid token
  96  |     expect([401, 403, 404]).toContain(response.status());
  97  |   });
  98  | 
  99  |   // SESSION-004: Verify httpOnly flag prevents JavaScript access to session cookies
  100 |   test('SESSION-004: Verify httpOnly flag prevents JavaScript access to session cookies', async ({ page, context }) => {
  101 |     await page.goto('/');
  102 |     
  103 |     // Set a cookie with httpOnly flag
  104 |     await context.addCookies([
  105 |       {
  106 |         name: 'token',
  107 |         value: 'test-token',
  108 |         domain: 'localhost',
  109 |         path: '/',
  110 |         httpOnly: true,
  111 |         sameSite: 'Lax'
  112 |       }
  113 |     ]);
  114 |     
  115 |     // Try to read cookie via JavaScript
  116 |     const jsAccessibleCookies = await page.evaluate(() => {
  117 |       return document.cookie;
  118 |     });
  119 |     
  120 |     // httpOnly cookies should not be accessible via document.cookie
  121 |     expect(jsAccessibleCookies).not.toContain('token');
  122 |   });
  123 | 
  124 |   // SESSION-005: Verify sameSite cookie attribute is set correctly
  125 |   test('SESSION-005: Verify sameSite cookie attribute prevents CSRF attacks', async ({ page, context }) => {
  126 |     await page.goto('/');
  127 |     
  128 |     // Add cookie with sameSite attribute
  129 |     await context.addCookies([
  130 |       {
  131 |         name: 'token',
  132 |         value: 'test-token',
  133 |         domain: 'localhost',
  134 |         path: '/',
  135 |         httpOnly: true,
  136 |         sameSite: 'Lax'
  137 |       }
  138 |     ]);
  139 |     
  140 |     const cookies = await context.cookies();
  141 |     const tokenCookie = cookies.find(c => c.name === 'token');
  142 |     
  143 |     // Verify sameSite is set
  144 |     expect(tokenCookie).toBeDefined();
  145 |     expect(tokenCookie?.sameSite).toBe('Lax');
  146 |   });
  147 | 
  148 |   // SESSION-006: Verify session persists across page navigations
  149 |   test('SESSION-006: Verify session token persists across page navigations', async ({ page, context }) => {
  150 |     await page.goto('/');
  151 |     
  152 |     // Set a mock session token
  153 |     await context.addCookies([
  154 |       {
  155 |         name: 'token',
  156 |         value: 'persistent-session-token',
  157 |         domain: 'localhost',
  158 |         path: '/',
  159 |         httpOnly: true,
  160 |         sameSite: 'Lax'
  161 |       }
  162 |     ]);
  163 |     
  164 |     // Navigate to different pages
  165 |     await page.goto('/');
  166 |     await page.goto('/login');
  167 |     await page.goto('/register');
  168 |     
  169 |     // Verify cookie still exists
  170 |     const cookies = await context.cookies();
  171 |     const tokenCookie = cookies.find(c => c.name === 'token');
  172 |     expect(tokenCookie).toBeDefined();
  173 |     expect(tokenCookie?.value).toBe('persistent-session-token');
  174 |   });
  175 | });
  176 | 
```