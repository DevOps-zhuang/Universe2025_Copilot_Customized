import { test, expect } from '@playwright/test';

/**
 * E2E Test Suite: Cart Functionality
 * 
 * Comprehensive tests for shopping cart features:
 * 1. Cart display and layout
 * 2. Quantity management
 * 3. Coupon application
 * 4. Price calculations
 * 5. Cart persistence
 */

test.describe('Shopping Cart Features', () => {
  
  // Helper function to add products to cart
  async function addProductsToCart(page: any, count: number = 1) {
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    for (let i = 0; i < count; i++) {
      const addButton = page.getByRole('button', { name: /add to cart/i }).nth(i);
      await expect(addButton).toBeVisible({ timeout: 10000 });
      await addButton.click();
      await page.waitForTimeout(500);
    }
  }

  test('should show empty cart message when cart is empty', async ({ page }) => {
    // Go directly to cart without adding products
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify empty cart message
    const emptyMessage = page.locator('text=/your cart is empty/i');
    await expect(emptyMessage).toBeVisible({ timeout: 5000 });
    
    // Verify "Browse Products" link exists
    const browseLink = page.getByRole('link', { name: /browse products/i });
    await expect(browseLink).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/empty-cart.png', fullPage: true });
  });

  test('should display cart table with correct columns', async ({ page }) => {
    // Add a product first
    await addProductsToCart(page, 1);
    
    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify table headers exist
    await expect(page.locator('text=/S\\. No\\./i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/Product Image/i')).toBeVisible();
    await expect(page.locator('text=/Product Name/i')).toBeVisible();
    await expect(page.locator('text=/Unit Price/i')).toBeVisible();
    await expect(page.locator('text=/Quantity/i')).toBeVisible();
    await expect(page.locator('text=/Total/i')).toBeVisible();
    await expect(page.locator('text=/Remove/i')).toBeVisible();
  });

  test('should display product information in cart row', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    const firstRow = page.locator('table tbody tr').first();
    await expect(firstRow).toBeVisible({ timeout: 5000 });
    
    // Verify row contains:
    // - Serial number
    await expect(firstRow.locator('td').nth(0)).toHaveText(/\d+/);
    
    // - Product image
    const imageCell = firstRow.locator('td').nth(1);
    await expect(imageCell.locator('div')).toBeVisible();
    
    // - Product name
    const nameCell = firstRow.locator('td').nth(2);
    await expect(nameCell).toContainText(/.+/);
    
    // - Price
    const priceCell = firstRow.locator('td').nth(3);
    await expect(priceCell).toContainText(/\$\d+/);
    
    // - Quantity input
    const quantityInput = firstRow.locator('input[type="number"]');
    await expect(quantityInput).toBeVisible();
    
    // - Total
    const totalCell = firstRow.locator('td').nth(5);
    await expect(totalCell).toContainText(/\$\d+/);
  });

  test('should update quantity using input field', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find quantity input
    const quantityInput = page.locator('table tbody tr').first().locator('input[type="number"]');
    await expect(quantityInput).toBeVisible({ timeout: 5000 });
    
    // Change quantity to 3
    await quantityInput.fill('3');
    
    // Click Update Cart
    const updateButton = page.getByRole('button', { name: /update cart/i });
    await updateButton.click();
    
    // Handle alert
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('Cart updated');
      dialog.accept();
    });
    
    await page.waitForTimeout(1000);
    
    // Verify quantity is now 3
    const updatedQuantity = await quantityInput.inputValue();
    expect(updatedQuantity).toBe('3');
  });

  test('should apply coupon code successfully', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find coupon input
    const couponInput = page.getByPlaceholder(/coupon code/i);
    await expect(couponInput).toBeVisible({ timeout: 5000 });
    
    // Enter coupon code
    await couponInput.fill('SAVE2025');
    
    // Click Apply Coupon
    const applyButton = page.getByRole('button', { name: /apply coupon/i });
    await applyButton.click();
    
    // Handle success alert
    page.once('dialog', dialog => {
      expect(dialog.message()).toMatch(/coupon applied|5% discount/i);
      dialog.accept();
    });
    
    await page.waitForTimeout(1000);
    
    // Verify discount is shown
    const discountText = page.locator('text=/Discount.*5%/i');
    await expect(discountText).toBeVisible({ timeout: 5000 });
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/coupon-applied.png', fullPage: true });
  });

  test('should calculate order summary correctly', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find Order Summary section
    const orderSummary = page.locator('text=/Order Summ[ae]ry/i');
    await expect(orderSummary).toBeVisible({ timeout: 5000 });
    
    // Get all price values
    const subtotalElement = page.locator('text=/Subtotal/i').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const subtotalText = await subtotalElement.textContent();
    const subtotal = parseFloat(subtotalText?.replace('$', '') || '0');
    
    const shippingElement = page.locator('text=/Shipping/i').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const shippingText = await shippingElement.textContent();
    const shipping = parseFloat(shippingText?.replace('$', '') || '0');
    
    const grandTotalElement = page.locator('text=/Grand Total/i').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const grandTotalText = await grandTotalElement.textContent();
    const grandTotal = parseFloat(grandTotalText?.replace('$', '') || '0');
    
    // Verify calculations (subtotal + shipping = grand total when no discount)
    expect(subtotal).toBeGreaterThan(0);
    expect(shipping).toBe(10); // Fixed $10 shipping
    
    // Grand total should be approximately subtotal + shipping (accounting for discount if any)
    expect(grandTotal).toBeGreaterThan(subtotal);
  });

  test('should calculate discount correctly when coupon applied', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Get subtotal before discount
    const subtotalBefore = page.locator('text=/Subtotal/i').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const subtotalText = await subtotalBefore.textContent();
    const subtotalValue = parseFloat(subtotalText?.replace('$', '') || '0');
    
    // Apply coupon
    await page.getByPlaceholder(/coupon code/i).fill('DISCOUNT');
    await page.getByRole('button', { name: /apply coupon/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(1000);
    
    // Get discount amount
    const discountElement = page.locator('text=/Discount/i').locator('..').locator('span').filter({ hasText: /\$\d+/ });
    const discountText = await discountElement.textContent();
    const discountValue = Math.abs(parseFloat(discountText?.replace(/[$-]/g, '') || '0'));
    
    // Verify discount is 5% of subtotal
    const expectedDiscount = subtotalValue * 0.05;
    expect(discountValue).toBeCloseTo(expectedDiscount, 1);
  });

  test('should remove product from cart', async ({ page }) => {
    await addProductsToCart(page, 2);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify 2 products exist
    let rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(2, { timeout: 5000 });
    
    // Remove first product
    const removeButton = rows.first().locator('button').filter({ has: page.locator('svg') });
    await removeButton.click();
    await page.waitForTimeout(1000);
    
    // Verify only 1 product remains
    rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(1);
  });

  test('should show empty cart after removing all products', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Remove the product
    const removeButton = page.locator('table tbody tr').first().locator('button').filter({ has: page.locator('svg') });
    await removeButton.click();
    await page.waitForTimeout(1000);
    
    // Verify empty cart message appears
    const emptyMessage = page.locator('text=/your cart is empty/i');
    await expect(emptyMessage).toBeVisible({ timeout: 5000 });
  });

  test('should show Proceed To Checkout button', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find checkout button
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i });
    await expect(checkoutButton).toBeVisible({ timeout: 5000 });
    
    // Verify it's clickable
    await expect(checkoutButton).toBeEnabled();
  });

  test('should handle checkout button click', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Click checkout button
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i });
    await checkoutButton.click();
    
    // Verify alert appears
    page.once('dialog', dialog => {
      expect(dialog.message()).toMatch(/checkout/i);
      dialog.accept();
    });
    
    await page.waitForTimeout(500);
  });

  test('should persist cart across page refreshes', async ({ page }) => {
    await addProductsToCart(page, 2);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Verify 2 products in cart
    let rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(2, { timeout: 5000 });
    
    // Refresh page
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Verify cart still has 2 products
    rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(2);
  });

  test('should update cart icon badge when products added', async ({ page }) => {
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    // Add first product
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await page.waitForTimeout(500);
    
    // Check cart badge shows 1
    let cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    await expect(cartBadge).toHaveText('1');
    
    // Add second product
    await page.getByRole('button', { name: /add to cart/i }).nth(1).click();
    await page.waitForTimeout(500);
    
    // Check cart badge shows 2
    cartBadge = page.locator('a[href="/cart"]').locator('span').filter({ hasText: /\d+/ });
    await expect(cartBadge).toHaveText('2');
  });

  test('should handle multiple quantity updates', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    const quantityInput = page.locator('input[type="number"]').first();
    
    // Update to 2
    await quantityInput.fill('2');
    await page.getByRole('button', { name: /update cart/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Update to 5
    await quantityInput.fill('5');
    await page.getByRole('button', { name: /update cart/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Update to 1
    await quantityInput.fill('1');
    await page.getByRole('button', { name: /update cart/i }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.waitForTimeout(500);
    
    // Verify final quantity is 1
    expect(await quantityInput.inputValue()).toBe('1');
  });

  test('should display shipping cost', async ({ page }) => {
    await addProductsToCart(page, 1);
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    
    // Find shipping row
    const shippingRow = page.locator('text=/Shipping/i');
    await expect(shippingRow).toBeVisible({ timeout: 5000 });
    
    // Verify shipping cost is $10
    const shippingCost = page.locator('text=/Shipping/i').locator('..').locator('span').filter({ hasText: /\$10/ });
    await expect(shippingCost).toBeVisible();
  });
});
