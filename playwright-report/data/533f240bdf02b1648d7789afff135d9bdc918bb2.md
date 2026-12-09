# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: security\session-csrf.spec.ts >> Phase 5: Session Management & CSRF Audit >> CSRF-001: Verify POST requests require proper authentication
- Location: tests\security\session-csrf.spec.ts:87:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: 200
Received array: [401, 403, 404]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - img "App Logo" [ref=e7] [cursor=pointer]
        - generic [ref=e8]:
          - button "Login" [ref=e9] [cursor=pointer]
          - button "Get Started" [ref=e10] [cursor=pointer]
    - generic [ref=e11]:
      - generic [ref=e12]:
        - generic [ref=e13]:
          - img "Invest in Pure Gold" [ref=e14]
          - generic [ref=e21]:
            - generic [ref=e22]: 24K Premium Gold Coins & Bars
            - heading "Invest in Pure Gold" [level=1] [ref=e23]
            - paragraph [ref=e24]: Start your golden journey with certified 999.9 purity gold
            - button "Shop Now" [ref=e26] [cursor=pointer]:
              - text: Shop Now
              - img
        - generic:
          - img "Silver Excellence"
          - generic:
            - generic:
              - generic: 999 Fine Silver Collection
              - heading "Silver Excellence" [level=1]
              - paragraph: Premium silver coins at competitive market rates
              - generic:
                - button "Shop Now":
                  - text: Shop Now
                  - img
        - generic:
          - img "Secure Your Future"
          - generic:
            - generic:
              - generic: Trusted Investment Partner
              - heading "Secure Your Future" [level=1]
              - paragraph: Safe, insured delivery with buyback guarantee
              - generic:
                - button "Shop Now":
                  - text: Shop Now
                  - img
        - generic:
          - img "Best Market Prices"
          - generic:
            - generic:
              - generic: Live Gold & Silver Rates
              - heading "Best Market Prices" [level=1]
              - paragraph: Get the most competitive prices updated in real-time
              - generic:
                - button "Shop Now":
                  - text: Shop Now
                  - img
        - generic:
          - img "Premium Collection"
          - generic:
            - generic:
              - generic: Exclusive Gold Jewelry
              - heading "Premium Collection" [level=1]
              - paragraph: Discover our exquisite collection of gold ornaments
              - generic:
                - button "Shop Now":
                  - text: Shop Now
                  - img
        - generic [ref=e27]:
          - button "Go to slide 1" [ref=e28] [cursor=pointer]
          - button "Go to slide 2" [ref=e29] [cursor=pointer]
          - button "Go to slide 3" [ref=e30] [cursor=pointer]
          - button "Go to slide 4" [ref=e31] [cursor=pointer]
          - button "Go to slide 5" [ref=e32] [cursor=pointer]
      - generic [ref=e35]:
        - generic [ref=e36]:
          - generic [ref=e38]: "Live Gold:"
          - generic [ref=e39]: ₹15,000/g
        - generic [ref=e40]:
          - generic [ref=e42]: "Live Silver:"
          - generic [ref=e43]: ₹300/g
    - generic [ref=e44]:
      - generic [ref=e46]:
        - heading "Our Premium Collection" [level=2] [ref=e47]
        - paragraph [ref=e48]: Explore our range of certified gold and silver products
      - generic [ref=e50]:
        - generic [ref=e52] [cursor=pointer]:
          - img "Gold Coin" [ref=e54]
          - generic [ref=e55]:
            - heading "Gold Coin - 1g" [level=3] [ref=e56]
            - paragraph [ref=e57]: ₹15,000
        - generic [ref=e59] [cursor=pointer]:
          - img "Gold Coin" [ref=e61]
          - generic [ref=e62]:
            - heading "Gold Coin - 2g" [level=3] [ref=e63]
            - paragraph [ref=e64]: ₹30,000
        - generic [ref=e66] [cursor=pointer]:
          - img "Gold Bar" [ref=e68]
          - generic [ref=e69]:
            - heading "Gold Bar - 4g" [level=3] [ref=e70]
            - paragraph [ref=e71]: ₹60,000
        - generic [ref=e73] [cursor=pointer]:
          - img "Gold Bar" [ref=e75]
          - generic [ref=e76]:
            - heading "Gold Bar - 8g" [level=3] [ref=e77]
            - paragraph [ref=e78]: ₹120,000
        - generic [ref=e80] [cursor=pointer]:
          - img "Gold Bar" [ref=e82]
          - generic [ref=e83]:
            - heading "Gold Bar - 10g" [level=3] [ref=e84]
            - paragraph [ref=e85]: ₹150,000
        - generic [ref=e87] [cursor=pointer]:
          - img "Silver Coin" [ref=e89]
          - generic [ref=e90]:
            - heading "Silver Coin - 1g" [level=3] [ref=e91]
            - paragraph [ref=e92]: ₹300
        - generic [ref=e94] [cursor=pointer]:
          - img "Silver Coin" [ref=e96]
          - generic [ref=e97]:
            - heading "Silver Coin - 2g" [level=3] [ref=e98]
            - paragraph [ref=e99]: ₹600
        - generic [ref=e101] [cursor=pointer]:
          - img "Silver Bar" [ref=e103]
          - generic [ref=e104]:
            - heading "Silver Bar - 4g" [level=3] [ref=e105]
            - paragraph [ref=e106]: ₹1,200
        - generic [ref=e108] [cursor=pointer]:
          - img "Silver Bar" [ref=e110]
          - generic [ref=e111]:
            - heading "Silver Bar - 8g" [level=3] [ref=e112]
            - paragraph [ref=e113]: ₹2,400
        - generic [ref=e115] [cursor=pointer]:
          - img "Silver Bar" [ref=e117]
          - generic [ref=e118]:
            - heading "Silver Bar - 10g" [level=3] [ref=e119]
            - paragraph [ref=e120]: ₹3,000
    - generic [ref=e122]:
      - generic [ref=e123]:
        - heading "Why Choose Us" [level=2] [ref=e124]
        - paragraph [ref=e125]: Trusted by thousands of customers across India
      - generic [ref=e126]:
        - generic [ref=e127]:
          - img [ref=e129]
          - heading "Certified Purity" [level=3] [ref=e131]
          - paragraph [ref=e132]: 999+ purity guaranteed with BIS hallmark
        - generic [ref=e133]:
          - img [ref=e135]
          - heading "Secure Delivery" [level=3] [ref=e140]
          - paragraph [ref=e141]: Fully insured doorstep delivery
        - generic [ref=e142]:
          - img [ref=e144]
          - heading "Best Prices" [level=3] [ref=e147]
          - paragraph [ref=e148]: Competitive live market rates
        - generic [ref=e149]:
          - img [ref=e151]
          - heading "24/7 Support" [level=3] [ref=e154]
          - paragraph [ref=e155]: Round the clock customer service
    - generic [ref=e157]:
      - heading "Start Your Gold Journey Today" [level=2] [ref=e158]
      - paragraph [ref=e159]: Join thousands of satisfied customers and invest in your future with certified gold and silver.
      - generic [ref=e160]:
        - button "Create Free Account" [ref=e161] [cursor=pointer]:
          - text: Create Free Account
          - img
        - button "Login to Account" [ref=e162] [cursor=pointer]:
          - text: Login to Account
          - img
    - contentinfo [ref=e163]:
      - generic [ref=e165]:
        - generic [ref=e166]:
          - img [ref=e167]
          - generic [ref=e169]: Tanishra
        - generic [ref=e170]:
          - button "Terms & Conditions" [ref=e171] [cursor=pointer]
          - button "Privacy Policy" [ref=e172] [cursor=pointer]
        - paragraph [ref=e173]: © 2026 Tanishra. All rights reserved.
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
  82  |       expect(status === 401 || status === 403 || status === 302).toBeTruthy();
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
> 96  |     expect([401, 403, 404]).toContain(response.status());
      |                             ^ Error: expect(received).toContain(expected) // indexOf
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