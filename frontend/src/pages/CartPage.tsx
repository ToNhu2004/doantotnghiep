import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store';
import { formatPrice } from '../lib/utils';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore();
  const navigate = useNavigate();

  // Track which product IDs are checked
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set());

  const toggleCheck = (productId: number) => {
    setCheckedIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (checkedIds.size === items.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(items.map(i => i.product.id)));
    }
  };

  const selectedItems = items.filter(i => checkedIds.has(i.product.id));
  const selectedTotal = selectedItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const allChecked = items.length > 0 && checkedIds.size === items.length;

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    navigate('/checkout', { state: { selectedIds: Array.from(checkedIds) } });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto mb-4 text-gray-300" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Giỏ hàng trống</h2>
        <p className="text-gray-500 mb-6">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
        <Link to="/products" className="btn-primary">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Giỏ hàng ({items.length} sản phẩm)</h1>
        <button onClick={clearCart} className="text-[#6B8FC4] hover:text-[#5478b0] text-sm flex items-center gap-1">
          <Trash2 size={16} /> Xóa tất cả
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-3">
          {/* Select all row */}
          <div className="card px-4 py-3 flex items-center gap-3 bg-gray-50">
            <input
              type="checkbox"
              id="select-all"
              checked={allChecked}
              onChange={toggleAll}
              className="w-4 h-4 accent-[#6B8FC4] cursor-pointer"
            />
            <label htmlFor="select-all" className="text-sm font-medium text-gray-700 cursor-pointer select-none">
              Chọn tất cả ({items.length} sản phẩm)
            </label>
          </div>

          {items.map(({ product, quantity }) => {
            const isChecked = checkedIds.has(product.id);
            return (
              <div
                key={product.id}
                className={`card p-4 flex gap-4 transition-all ${isChecked ? 'ring-2 ring-[#6B8FC4] bg-blue-50/30' : ''}`}
              >
                {/* Checkbox */}
                <div className="flex items-center flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCheck(product.id)}
                    className="w-4 h-4 accent-[#6B8FC4] cursor-pointer"
                  />
                </div>

                <Link to={`/products/${product.slug}`} className="flex-shrink-0">
                  <img
                    src={product.image_url || 'https://via.placeholder.com/80'}
                    alt={product.name}
                    className="w-20 h-20 object-contain bg-gray-50 rounded-lg"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80'; }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${product.slug}`} className="text-sm font-medium text-gray-800 hover:text-[#6B8FC4] line-clamp-2">{product.name}</Link>
                  <p className="text-xs text-gray-500 mt-1">{product.brand}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(product.id, quantity - 1)} className="px-2.5 py-1 hover:bg-gray-100 text-lg">−</button>
                      <span className="px-3 py-1 text-sm font-semibold min-w-8 text-center">{quantity}</span>
                      <button onClick={() => updateQuantity(product.id, Math.min(product.stock, quantity + 1))} className="px-2.5 py-1 hover:bg-gray-100 text-lg">+</button>
                    </div>
                    <div className="text-right">
                      <div className="text-[#6B8FC4] font-bold">{formatPrice(product.price * quantity)}</div>
                      {quantity > 1 && <div className="text-xs text-gray-400">{formatPrice(product.price)}/cái</div>}
                    </div>
                    <button onClick={() => removeItem(product.id)} className="text-gray-400 hover:text-[#6B8FC4] ml-2">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Tóm tắt đơn hàng</h3>

            {selectedItems.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <ShoppingCart size={40} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">Chọn sản phẩm để thanh toán</p>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                {selectedItems.map(({ product, quantity }) => (
                  <div key={product.id} className="flex justify-between text-gray-600">
                    <span className="line-clamp-1 flex-1 mr-2">{product.name} ×{quantity}</span>
                    <span className="flex-shrink-0 font-medium">{formatPrice(product.price * quantity)}</span>
                  </div>
                ))}
                <hr className="border-gray-200" />
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span className="text-green-600 font-medium">Miễn phí</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg font-bold text-gray-800">
                  <span>Tổng cộng</span>
                  <span className="text-[#6B8FC4]">{formatPrice(selectedTotal)}</span>
                </div>
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={selectedItems.length === 0}
              className="btn-primary w-full justify-center mt-4 py-3 text-base disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Thanh toán {selectedItems.length > 0 ? `(${selectedItems.length})` : ''} →
            </button>
            <Link to="/products" className="flex items-center justify-center gap-2 mt-3 text-sm text-gray-600 hover:text-[#6B8FC4]">
              <ArrowLeft size={16} /> Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
