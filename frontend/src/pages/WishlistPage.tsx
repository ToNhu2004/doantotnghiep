import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { useWishlistStore, useCartStore, useAuthStore } from "../store";
import { wishlistApi } from "../lib/api";
import { WishlistItem } from "../types";
import { formatPrice } from "../lib/utils";
import toast from "react-hot-toast";

const FALLBACK_IMAGE =
  "data:image/jpeg;base64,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";

export default function WishlistPage() {
  const { user } = useAuthStore();
  const { toggle, setWishlist } = useWishlistStore();
  const { addItem } = useCartStore();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }
    try {
      const res = await wishlistApi.get();
      const rows: WishlistItem[] = Array.isArray(res.data) ? res.data : [];
      setItems(rows);
      setWishlist([...new Set(rows.map((i) => i.product_id))]);
    } catch {
      // fallback: show nothing
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, [user]);

  const handleRemove = async (productId: number) => {
    toggle(productId);
    try {
      await wishlistApi.remove(productId);
      setItems((prev) => prev.filter((i) => i.product_id !== productId));
      toast.success("Đã xóa khỏi yêu thích");
    } catch {
      toggle(productId);
    }
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (!item.product) return;
    addItem(item.product);
    toast.success("Đã thêm vào giỏ hàng!");
  };

  if (!user)
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Heart size={64} className="mx-auto mb-4 text-gray-300" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">
          Vui lòng đăng nhập
        </h2>
        <p className="text-gray-500 mb-6">
          Đăng nhập để xem danh sách yêu thích của bạn
        </p>
        <Link
          to="/login"
          className="bg-[#6B8FC4] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#5478b0]"
        >
          Đăng nhập
        </Link>
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Heart size={24} className="text-[#6B8FC4]" />
        <h1 className="text-2xl font-black text-gray-800">
          Sản Phẩm Yêu Thích
        </h1>
        <span className="bg-blue-100 text-[#6B8FC4] text-sm font-semibold px-3 py-0.5 rounded-full">
          {items.length} sản phẩm
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-72 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl">
          <Heart size={64} className="mx-auto mb-4 text-gray-200" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            Chưa có sản phẩm yêu thích
          </h3>
          <p className="text-gray-400 mb-6">
            Nhấn vào ♡ trên sản phẩm để thêm vào danh sách yêu thích
          </p>
          <Link
            to="/products"
            className="bg-[#6B8FC4] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#5478b0]"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-100 hover:border-[#6B8FC4] hover:shadow-md transition-all overflow-hidden group"
            >
              {/* Product image */}
              <Link
                to={`/products/${item.product?.slug}`}
                className="block relative overflow-hidden bg-gray-50 pt-[70%]"
              >
                <img
                  src={item.product?.image_url || FALLBACK_IMAGE}
                  alt={item.product?.name}
                  className="absolute inset-0 w-full h-full object-contain p-3 group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                />
                <button
                  onClick={() => handleRemove(item.product_id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white/90 hover:bg-blue-100 text-[#6B8FC4] rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </Link>

              <div className="p-3">
                {item.product?.brand && (
                  <p className="text-xs text-gray-400 mb-1">
                    {item.product.brand}
                  </p>
                )}
                <Link to={`/products/${item.product?.slug}`} className="block">
                  <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 hover:text-[#6B8FC4] leading-snug">
                    {item.product?.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base font-bold text-[#6B8FC4]">
                    {formatPrice(item.product?.price || 0)}
                  </span>
                  {item.product?.original_price &&
                    item.product.original_price > (item.product.price || 0) && (
                      <span className="text-xs text-gray-400 line-through">
                        {formatPrice(item.product.original_price)}
                      </span>
                    )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={!item.product || item.product.stock === 0}
                    className="flex-1 bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1"
                  >
                    <ShoppingCart size={13} />
                    {item.product?.stock === 0 ? "Hết hàng" : "Thêm vào giỏ"}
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
