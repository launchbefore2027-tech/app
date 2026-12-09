import { test, expect } from '@playwright/test';

test.describe('Phase 8: Frontend Performance & UX Audit', () => {
  // FEPERF-001: Initial page load time
  test('FEPERF-001: Landing page loads within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Landing page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
    console.log(`Landing page load time: ${loadTime}ms`);
  });

  // FEPERF-002: First Contentful Paint
  test('FEPERF-002: First Contentful Paint occurs within acceptable time', async ({ page }) => {
    const fcpMetrics = await page.goto('/');
    const fcp = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
          if (fcpEntry) {
            resolve(fcpEntry.startTime);
          }
        }).observe({ type: 'paint', buffered: true });
      });
    });
    
    // FCP should occur within 2 seconds
    expect(fcp).toBeLessThan(2000);
    console.log(`First Contentful Paint: ${fcp}ms`);
  });

  // FEPERF-003: Time to Interactive
  test('FEPERF-003: Time to Interactive occurs within acceptable time', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const tti = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const ttiEntry = entries.find(entry => entry.name === 'domInteractive');
          if (ttiEntry) {
            resolve(ttiEntry.startTime);
          }
        }).observe({ type: 'navigation', buffered: true });
      });
    });
    
    // TTI should occur within 4 seconds
    expect(tti).toBeLessThan(4000);
    console.log(`Time to Interactive: ${tti}ms`);
  });

  // FEPERF-004: Bundle size check
  test('FEPERF-004: JavaScript bundle size is within acceptable limits', async ({ page }) => {
    const responses: any[] = [];
    page.on('response', response => {
      if (response.url().includes('.js')) {
        responses.push(response);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    let totalJS = 0;
    for (const response of responses) {
      const size = response.headers()['content-length'];
      if (size) {
        totalJS += parseInt(size);
      }
    }
    
    // Total JS should be less than 2MB uncompressed
    expect(totalJS).toBeLessThan(2 * 1024 * 1024);
    console.log(`Total JavaScript bundle size: ${(totalJS / 1024 / 1024).toFixed(2)}MB`);
  });

  // FEPERF-005: Image optimization check
  test('FEPERF-005: Images are optimized with modern formats', async ({ page }) => {
    const imageResponses: any[] = [];
    page.on('response', response => {
      if (response.url().match(/\.(jpg|jpeg|png|webp|avif)$/i)) {
        imageResponses.push(response);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    let modernFormatCount = 0;
    for (const response of imageResponses) {
      const url = response.url();
      if (url.includes('.webp') || url.includes('.avif')) {
        modernFormatCount++;
      }
    }
    
    console.log(`Images using modern formats (WebP/AVIF): ${modernFormatCount}/${imageResponses.length}`);
    // At least 50% of images should use modern formats
    if (imageResponses.length > 0) {
      expect(modernFormatCount / imageResponses.length).toBeGreaterThanOrEqual(0.5);
    }
  });

  // FEPERF-006: Lazy loading check
  test('FEPERF-006: Images below fold are lazy loaded', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const lazyLoadedImages = await page.evaluate(() => {
      const images = document.querySelectorAll('img');
      let count = 0;
      images.forEach(img => {
        if (img.loading === 'lazy' || img.hasAttribute('data-src')) {
          count++;
        }
      });
      return count;
    });
    
    console.log(`Lazy loaded images: ${lazyLoadedImages}`);
    // Check if lazy loading is implemented
    expect(lazyLoadedImages).toBeGreaterThan(0);
  });

  // FEPERF-007: Page navigation performance
  test('FEPERF-007: Page navigation completes within acceptable time', async ({ page }) => {
    await page.goto('/');
    
    const startTime = Date.now();
    await page.click('text=Login');
    await page.waitForURL(/.*login/);
    await page.waitForLoadState('networkidle');
    const navTime = Date.now() - startTime;
    
    // Navigation should complete within 1.5 seconds
    expect(navTime).toBeLessThan(1500);
    console.log(`Navigation time: ${navTime}ms`);
  });

  // FEPERF-008: CSS bundle size check
  test('FEPERF-008: CSS bundle size is within acceptable limits', async ({ page }) => {
    const cssResponses: any[] = [];
    page.on('response', response => {
      if (response.url().includes('.css')) {
        cssResponses.push(response);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    let totalCSS = 0;
    for (const response of cssResponses) {
      const size = response.headers()['content-length'];
      if (size) {
        totalCSS += parseInt(size);
      }
    }
    
    // Total CSS should be less than 500KB uncompressed
    expect(totalCSS).toBeLessThan(500 * 1024);
    console.log(`Total CSS bundle size: ${(totalCSS / 1024).toFixed(2)}KB`);
  });
});
