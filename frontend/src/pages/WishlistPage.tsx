import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { useWishlistStore, useCartStore, useAuthStore } from '../store';
import { wishlistApi } from '../lib/api';
import { WishlistItem } from '../types';
import { formatPrice } from '../lib/utils';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { user } = useAuthStore();
  const { productIds, toggle } = useWishlistStore();
  const { addItem } = useCartStore();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const res = await wishlistApi.get();
      setItems(res.data || []);
    } catch {
      // fallback: show nothing
    } finally { setLoading(false); }
  };

  useEffect(() => { loadWishlist(); }, [user]);

  const handleRemove = async (productId: number) => {
    toggle(productId);
    try {
      await wishlistApi.remove(productId);
      setItems(prev => prev.filter(i => i.product_id !== productId));
      toast.success('Đã xóa khỏi yêu thích');
    } catch { toggle(productId); }
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (!item.product) return;
    addItem(item.product);
    toast.success('Đã thêm vào giỏ hàng!');
  };

  if (!user) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <Heart size={64} className="mx-auto mb-4 text-gray-300" />
      <h2 className="text-xl font-bold text-gray-700 mb-2">Vui lòng đăng nhập</h2>
      <p className="text-gray-500 mb-6">Đăng nhập để xem danh sách yêu thích của bạn</p>
      <Link to="/login" className="bg-[#6B8FC4] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#5478b0]">
        Đăng nhập
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Heart size={24} className="text-[#6B8FC4]" />
        <h1 className="text-2xl font-black text-gray-800">Sản Phẩm Yêu Thích</h1>
        <span className="bg-blue-100 text-[#6B8FC4] text-sm font-semibold px-3 py-0.5 rounded-full">
          {items.length} sản phẩm
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-xl h-72 animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl">
          <Heart size={64} className="mx-auto mb-4 text-gray-200" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Chưa có sản phẩm yêu thích</h3>
          <p className="text-gray-400 mb-6">Nhấn vào ♡ trên sản phẩm để thêm vào danh sách yêu thích</p>
          <Link to="/products" className="bg-[#6B8FC4] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#5478b0]">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-100 hover:border-[#6B8FC4] hover:shadow-md transition-all overflow-hidden group">
              {/* Product image */}
              <Link to={`/products/${item.product?.slug}`} className="block relative overflow-hidden bg-gray-50 pt-[70%]">
                <img
                  src={item.product?.image_url || 'https://via.placeholder.com/300'}
                  alt={item.product?.name}
                  className="absolute inset-0 w-full h-full object-contain p-3 group-hover:scale-105 transition-transform"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300'; }}
                />
                <button
                  onClick={() => handleRemove(item.product_id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white/90 hover:bg-blue-100 text-[#6B8FC4] rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </Link>

              <div className="p-3">
                {item.product?.brand && <p className="text-xs text-gray-400 mb-1">{item.product.brand}</p>}
                <Link to={`/products/${item.product?.slug}`} className="block">
                  <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 hover:text-[#6B8FC4] leading-snug">
                    {item.product?.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base font-bold text-[#6B8FC4]">{formatPrice(item.product?.price || 0)}</span>
                  {item.product?.original_price && item.product.original_price > (item.product.price || 0) && (
                    <span className="text-xs text-gray-400 line-through">{formatPrice(item.product.original_price)}</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={!item.product || item.product.stock === 0}
                    className="flex-1 bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1"
                  >
                    <ShoppingCart size={13} />
                    {item.product?.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                  </button>
                  <button
                    onClick={() => handleRemove(item.product_id)}
                    className="w-9 h-9 border border-gray-200 hover:border-[#6B8FC4] rounded-lg flex items-center justify-center text-gray-400 hover:text-[#6B8FC4] flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
