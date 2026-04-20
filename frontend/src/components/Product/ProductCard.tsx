import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { Product } from '../../types';
import { formatPrice, calcDiscount } from '../../lib/utils';
import { useCartStore, useWishlistStore, useAuthStore } from '../../store';
import { wishlistApi } from '../../lib/api';
import toast from 'react-hot-toast';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCartStore();
  const { toggle, isInWishlist } = useWishlistStore();
  const { user } = useAuthStore();

  const discount = calcDiscount(product.price, product.original_price);
  const inWishlist = isInWishlist(product.id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Vui lòng đăng nhập để yêu thích sản phẩm'); return; }
    toggle(product.id);
    try {
      if (inWishlist) {
        await wishlistApi.remove(product.id);
        toast.success('Đã xóa khỏi yêu thích');
      } else {
        await wishlistApi.add(product.id);
        toast.success('Đã thêm vào yêu thích!');
      }
    } catch {
      toggle(product.id); // revert on error
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) { toast.error('Sản phẩm đã hết hàng'); return; }
    addItem(product);
    toast.success('Đã thêm vào giỏ hàng!');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 hover:border-[#6B8FC4] hover:shadow-lg transition-all duration-200 group overflow-hidden relative flex flex-col">
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {discount > 0 && (
          <span className="bg-[#6B8FC4] text-white text-xs font-bold px-2 py-0.5 rounded">-{discount}%</span>
        )}
        {product.is_featured && (
          <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded">HOT</span>
        )}
        {product.stock === 0 && (
          <span className="bg-gray-500 text-white text-xs font-bold px-2 py-0.5 rounded">Hết hàng</span>
        )}
      </div>

      {/* Action buttons */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleWishlist}
          title={inWishlist ? 'Xóa yêu thích' : 'Thêm yêu thích'}
          className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${inWishlist ? 'bg-[#6B8FC4] text-white' : 'bg-white text-gray-600 hover:bg-[#6B8FC4] hover:text-white'}`}
        >
          <Heart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
        <Link
          to={`/products/${product.slug}`}
          title="Xem nhanh"
          className="w-8 h-8 rounded-full bg-white text-gray-600 hover:bg-gray-700 hover:text-white flex items-center justify-center shadow-md transition-colors"
        >
          <Eye size={14} />
        </Link>
      </div>

      {/* Image */}
      <Link to={`/products/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-gray-50 pt-[70%]">
          <img
            src={product.image_url || 'https://via.placeholder.com/300x300?text=No+Image'}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x300?text=No+Image'; }}
          />
        </div>
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        {/* Brand */}
        {product.brand && (
          <span className="text-xs text-gray-400 mb-1">{product.brand}</span>
        )}

        {/* Name */}
        <Link to={`/products/${product.slug}`} className="block mb-2 flex-1">
          <h3 className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug hover:text-[#6B8FC4] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating stars (placeholder) */}
        <div className="flex items-center gap-1 mb-2">
          {[1,2,3,4,5].map(i => (
            <Star key={i} size={11} className={i <= 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
          ))}
          <span className="text-xs text-gray-400 ml-1">({product.sold_count})</span>
        </div>

        {/* Price */}
        <div className="mb-2">
          <span className="text-base font-bold text-[#6B8FC4]">{formatPrice(product.price)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-gray-400 line-through ml-2">{formatPrice(product.original_price)}</span>
          )}
        </div>

        {/* Stock indicator */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-xs text-orange-600 mb-2 font-medium">⚠ Chỉ còn {product.stock} sản phẩm</p>
        )}

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
            product.stock === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-[#6B8FC4] hover:bg-[#5478b0] text-white active:scale-95'
          }`}
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
        </button>
      </div>
    </div>
  );
}
