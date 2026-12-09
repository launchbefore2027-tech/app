# Authentication Testing Guide

## Quick Start

### Run All Tests
```bash
npx playwright test
```

### Run Specific Test Suite
```bash
# Registration tests
npx playwright test tests/auth/registration.spec.ts

# Login tests
npx playwright test tests/auth/login.spec.ts

# OTP verification tests
npx playwright test tests/auth/otp-verification.spec.ts

# Resend OTP tests
npx playwright test tests/auth/resend-otp.spec.ts

# Error handling tests
npx playwright test tests/auth/error-handling.spec.ts

# Edge cases tests
npx playwright test tests/auth/edge-cases.spec.ts

# Auth state tests
npx playwright test tests/auth/auth-state.spec.ts
```

### Run Phase 1 Critical Path Tests (High Priority)
```bash
npx playwright test --grep "REG-001|REG-012|LOGIN-001|LOGIN-003|LOGIN-004|OTP-001|OTP-003|AUTH-001|AUTH-004|AUTH-005|ERR-001|ERR-004|ERR-005"
```

### Run Tests in Headless Mode
```bash
npx playwright test --headed
```

### Run Tests with UI
```bash
npx playwright test --ui
```

### View Test Report
```bash
npx playwright show-report
```

## Test Structure

```
tests/
├── auth/
│   ├── registration.spec.ts      # Registration flow tests
│   ├── login.spec.ts              # Login flow tests
│   ├── otp-verification.spec.ts   # OTP verification tests
│   ├── resend-otp.spec.ts         # Resend OTP tests
│   ├── error-handling.spec.ts     # Error handling tests
│   ├── edge-cases.spec.ts         # Edge case tests
│   └── auth-state.spec.ts         # Auth state management tests
├── fixtures/
│   └── auth-data.ts               # Test data fixtures
└── helpers/
    └── auth-helpers.ts            # Helper functions
```

## Test Data

### Valid Test User
```typescript
{
  email: `test${Date.now()}@example.com`,
  mobile: `98765${Math.floor(1000 + Math.random() * 9000)}`,
  username: `testuser${Date.now()}`,
}
```

### Invalid Test Data
- Invalid email: `invalid-email`
- Invalid mobile: `123` (less than 10 digits)
- Short username: `ab` (less than 3 chars)

## Interactive Testing with MCP Playwright

### Quick Test Commands
```javascript
// Navigate to register
await page.goto('http://localhost:5173/register')

// Fill registration form
await page.getByRole('textbox', { name: 'User Name' }).fill('testuser123')
await page.getByRole('textbox', { name: 'Email' }).fill('test@example.com')
await page.getByRole('textbox', { name: 'Mobile Number' }).fill('9876543210')
await page.getByRole('checkbox', { name: 'Accept terms & privacy policy.' }).setChecked(true)
await page.getByRole('checkbox', { name: 'I confirm I am 20+ years old.' }).setChecked(true)

// Submit form
await page.locator('button[type="submit"]').click()

// Navigate to login
await page.goto('http://localhost:5173/login')

// Fill login form
await page.getByRole('textbox', { name: 'Email/Mobile Number' }).fill('test@example.com')

// Submit login
await page.locator('button[type="submit"]').click()

// Fill OTP
await page.getByRole('textbox').fill('123456')

// Verify OTP
await page.getByRole('button', { name: 'Verify OTP' }).click()
```

## Test Coverage Summary

| Category | Test Count | Status |
|----------|------------|--------|
| Registration Flow | 11 | ✓ Created |
| Login Flow | 10 | ✓ Created |
| OTP Verification | 8 | ✓ Created |
| Resend OTP | 5 | ✓ Created |
| Error Handling | 8 | ✓ Created |
| Edge Cases | 10 | ✓ Created |
| Auth State | 6 | ✓ Created |
| **Total** | **58** | ✓ Complete |

## Known Issues & Fixes

### Issue: localStorage Access Denied in Tests
**Status:** ✓ Fixed
**Fix:** Added try-catch blocks in auth-helpers.ts for localStorage operations
**Location:** `tests/helpers/auth-helpers.ts`

### Issue: No Critical Bugs Found
**Status:** ✓ Verified
**Result:** All validation errors display correctly, error handling is robust

## Test Execution Time

- Single test suite: ~30-60 seconds
- All tests: ~5-10 minutes
- Phase 1 critical path: ~2-3 minutes

## Prerequisites

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npx playwright install chromium
```

3. Start development server:
```bash
npm run dev
```

4. Run tests (in separate terminal):
```bash
npx playwright test
```

## Test Results Location

- HTML Report: `playwright-report/index.html`
- Test Results: `test-results/`
- Screenshots: `test-results/*/test-failed-*.png` (on failure)
- Videos: `test-results/*/video.webm` (on failure)

## Adding New Tests

1. Add test to appropriate spec file in `tests/auth/`
2. Use `AuthHelpers` class for common operations
3. Use test data from `tests/fixtures/auth-data.ts`
4. Follow naming convention: `TEST-ID: Test description`

Example:
```typescript
test('REG-013: New test case', async ({ page }) => {
  const authHelpers = new AuthHelpers(page);
  await authHelpers.gotoRegister();
  // Test logic here
});
```

## Running Tests on CI

```bash
# Install browsers
npx playwright install --with-deps

# Run tests
npx playwright test

# Upload report (optional)
npx playwright merge-reports
```

## Troubleshooting

### Browser not found
```bash
npx playwright install chromium
```

### Port already in use
```bash
# Change port in playwright.config.ts or kill process on port 5173
```

### Tests timing out
```bash
# Increase timeout in playwright.config.ts
```

## Quick Reference

| Command | Description |
|---------|-------------|
| `npx playwright test` | Run all tests |
| `npx playwright test --ui` | Run with UI |
| `npx playwright test --headed` | Run in headed mode |
| `npx playwright show-report` | View HTML report |
| `npx playwright install` | Install browsers |
| `npx playwright codegen` | Generate tests by recording |

## Contact & Support

For issues or questions about the test suite, refer to:
- Test Plan: `.windsurf/plans/auth-test-plan-b7937f.md`
- Bug Report: `.windsurf/plans/auth-test-bugs-b7937f.md`
