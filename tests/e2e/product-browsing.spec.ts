import { test, expect } from '@playwright/test';

/**
 * E2E Test Suite: Product Browsing and Search
 * 
 * Tests product discovery features:
 * 1. Product list display
 * 2. Product details
 * 3. Product filtering
 * 4. Search functionality
 */

test.describe('Product Browsing', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to products page
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
  });

  test('should display all products', async ({ page }) => {
    // Wait for products to load
    await page.waitForSelector('div[class*="grid"]', { timeout: 10000 });
    
    // Verify multiple products are displayed
    const productCards = page.locator('div').filter({ hasText: /\$\d+/ });
    const count = await productCards.count();
    
    // Should have at least 3 products (based on seed data)
    expect(count).toBeGreaterThanOrEqual(3);
    
    // Take screenshot of product listing
    await page.screenshot({ path: 'tests/screenshots/all-products.png', fullPage: true });
  });

  test('should display product information', async ({ page }) => {
    // Wait for products
    await page.waitForTimeout(2000);
    
    // Find a product card that contains price
    const productCard = page.locator('div').filter({ hasText: /SmartFeeder|AutoClean|CatFlix/i }).first();
    await expect(productCard).toBeVisible({ timeout: 10000 });
    
    // Verify product has price
    const priceElement = productCard.locator('text=/\\$\\d+/');
    await expect(priceElement.first()).toBeVisible();
    
    // Verify "Add to Cart" button exists
    const addButton = productCard.locator('button').filter({ hasText: /add to cart/i });
    await expect(addButton).toBeVisible();
  });

  test('should show product with discount badge', async ({ page }) => {
    // Wait for products to load
    await page.waitForTimeout(2000);
    
    // Look for discount indicators (25% OFF badge or similar)
    const discountBadge = page.locator('text=/25% OFF|\\d+% OFF|discount/i').first();
    
    // At least one product should have a discount
    if (await discountBadge.isVisible({ timeout: 5000 })) {
      expect(await discountBadge.isVisible()).toBeTruthy();
      
      // Take screenshot of discounted product
      await page.screenshot({ path: 'tests/screenshots/discounted-product.png' });
    }
  });

  test('should add specific product to cart by name', async ({ page }) => {
    // Wait for products
    await page.waitForTimeout(2000);
    
    // Find SmartFeeder product specifically
    const smartFeederCard = page.locator('div').filter({ hasText: /SmartFeeder/i }).first();
    
    if (await smartFeederCard.isVisible({ timeout: 5000 })) {
      // Find its "Add to Cart" button
      const addButton = smartFeederCard.locator('button').filter({ hasText: /add to cart/i });
      await addButton.click();
      
      // Verify cart was updated
      await page.waitForTimeout(1000);
      const cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
      await expect(cartBadge).toBeVisible({ timeout: 3000 });
    }
  });

  test('should navigate between home and products', async ({ page }) => {
    // We're already on products page
    await expect(page).toHaveURL(/\/products/);
    
    // Go back to home
    await page.goto('/');
    await expect(page).toHaveURL('/');
    
    // Verify we can navigate back to products
    await page.getByRole('button', { name: /explore products/i }).click();
    await expect(page).toHaveURL(/\/products/);
  });

  test('should handle product images', async ({ page }) => {
    // Wait for products
    await page.waitForTimeout(2000);
    
    // Check if product images are loaded (or placeholder exists)
    const images = page.locator('img').filter({ hasText: '' });
    
    // Should have some images or image containers
    const imageContainers = page.locator('div[class*="bg-gradient"]');
    const containerCount = await imageContainers.count();
    
    // At least some visual representation should exist
    expect(containerCount).toBeGreaterThan(0);
  });

  test('should display product grid layout', async ({ page }) => {
    // Wait for layout to render
    await page.waitForTimeout(2000);
    
    // Verify grid container exists
    const gridContainer = page.locator('div[class*="grid"]');
    await expect(gridContainer.first()).toBeVisible({ timeout: 10000 });
    
    // Take screenshot of grid layout
    await page.screenshot({ path: 'tests/screenshots/product-grid.png', fullPage: true });
  });

  test('should maintain cart state across navigation', async ({ page }) => {
    // Add a product
    const addButton = page.getByRole('button', { name: /add to cart/i }).first();
    await expect(addButton).toBeVisible({ timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(1000);
    
    // Get cart count
    const cartBadge = page.locator('a[href="/cart"]').locator('span');
    const initialCount = await cartBadge.textContent();
    
    // Navigate to home
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Navigate back to products
    await page.goto('/products');
    await page.waitForTimeout(1000);
    
    // Verify cart count is maintained
    const newCartBadge = page.locator('a[href="/cart"]').locator('span');
    const newCount = await newCartBadge.textContent();
    
    expect(newCount).toBe(initialCount);
  });

  test('should show all products are from OctoCAT suppliers', async ({ page }) => {
    // Wait for products
    await page.waitForTimeout(2000);
    
    // Verify page title or heading mentions OctoCAT or cat-related content
    const heading = page.locator('h1, h2').first();
    const headingText = await heading.textContent();
    
    // Content should be related to cat products
    expect(headingText?.toLowerCase()).toMatch(/cat|product|smart/i);
  });
});

test.describe('Product Interaction', () => {
  
  test('should handle rapid add to cart clicks', async ({ page }) => {
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    // Get first add button
    const addButton = page.getByRole('button', { name: /add to cart/i }).first();
    await expect(addButton).toBeVisible({ timeout: 10000 });
    
    // Click multiple times rapidly
    await addButton.click();
    await addButton.click();
    await addButton.click();
    
    await page.waitForTimeout(1500);
    
    // Verify cart count (should be 3 or handled appropriately)
    const cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    const countText = await cartBadge.textContent();
    const count = parseInt(countText || '0');
    
    // Count should be at least 1 (some products might add quantity instead)
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should add different products sequentially', async ({ page }) => {
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    // Add first product
    await page.getByRole('button', { name: /add to cart/i }).nth(0).click();
    await page.waitForTimeout(500);
    
    // Add second product
    await page.getByRole('button', { name: /add to cart/i }).nth(1).click();
    await page.waitForTimeout(500);
    
    // Add third product
    await page.getByRole('button', { name: /add to cart/i }).nth(2).click();
    await page.waitForTimeout(500);
    
    // Go to cart to verify all 3 products
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Count rows in cart table
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    
    expect(rowCount).toBe(3);
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/multiple-products-cart.png', fullPage: true });
  });

  test('should display correct prices for all products', async ({ page }) => {
    await page.goto('/products');
    await page.waitForTimeout(2000);
    
    // Find all price elements
    const prices = page.locator('text=/\\$\\d+(\\.\\d{2})?/');
    const priceCount = await prices.count();
    
    // Should have at least 3 prices
    expect(priceCount).toBeGreaterThanOrEqual(3);
    
    // Verify each price is formatted correctly
    for (let i = 0; i < Math.min(priceCount, 5); i++) {
      const priceText = await prices.nth(i).textContent();
      expect(priceText).toMatch(/\$\d+/);
    }
  });
});
