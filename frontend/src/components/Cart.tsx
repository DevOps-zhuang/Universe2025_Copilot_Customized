import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();
  const { darkMode } = useTheme();
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [quantities, setQuantities] = useState<{ [key: number]: number }>(
    items.reduce((acc, item) => ({ ...acc, [item.productId]: item.quantity }), {})
  );

  const handleQuantityInputChange = (productId: number, value: string) => {
    const numValue = parseInt(value) || 0;
    setQuantities({ ...quantities, [productId]: numValue });
  };

  const handleApplyCoupon = () => {
    // 简单的优惠券逻辑：输入任何内容都给5%折扣
    if (couponCode.trim()) {
      setAppliedDiscount(0.05); // 5%折扣
      alert('Coupon applied! 5% discount added.');
    }
  };

  const handleUpdateCart = () => {
    // 更新所有商品数量
    Object.entries(quantities).forEach(([productId, quantity]) => {
      const numId = parseInt(productId);
      if (quantity < 1) {
        removeFromCart(numId);
      } else {
        updateQuantity(numId, quantity);
      }
    });
    alert('Cart updated successfully!');
  };

  const handleCheckout = () => {
    // TODO: Implement checkout functionality
    alert('Checkout functionality coming soon!');
  };


  // 计算汇总数据
  const subtotal = getTotalPrice();
  const discountAmount = subtotal * appliedDiscount;
  const shipping = 10; // 固定运费
  const grandTotal = subtotal - discountAmount + shipping;

  if (items.length === 0) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 px-4 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto py-16 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`mx-auto h-24 w-24 ${darkMode ? 'text-gray-600' : 'text-gray-400'} mb-4`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-4 transition-colors duration-300`}>
            Your cart is empty
          </h2>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-8 transition-colors duration-300`}>
            Add some awesome products to get started!
          </p>
          <Link
            to="/products"
            className="inline-block bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a2332] pt-20 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 购物车表格 - 占据2列 */}
          <div className="lg:col-span-2">
            <div className="bg-[#0f1419] rounded-lg overflow-hidden">
              {/* 表格 */}
              <table className="w-full">
                <thead className="bg-[#1a2332] border-b border-gray-700">
                  <tr>
                    <th className="px-4 py-4 text-left text-sm font-semibold text-gray-300">S. No.</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold text-gray-300">Product Image</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold text-gray-300">Product Name</th>
                    <th className="px-4 py-4 text-right text-sm font-semibold text-gray-300">Unit Price</th>
                    <th className="px-4 py-4 text-center text-sm font-semibold text-gray-300">Quantity</th>
                    <th className="px-4 py-4 text-right text-sm font-semibold text-gray-300">Total</th>
                    <th className="px-4 py-4 text-center text-sm font-semibold text-gray-300">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {items.map((item, index) => {
                    const discountedPrice = item.discount
                      ? item.price * (1 - item.discount)
                      : item.price;
                    const currentQuantity = quantities[item.productId] || item.quantity;
                    const itemTotal = discountedPrice * currentQuantity;

                    return (
                      <tr key={item.productId} className="hover:bg-gray-900/50">
                        <td className="px-4 py-6 text-gray-300">{index + 1}</td>
                        <td className="px-4 py-6">
                          <div className="w-20 h-20 bg-gradient-to-br from-blue-900 to-blue-700 rounded flex items-center justify-center overflow-hidden">
                            <img
                              src={`/${item.imgName}`}
                              alt={item.name}
                              className="max-w-full max-h-full object-contain"
                              onError={(e) => {
                                // 如果图片加载失败，显示占位符
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-6">
                          <span className="text-white font-medium">{item.name}</span>
                        </td>
                        <td className="px-4 py-6 text-right text-white font-medium">
                          ${discountedPrice.toFixed(0)}
                        </td>
                        <td className="px-4 py-6">
                          <div className="flex justify-center">
                            <input
                              type="number"
                              min="1"
                              value={currentQuantity}
                              onChange={(e) => handleQuantityInputChange(item.productId, e.target.value)}
                              className="w-16 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-center text-white focus:outline-none focus:border-gray-600"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-6 text-right text-white font-semibold">
                          ${itemTotal.toFixed(0)}
                        </td>
                        <td className="px-4 py-6">
                          <div className="flex justify-center">
                            <button
                              onClick={() => {
                                removeFromCart(item.productId);
                                const newQuantities = { ...quantities };
                                delete newQuantities[item.productId];
                                setQuantities(newQuantities);
                              }}
                              className="text-green-500 hover:text-green-400 transition-colors p-2"
                              aria-label="Remove item"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* 底部操作区 */}
              <div className="bg-[#0f1419] px-4 py-6 border-t border-gray-800">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-gray-600 w-full sm:w-64"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded font-medium transition-colors whitespace-nowrap"
                    >
                      Apply Coupon
                    </button>
                  </div>
                  <button
                    onClick={handleUpdateCart}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded font-medium transition-colors w-full sm:w-auto"
                  >
                    Update Cart
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 订单汇总 - 占据1列 */}
          <div className="lg:col-span-1">
            <div className="bg-[#0f1419] rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-white mb-6">Order Summery</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center py-3 border-b border-gray-800">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-white font-semibold text-lg">${subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-800">
                  <span className="text-gray-400">Discount({Math.round(appliedDiscount * 100)}%)</span>
                  <span className="text-white font-semibold text-lg">-${discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-800">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white font-semibold text-lg">${shipping}</span>
                </div>
                <div className="flex justify-between items-center py-4">
                  <span className="text-gray-400">Grand Total</span>
                  <span className="text-white font-bold text-xl">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-4 rounded-lg font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Proceed To Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
