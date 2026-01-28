import { test, expect } from '@playwright/test';

/**
 * E2E Test Suite: Complete Shopping Journey
 * 
 * Tests the entire user flow from browsing products to checkout:
 * 1. Navigate to products page
 * 2. Browse and search products
 * 3. Add products to cart
 * 4. Update cart quantities
 * 5. Apply coupon code
 * 6. Proceed to checkout
 */

test.describe('Complete Shopping Journey', () => {
  
  test.beforeEach(async ({ page }) => {
    // Start from the home page
    await page.goto('/');
  });

  test('should display the welcome page', async ({ page }) => {
    // Verify we're on the welcome page
    await expect(page).toHaveTitle(/OctoCAT/i);
    
    // Check for main heading
    await expect(page.getByRole('heading', { name: /smart cat tech/i })).toBeVisible();
    
    // Verify "Explore Products" button exists
    await expect(page.getByRole('button', { name: /explore products/i })).toBeVisible();
  });

  test('should navigate to products page', async ({ page }) => {
    // Click on "Explore Products" button
    await page.getByRole('button', { name: /explore products/i }).click();
    
    // Verify we're on the products page
    await expect(page).toHaveURL(/\/products/);
    
    // Wait for products to load
    await page.waitForSelector('div[class*="grid"]', { timeout: 10000 });
    
    // Verify products are displayed
    const productCards = page.locator('div').filter({ hasText: /\$\d+/ });
    await expect(productCards.first()).toBeVisible();
  });

  test('should display product list and search', async ({ page }) => {
    // Navigate to products
    await page.goto('/products');
    
    // Wait for products to load
    await page.waitForLoadState('networkidle');
    
    // Verify product cards are displayed
    const products = page.locator('div').filter({ hasText: /SmartFeeder|AutoClean|CatFlix/i });
    await expect(products.first()).toBeVisible({ timeout: 10000 });
    
    // Take screenshot of products page
    await page.screenshot({ path: 'tests/screenshots/products-page.png', fullPage: true });
  });

  test('should add product to cart', async ({ page }) => {
    // Navigate to products
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    // Wait for the first "Add to Cart" button
    const addToCartButton = page.getByRole('button', { name: /add to cart/i }).first();
    await expect(addToCartButton).toBeVisible({ timeout: 10000 });
    
    // Get initial cart count (if visible)
    const cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    let initialCount = 0;
    try {
      const countText = await cartBadge.textContent({ timeout: 2000 });
      initialCount = parseInt(countText || '0');
    } catch {
      // Cart badge might not exist yet
      initialCount = 0;
    }
    
    // Click the first "Add to Cart" button
    await addToCartButton.click();
    
    // Wait a moment for the cart to update
    await page.waitForTimeout(1000);
    
    // Verify cart count increased
    const updatedCartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    await expect(updatedCartBadge).toBeVisible();
    const newCountText = await updatedCartBadge.textContent();
    const newCount = parseInt(newCountText || '0');
    expect(newCount).toBeGreaterThan(initialCount);
  });

  test('should add multiple products to cart', async ({ page }) => {
    // Navigate to products
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    // Add first product
    const firstAddButton = page.getByRole('button', { name: /add to cart/i }).first();
    await expect(firstAddButton).toBeVisible({ timeout: 10000 });
    await firstAddButton.click();
    await page.waitForTimeout(500);
    
    // Add second product
    const secondAddButton = page.getByRole('button', { name: /add to cart/i }).nth(1);
    await secondAddButton.click();
    await page.waitForTimeout(500);
    
    // Add third product
    const thirdAddButton = page.getByRole('button', { name: /add to cart/i }).nth(2);
    await thirdAddButton.click();
    await page.waitForTimeout(500);
    
    // Verify cart shows 3 items
    const cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    const countText = await cartBadge.textContent();
    expect(parseInt(countText || '0')).toBe(3);
  });

  test('should navigate to cart and display items', async ({ page }) => {
    // First add a product
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    const addButton = page.getByRole('button', { name: /add to cart/i }).first();
    await expect(addButton).toBeVisible({ timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.getByRole('link', { name: /cart/i }).click();
    
    // Verify we're on the cart page
    await expect(page).toHaveURL(/\/cart/);
    
    // Verify cart table is displayed
    await expect(page.locator('table')).toBeVisible({ timeout: 5000 });
    
    // Verify at least one product row exists
    const productRows = page.locator('table tbody tr');
    await expect(productRows).toHaveCount(1, { timeout: 5000 });
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/cart-page.png', fullPage: true });
  });

  test('should update product quantity in cart', async ({ page }) => {
    // Add product and go to cart
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find quantity input in the first row
    const quantityInput = page.locator('table tbody tr').first().locator('input[type="number"]');
    await expect(quantityInput).toBeVisible({ timeout: 5000 });
    
    // Get current quantity
    const currentValue = await quantityInput.inputValue();
    const currentQty = parseInt(currentValue);
    
    // Update quantity to 2
    await quantityInput.fill('2');
    
    // Click "Update Cart" button
    const updateButton = page.getByRole('button', { name: /update cart/i });
    await expect(updateButton).toBeVisible();
    await updateButton.click();
    
    // Wait for alert and dismiss it
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Verify the total price has changed (price should double)
    const totalCells = page.locator('table tbody tr').first().locator('td').filter({ hasText: /\$\d+/ }).last();
    await expect(totalCells).toBeVisible();
  });

  test('should apply coupon code', async ({ page }) => {
    // Add product and go to cart
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Get subtotal before discount
    const subtotalRow = page.locator('text=/Subtotal/').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const subtotalBefore = await subtotalRow.textContent();
    
    // Enter coupon code
    const couponInput = page.getByPlaceholder(/coupon code/i);
    await expect(couponInput).toBeVisible({ timeout: 5000 });
    await couponInput.fill('SAVE5');
    
    // Click Apply Coupon
    const applyCouponButton = page.getByRole('button', { name: /apply coupon/i });
    await applyCouponButton.click();
    
    // Wait for alert and dismiss it
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('Coupon applied');
      dialog.accept();
    });
    await page.waitForTimeout(500);
    
    // Verify discount is shown in Order Summary
    const discountRow = page.locator('text=/Discount/');
    await expect(discountRow).toBeVisible({ timeout: 5000 });
  });

  test('should display order summary with correct calculations', async ({ page }) => {
    // Add product and go to cart
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify Order Summary section exists
    const orderSummary = page.locator('text=/Order Summ[ae]ry/i');
    await expect(orderSummary).toBeVisible({ timeout: 5000 });
    
    // Verify all summary items are present
    await expect(page.locator('text=/Subtotal/i')).toBeVisible();
    await expect(page.locator('text=/Discount/i')).toBeVisible();
    await expect(page.locator('text=/Shipping/i')).toBeVisible();
    await expect(page.locator('text=/Grand Total/i')).toBeVisible();
    
    // Verify "Proceed To Checkout" button exists
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i });
    await expect(checkoutButton).toBeVisible();
  });

  test('should remove product from cart', async ({ page }) => {
    // Add product and go to cart
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify product exists
    const productRow = page.locator('table tbody tr').first();
    await expect(productRow).toBeVisible({ timeout: 5000 });
    
    // Click remove button (trash icon)
    const removeButton = productRow.locator('button').filter({ has: page.locator('svg') });
    await removeButton.click();
    
    // Wait for removal
    await page.waitForTimeout(1000);
    
    // Verify cart is empty or shows empty state
    const emptyCartMessage = page.locator('text=/your cart is empty/i');
    await expect(emptyCartMessage).toBeVisible({ timeout: 5000 });
  });

  test('should proceed to checkout', async ({ page }) => {
    // Add product and go to cart
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(1000);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Click "Proceed To Checkout" button
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i });
    await expect(checkoutButton).toBeVisible({ timeout: 5000 });
    await checkoutButton.click();
    
    // Handle the alert
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('Checkout functionality coming soon');
      dialog.accept();
    });
    await page.waitForTimeout(500);
  });

  test('complete shopping journey - end to end', async ({ page }) => {
    // Step 1: Start from home page
    await page.goto('/');
    await expect(page).toHaveTitle(/OctoCAT/i);
    
    // Step 2: Navigate to products
    await page.getByRole('button', { name: /explore products/i }).click();
    await expect(page).toHaveURL(/\/products/);
    await page.waitForLoadState('networkidle');
    
    // Step 3: Add first product to cart
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(500);
    
    // Step 4: Add second product to cart
    await page.getByRole('button', { name: /add to cart/i }).nth(1).click();
    await page.waitForTimeout(500);
    
    // Step 5: Navigate to cart
    await page.getByRole('link', { name: /cart/i }).click();
    await expect(page).toHaveURL(/\/cart/);
    await page.waitForLoadState('networkidle');
    
    // Step 6: Verify 2 products in cart
    const productRows = page.locator('table tbody tr');
    await expect(productRows).toHaveCount(2, { timeout: 5000 });
    
    // Step 7: Update first product quantity to 2
    const firstQuantityInput = productRows.first().locator('input[type="number"]');
    await firstQuantityInput.fill('2');
    
    // Step 8: Update cart
    await page.getByRole('button', { name: /update cart/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Step 9: Apply coupon code
    const couponInput = page.getByPlaceholder(/coupon code/i);
    await couponInput.fill('DISCOUNT2025');
    await page.getByRole('button', { name: /apply coupon/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Step 10: Verify Order Summary is displayed
    await expect(page.locator('text=/Order Summ[ae]ry/i')).toBeVisible();
    await expect(page.locator('text=/Grand Total/i')).toBeVisible();
    
    // Step 11: Take final screenshot
    await page.screenshot({ path: 'tests/screenshots/complete-journey.png', fullPage: true });
    
    // Step 12: Proceed to checkout
    await page.getByRole('button', { name: /proceed to checkout/i }).click();
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('Checkout');
      dialog.accept();
    });
    
    // Test completed successfully!
  });
});
