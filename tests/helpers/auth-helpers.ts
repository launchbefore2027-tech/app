import { Page, expect } from '@playwright/test';

export class AuthHelpers {
  constructor(private page: Page) {}

  // Navigate to register page
  async gotoRegister() {
    await this.page.goto('/register');
    await expect(this.page).toHaveURL(/.*register/);
  }

  // Navigate to login page
  async gotoLogin() {
    await this.page.goto('/login');
    await expect(this.page).toHaveURL(/.*login/);
  }

  // Navigate to verify-otp page
  async gotoVerifyOtp() {
    await this.page.goto('/verify-otp');
    await expect(this.page).toHaveURL(/.*verify-otp/);
  }

  // Fill registration form
  async fillRegisterForm(data: {
    username: string;
    email: string;
    mobile: string;
    termsAccepted?: boolean;
    ageConfirmed?: boolean;
  }) {
    await this.page.fill('input[name="userName"]', data.username);
    await this.page.fill('input[name="emailId"]', data.email);
    await this.page.fill('input[name="mobileNumber"]', data.mobile);

    if (data.termsAccepted !== undefined) {
      const termsCheckbox = this.page.locator('#terms-register');
      const isChecked = await termsCheckbox.isChecked();
      if (data.termsAccepted && !isChecked) {
        await termsCheckbox.check();
      } else if (!data.termsAccepted && isChecked) {
        await termsCheckbox.uncheck();
      }
    }

    if (data.ageConfirmed !== undefined) {
      const ageCheckbox = this.page.locator('#age-confirm-register');
      const isChecked = await ageCheckbox.isChecked();
      if (data.ageConfirmed && !isChecked) {
        await ageCheckbox.check();
      } else if (!data.ageConfirmed && isChecked) {
        await ageCheckbox.uncheck();
      }
    }
  }

  // Fill login form
  async fillLoginForm(identifier: string) {
    await this.page.fill('input[id="emailId"]', identifier);
  }

  // Submit register form
  async submitRegisterForm() {
    await this.page.click('button[type="submit"]');
  }

  // Submit login form
  async submitLoginForm() {
    await this.page.click('button[type="submit"]');
  }

  // Fill OTP
  async fillOTP(otp: string) {
    const otpInputs = this.page.locator('input[type="text"][maxlength="1"]');
    for (let i = 0; i < otp.length; i++) {
      await otpInputs.nth(i).fill(otp[i]);
    }
  }

  // Submit OTP
  async submitOTP() {
    await this.page.click('button:has-text("Verify OTP")');
  }

  // Click resend OTP
  async clickResendOTP() {
    await this.page.click('button:has-text("Resend Code")');
  }

  // Wait for toast notification
  async waitForToast() {
    return this.page.waitForSelector('[role="status"]', { timeout: 5000 });
  }

  // Get toast message
  async getToastMessage() {
    const toast = await this.waitForToast();
    return await toast.textContent();
  }

  // Check for error message
  async getErrorMessage() {
    const errorElement = this.page.locator('.text-red-500').first();
    if (await errorElement.isVisible()) {
      return await errorElement.textContent();
    }
    return null;
  }

  // Clear localStorage
  async clearLocalStorage() {
    try {
      await this.page.evaluate(() => localStorage.clear());
    } catch (error) {
      // localStorage might not be available in certain contexts
      console.log('Could not clear localStorage:', error);
    }
  }

  // Get localStorage item
  async getLocalStorageItem(key: string) {
    try {
      return await this.page.evaluate((k) => localStorage.getItem(k), key);
    } catch (error) {
      console.log('Could not get localStorage item:', error);
      return null;
    }
  }

  // Set localStorage item
  async setLocalStorageItem(key: string, value: string) {
    try {
      await this.page.evaluate(({ k, v }: { k: string; v: string }) => localStorage.setItem(k, v), { k: key, v: value });
    } catch (error) {
      console.log('Could not set localStorage item:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated() {
    const authData = await this.getLocalStorageItem('authUserData');
    return authData !== null;
  }

  // Wait for navigation
  async waitForNavigation(urlPattern: RegExp) {
    await this.page.waitForURL(urlPattern);
  }

  // Get current URL
  async getCurrentUrl() {
    return this.page.url();
  }

  // Check if button is disabled
  async isButtonDisabled(buttonText: string) {
    const button = this.page.locator(`button:has-text("${buttonText}")`);
    return await button.isDisabled();
  }

  // Wait for loading state to complete
  async waitForLoadingComplete() {
    await this.page.waitForSelector('button:has-text("Sending OTP...")', { state: 'hidden', timeout: 10000 });
  }
}
