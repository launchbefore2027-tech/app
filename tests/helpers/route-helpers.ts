import { Page, expect } from '@playwright/test';
import { authUserData, testUserStates } from '../fixtures/route-data';

export class RouteHelpers {
  constructor(private page: Page) {}

  // Navigate to a specific route
  async navigateTo(route: string) {
    await this.page.goto(route);
  }

  // Set auth token in localStorage
  async setAuthToken(token: string) {
    try {
      await this.page.evaluate(({ t }: { t: string }) => {
        localStorage.setItem('authUserData', JSON.stringify({ token: t }));
      }, { t: token });
    } catch (error) {
      console.log('Could not set auth token:', error);
    }
  }

  // Set full auth user data in localStorage
  async setAuthUserData(userData: any) {
    try {
      await this.page.evaluate(({ data }: { data: any }) => {
        localStorage.setItem('authUserData', JSON.stringify(data));
      }, { data: userData });
    } catch (error) {
      console.log('Could not set auth user data:', error);
    }
  }

  // Clear auth data from localStorage
  async clearAuthData() {
    try {
      await this.page.evaluate(() => {
        localStorage.removeItem('authUserData');
      });
    } catch (error) {
      console.log('Could not clear auth data:', error);
    }
  }

  // Get current URL
  async getCurrentUrl() {
    return this.page.url();
  }

  // Get auth data from localStorage
  async getAuthData() {
    try {
      const data = await this.page.evaluate(() => localStorage.getItem('authUserData'));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.log('Could not get auth data:', error);
      return null;
    }
  }

  // Check if redirected to login
  async isRedirectedToLogin() {
    const url = await this.getCurrentUrl();
    return url.includes('/login');
  }

  // Check if redirected to verify-otp
  async isRedirectedToVerifyOtp() {
    const url = await this.getCurrentUrl();
    return url.includes('/verify-otp');
  }

  // Check if redirected to add-fund
  async isRedirectedToAddFund() {
    const url = await this.getCurrentUrl();
    return url.includes('/add-fund');
  }

  // Check if on protected route
  async isOnProtectedRoute() {
    const url = await this.getCurrentUrl();
    return ['/home', '/tournaments', '/my-account', '/add-fund'].some(route => url.includes(route));
  }

  // Check if loading spinner is visible
  async isLoading() {
    const loader = this.page.locator('.animate-spin');
    return await loader.isVisible();
  }

  // Wait for loading to complete
  async waitForLoadingComplete() {
    await this.page.waitForSelector('.animate-spin', { state: 'hidden', timeout: 10000 });
  }

  // Check if error message is visible
  async isErrorVisible() {
    const error = this.page.locator('.text-destructive');
    return await error.isVisible();
  }

  // Get error message text
  async getErrorMessage() {
    const error = this.page.locator('.text-destructive');
    if (await error.isVisible()) {
      return await error.textContent();
    }
    return null;
  }

  // Click retry button
  async clickRetry() {
    const retryButton = this.page.locator('button:has-text("Retry")');
    await retryButton.click();
  }

  // Click back to login button
  async clickBackToLogin() {
    const backButton = this.page.locator('button:has-text("Back to Login")');
    await backButton.click();
  }

  // Check if retry button is visible
  async isRetryVisible() {
    const retryButton = this.page.locator('button:has-text("Retry")');
    return await retryButton.isVisible();
  }

  // Get redirect state from page
  async getRedirectState() {
    return await this.page.evaluate(() => {
      // This would need to be implemented by reading from window.history or similar
      // For now, return null as state is not directly accessible
      return null;
    });
  }

  // Wait for navigation to complete
  async waitForNavigation(urlPattern: RegExp) {
    await this.page.waitForURL(urlPattern);
  }

  // Refresh page
  async refresh() {
    await this.page.reload();
  }

  // Go back in browser history
  async goBack() {
    await this.page.goBack();
  }

  // Check if user is authenticated (has token)
  async isAuthenticated() {
    const authData = await this.getAuthData();
    return authData?.token !== undefined;
  }
}
