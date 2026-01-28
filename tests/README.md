# E2E 自动化测试文档

## 📋 概述

本项目使用 **Playwright** 实现端到端（E2E）自动化测试，覆盖 OctoCAT Supply 电商平台的核心功能。

---

## 🎯 测试覆盖范围

### 1. **购物流程测试** ([shopping-journey.spec.ts](./e2e/shopping-journey.spec.ts))

完整的用户购物旅程测试：

- ✅ 首页展示
- ✅ 导航到产品页面
- ✅ 浏览产品列表
- ✅ 添加单个产品到购物车
- ✅ 添加多个产品到购物车
- ✅ 查看购物车
- ✅ 更新产品数量
- ✅ 应用优惠券
- ✅ 查看订单汇总
- ✅ 删除购物车商品
- ✅ 进入结账流程
- ✅ **完整端到端测试**（从首页到结账）

**测试数量**: 11 个测试用例

---

### 2. **产品浏览测试** ([product-browsing.spec.ts](./e2e/product-browsing.spec.ts))

产品发现和浏览功能：

- ✅ 显示所有产品
- ✅ 显示产品信息（名称、价格、图片）
- ✅ 显示折扣标识
- ✅ 按名称添加特定产品
- ✅ 首页和产品页面导航
- ✅ 产品图片加载
- ✅ 网格布局显示
- ✅ 购物车状态持久化
- ✅ 快速添加多次到购物车
- ✅ 连续添加不同产品
- ✅ 价格格式验证

**测试数量**: 13 个测试用例

---

### 3. **购物车功能测试** ([cart-functionality.spec.ts](./e2e/cart-functionality.spec.ts))

购物车核心功能：

- ✅ 空购物车提示
- ✅ 购物车表格显示
- ✅ 产品信息显示（序号、图片、名称、价格、数量、总计）
- ✅ 数量更新
- ✅ 优惠券应用
- ✅ 订单汇总计算
- ✅ 折扣计算（5%）
- ✅ 删除单个产品
- ✅ 删除所有产品
- ✅ "Proceed To Checkout" 按钮
- ✅ 结账按钮点击
- ✅ 购物车持久化（页面刷新）
- ✅ 购物车图标徽章更新
- ✅ 多次数量更新
- ✅ 运费显示（$10）

**测试数量**: 17 个测试用例

---

## 📊 测试统计

| 指标 | 数值 |
|------|------|
| **总测试文件** | 3 个 |
| **总测试用例** | 41 个 |
| **覆盖的核心流程** | 购物、浏览、支付 |
| **截图生成** | 自动生成 |
| **测试浏览器** | Chromium |

---

## 🚀 运行测试

### 前置条件

1. **确保服务已启动**:
   ```bash
   npm run dev
   ```
   这会启动：
   - API 服务器: http://localhost:3000
   - 前端服务器: http://localhost:5137

2. **安装 Playwright 浏览器**（首次运行）:
   ```bash
   npm run playwright:install
   ```

---

### 执行测试命令

#### 1. **运行所有 E2E 测试**
```bash
npm run test:e2e
```

#### 2. **使用 UI 模式运行**（推荐！）
```bash
npm run test:e2e:ui
```
- 提供交互式 UI
- 可以选择运行特定测试
- 实时查看测试执行
- 时间旅行调试

#### 3. **有头模式运行**（查看浏览器操作）
```bash
npm run test:e2e:headed
```
- 打开真实浏览器窗口
- 可以看到每个操作步骤

#### 4. **调试模式**
```bash
npm run test:e2e:debug
```
- 逐步执行测试
- 设置断点
- 检查页面状态

#### 5. **运行特定测试文件**
```bash
# 只运行购物流程测试
npx playwright test shopping-journey

# 只运行购物车测试
npx playwright test cart-functionality

# 只运行产品浏览测试
npx playwright test product-browsing
```

#### 6. **运行特定测试用例**
```bash
# 运行包含特定关键词的测试
npx playwright test -g "complete shopping journey"
```

---

## 📁 测试文件结构

```
tests/
├── e2e/
│   ├── shopping-journey.spec.ts      # 完整购物流程
│   ├── product-browsing.spec.ts      # 产品浏览
│   └── cart-functionality.spec.ts    # 购物车功能
└── screenshots/                       # 自动生成的截图
    ├── products-page.png
    ├── cart-page.png
    ├── complete-journey.png
    ├── empty-cart.png
    ├── coupon-applied.png
    └── ...
```

---

## 📸 自动生成的截图

测试执行时会自动生成截图，保存在 `tests/screenshots/` 目录：

- `products-page.png` - 产品列表页
- `cart-page.png` - 购物车页面
- `complete-journey.png` - 完整流程截图
- `empty-cart.png` - 空购物车
- `coupon-applied.png` - 应用优惠券后
- `all-products.png` - 所有产品展示
- `discounted-product.png` - 折扣产品
- `product-grid.png` - 网格布局
- `multiple-products-cart.png` - 多产品购物车

---

## 📊 测试报告

### HTML 报告

测试完成后，自动生成 HTML 报告：

```bash
# 查看测试报告
npx playwright show-report
```

报告包含：
- ✅ 测试通过/失败统计
- ⏱️ 执行时间
- 📸 失败时的截图
- 🎥 失败时的视频录制
- 🔍 详细的错误堆栈

---

## 🎬 测试示例

### 完整购物流程测试

```typescript
test('complete shopping journey - end to end', async ({ page }) => {
  // 1. 访问首页
  await page.goto('/');
  
  // 2. 导航到产品页
  await page.getByRole('button', { name: /explore products/i }).click();
  
  // 3. 添加两个产品
  await page.getByRole('button', { name: /add to cart/i }).first().click();
  await page.getByRole('button', { name: /add to cart/i }).nth(1).click();
  
  // 4. 进入购物车
  await page.getByRole('link', { name: /cart/i }).click();
  
  // 5. 更新数量
  await page.locator('input[type="number"]').first().fill('2');
  await page.getByRole('button', { name: /update cart/i }).click();
  
  // 6. 应用优惠券
  await page.getByPlaceholder(/coupon code/i).fill('DISCOUNT2025');
  await page.getByRole('button', { name: /apply coupon/i }).click();
  
  // 7. 结账
  await page.getByRole('button', { name: /proceed to checkout/i }).click();
  
  // ✅ 测试完成！
});
```

---

## 🔧 配置文件

### playwright.config.ts

关键配置：
- **baseURL**: `http://localhost:5137`
- **浏览器**: Chromium
- **并行执行**: 禁用（保证测试顺序）
- **重试**: CI 环境重试 2 次
- **截图**: 失败时自动截图
- **视频**: 失败时录制
- **自动启动服务器**: API + Frontend

---

## 🐛 调试技巧

### 1. **使用 UI 模式**
```bash
npm run test:e2e:ui
```
最直观的调试方式！

### 2. **查看浏览器操作**
```bash
npm run test:e2e:headed
```

### 3. **添加调试断点**
```typescript
test('my test', async ({ page }) => {
  await page.goto('/');
  await page.pause(); // ⏸️ 暂停在这里
});
```

### 4. **查看测试追踪**
```bash
npx playwright show-trace trace.zip
```

---

## ✅ 最佳实践

1. **每次测试前重置状态** - 使用 `beforeEach` 钩子
2. **使用语义化选择器** - 优先使用 `getByRole`, `getByText`
3. **等待元素可见** - 使用 `expect().toBeVisible()`
4. **截图重要步骤** - 便于后续审查
5. **测试独立性** - 每个测试应该能单独运行
6. **有意义的测试名称** - 清晰描述测试目的

---

## 🎯 CI/CD 集成

将测试集成到 GitHub Actions：

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run playwright:install
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 📈 未来增强

- [ ] 添加性能测试（Page Load Time）
- [ ] 添加可访问性测试（Accessibility）
- [ ] 添加移动端测试（Mobile Viewport）
- [ ] 添加视觉回归测试（Visual Regression）
- [ ] 添加 API 拦截测试（Mock API）
- [ ] 添加多浏览器测试（Firefox, Safari）

---

## 🆘 常见问题

### Q: 测试失败："Timeout waiting for element"
**A**: 确保 API 和前端服务都在运行。运行 `npm run dev` 启动服务。

### Q: 如何只运行一个测试？
**A**: 使用 `test.only()` 或运行 `npx playwright test -g "测试名称"`

### Q: 如何查看失败的截图？
**A**: 失败的截图保存在 `test-results/` 目录，或使用 `npx playwright show-report` 查看。

### Q: 测试太慢怎么办？
**A**: 使用 `--workers` 参数增加并发数，或使用 `--shard` 分片运行。

---

## 📞 支持

如有问题，请：
1. 查看 [Playwright 文档](https://playwright.dev/)
2. 检查测试日志
3. 使用 UI 模式调试
4. 查看生成的截图和视频

---

**测试愉快！🎭**
