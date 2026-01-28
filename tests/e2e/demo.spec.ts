import { test, expect } from '@playwright/test';

/**
 * 演示测试 - 展示完整购物流程的页面效果
 * 
 * 这个测试会慢速执行，让您可以清楚地看到每个步骤
 */

test.describe('购物流程演示 (慢速)', () => {
  
  // 设置较慢的操作速度，便于观察
  test.use({ 
    actionTimeout: 10000,
    navigationTimeout: 30000 
  });  
  // 设置更长的测试超时时间以容纳慢速演示
  test.setTimeout(120000); // 120秒
  test('完整购物流程演示', async ({ page }) => {
    console.log('🎬 开始演示...');
    
    // 步骤 1: 访问首页
    console.log('📍 步骤 1: 访问首页');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // 暂停2秒观察
    
    // 验证首页标题
    await expect(page).toHaveTitle(/OctoCAT/i);
    console.log('✅ 首页加载成功');
    
    // 步骤 2: 点击"Explore Products"按钮
    console.log('📍 步骤 2: 导航到产品页面');
    const exploreButton = page.getByRole('button', { name: /explore products/i });
    
    // 高亮按钮（通过添加边框）
    await exploreButton.evaluate(el => {
      el.style.border = '3px solid red';
    });
    await page.waitForTimeout(1000);
    
    await exploreButton.click();
    await page.waitForURL(/\/products/);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log('✅ 已进入产品页面');
    
    // 步骤 3: 浏览产品
    console.log('📍 步骤 3: 浏览产品列表');
    await page.waitForTimeout(3000); // 给用户时间查看产品
    
    // 尝试找到"Add to Cart"按钮
    // 首先检查页面上有什么按钮
    const allButtons = await page.locator('button').all();
    console.log(`🔍 页面上共有 ${allButtons.length} 个按钮`);
    
    // 打印前几个按钮的文本
    for (let i = 0; i < Math.min(5, allButtons.length); i++) {
      const text = await allButtons[i].textContent();
      console.log(`   按钮 ${i + 1}: "${text}"`);
    }
    
    // 查找包含 "Add" 或 "cart" 的按钮
    const addButtons = page.locator('button').filter({ 
      hasText: /add|cart/i 
    });
    const addButtonCount = await addButtons.count();
    
    if (addButtonCount > 0) {
      console.log(`✅ 找到 ${addButtonCount} 个添加按钮`);
      
      // 步骤 4: 添加第一个产品
      console.log('📍 步骤 4: 添加第一个产品到购物车');
      
      // 先找到第一个产品的增加数量按钮
      const firstIncreaseButton = page.locator('button').filter({ 
        hasText: '+' 
      }).first();
      
      // 高亮"+"按钮
      await firstIncreaseButton.evaluate(el => {
        el.style.border = '3px solid blue';
      });
      await page.waitForTimeout(1000);
      
      // 点击增加数量（使Add to Cart按钮变为可用状态）
      await firstIncreaseButton.click();
      await page.waitForTimeout(500);
      console.log('✅ 数量已增加到 1');
      
      // 现在点击"Add to Cart"按钮
      const firstAddButton = addButtons.first();
      
      // 高亮按钮
      await firstAddButton.evaluate(el => {
        el.style.border = '3px solid green';
        el.style.backgroundColor = 'lightgreen';
      });
      await page.waitForTimeout(1500);
      
      // 确保按钮已启用
      await expect(firstAddButton).toBeEnabled();
      await firstAddButton.click();
      await page.waitForTimeout(2000);
      console.log('✅ 第一个产品已添加');
      
      // 步骤 5: 添加第二个产品
      if (addButtonCount > 1) {
        console.log('📍 步骤 5: 添加第二个产品到购物车');
        
        // 找到第二个产品的增加数量按钮
        const secondIncreaseButton = page.locator('button').filter({ 
          hasText: '+' 
        }).nth(1);
        
        // 高亮"+"按钮
        await secondIncreaseButton.evaluate(el => {
          el.style.border = '3px solid blue';
        });
        await page.waitForTimeout(1000);
        
        // 点击增加数量
        await secondIncreaseButton.click();
        await page.waitForTimeout(500);
        console.log('✅ 第二个产品数量已增加到 1');
        
        // 现在点击第二个"Add to Cart"按钮
        const secondAddButton = addButtons.nth(1);
        
        await secondAddButton.evaluate(el => {
          el.style.border = '3px solid green';
          el.style.backgroundColor = 'lightgreen';
        });
        await page.waitForTimeout(1500);
        
        // 确保按钮已启用
        await expect(secondAddButton).toBeEnabled();
        await secondAddButton.click();
        await page.waitForTimeout(2000);
        console.log('✅ 第二个产品已添加');
      }
      
      // 步骤 6: 进入购物车
      console.log('📍 步骤 6: 进入购物车页面');
      const cartLink = page.locator('a[href="/cart"]').first();
      
      await cartLink.evaluate(el => {
        el.style.border = '3px solid blue';
      });
      await page.waitForTimeout(1500);
      
      await cartLink.click();
      await page.waitForURL(/\/cart/);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000); // 观察购物车页面
      console.log('✅ 已进入购物车页面');
      
      // 步骤 7: 检查购物车内容
      console.log('📍 步骤 7: 查看购物车内容');
      
      // 查找表格
      const table = page.locator('table');
      if (await table.isVisible({ timeout: 5000 })) {
        console.log('✅ 购物车表格显示正常');
        
        // 统计商品数量
        const rows = page.locator('table tbody tr');
        const rowCount = await rows.count();
        console.log(`📦 购物车中有 ${rowCount} 个商品`);
        
        // 步骤 8: 应用优惠券
        console.log('📍 步骤 8: 应用优惠券');
        const couponInput = page.getByPlaceholder(/coupon/i);
        
        if (await couponInput.isVisible({ timeout: 3000 })) {
          await couponInput.evaluate(el => {
            el.style.border = '3px solid orange';
          });
          await page.waitForTimeout(1000);
          
          await couponInput.fill('SAVE2025');
          await page.waitForTimeout(1500);
          
          // 在点击按钮前设置弹窗处理器
          page.once('dialog', dialog => {
            console.log(`💬 弹窗消息: ${dialog.message()}`);
            dialog.accept();
          });
          
          const applyButton = page.getByRole('button', { name: /apply coupon/i });
          await applyButton.click();
          
          await page.waitForTimeout(1500);
          console.log('✅ 优惠券已应用');
        }
        
        // 步骤 9: 查看订单汇总
        console.log('📍 步骤 9: 查看订单汇总');
        await page.waitForTimeout(2000);
        
        const orderSummary = page.locator('text=/Order Summ/i');
        if (await orderSummary.isVisible({ timeout: 3000 })) {
          await orderSummary.evaluate(el => {
            el.style.backgroundColor = 'yellow';
            el.style.padding = '10px';
          });
          await page.waitForTimeout(2000);
          console.log('✅ 订单汇总显示正常');
        }
        
        // 步骤 10: 结账
        console.log('📍 步骤 10: 进入结账流程');
        const checkoutButton = page.getByRole('button', { name: /proceed.*checkout/i });
        
        if (await checkoutButton.isVisible({ timeout: 3000 })) {
          await checkoutButton.evaluate(el => {
            el.style.border = '3px solid red';
            el.style.transform = 'scale(1.05)';
          });
          await page.waitForTimeout(2000);
          
          // 在点击按钮前设置弹窗处理器
          page.once('dialog', dialog => {
            console.log(`💬 结账提示: ${dialog.message()}`);
            dialog.accept();
          });
          
          await checkoutButton.click();
          await page.waitForTimeout(1500);
          console.log('✅ 结账流程已触发');
        }
      } else {
        // 空购物车情况
        console.log('ℹ️ 购物车为空或显示方式不同');
        const emptyMessage = page.locator('text=/empty/i');
        if (await emptyMessage.isVisible({ timeout: 2000 })) {
          console.log('📭 显示空购物车消息');
        }
      }
    } else {
      console.log('⚠️ 未找到"Add to Cart"按钮，页面结构可能不同');
      console.log('📸 正在截图当前页面...');
      await page.screenshot({ 
        path: 'tests/screenshots/products-page-debug.png', 
        fullPage: true 
      });
    }
    
    // 最终截图
    console.log('📸 保存最终截图');
    await page.screenshot({ 
      path: 'tests/screenshots/demo-final.png', 
      fullPage: true 
    });
    
    console.log('🎉 演示完成！');
  });

  test('仅浏览首页和产品页（快速演示）', async ({ page }) => {
    console.log('🎬 快速演示：浏览页面');
    
    // 访问首页
    console.log('1️⃣ 访问首页');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/screenshots/demo-home.png', fullPage: true });
    
    // 进入产品页
    console.log('2️⃣ 进入产品页面');
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/screenshots/demo-products.png', fullPage: true });
    
    // 进入购物车页
    console.log('3️⃣ 查看购物车页面');
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/screenshots/demo-cart.png', fullPage: true });
    
    console.log('✅ 快速演示完成！截图已保存');
  });
});
