import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productApi, reviewApi } from '../lib/api';
import { Product, Review, ReviewStats } from '../types';
import { formatPrice, calcDiscount, formatDate } from '../lib/utils';
import { useCartStore, useWishlistStore, useAuthStore } from '../store';
import { wishlistApi } from '../lib/api';
import ProductCard from '../components/Product/ProductCard';
import {
  ShoppingCart, Heart, Shield, Truck, RefreshCw,
  Star, ChevronRight, Minus, Plus, Package, MessageSquare,
  CheckCircle, Award, Zap, ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

type TabType = 'specs' | 'description' | 'reviews';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  const { toggle, isInWishlist } = useWishlistStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<TabType>('description');

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productApi.getBySlug(slug).then(async (r) => {
      const p = r.data;
      setProduct(p);
      setSelectedImage(0);

      // Load related & reviews
      const [relRes, revRes, statsRes] = await Promise.all([
        p.category_id ? productApi.list({ category_id: p.category_id, limit: 6, page: 1 }) : Promise.resolve({ data: { items: [] } }),
        reviewApi.list({ product_id: p.id, limit: 10 }),
        reviewApi.stats(p.id),
      ]);
      setRelated((relRes.data.items || []).filter((r: Product) => r.id !== p.id).slice(0, 4));
      setReviews(revRes.data.items || []);
      setReviewStats(statsRes.data);
      if (user) {
        setHasReviewed((revRes.data.items || []).some((rv: Review) => rv.user_id === user.id));
      }
    }).catch(() => navigate('/products')).finally(() => setLoading(false));
  }, [slug, navigate, user]);

  const images = (() => {
    const imgs: string[] = [];
    if (product?.image_url) imgs.push(product.image_url);
    if (product?.images) {
      try {
        const extra = JSON.parse(product.images);
        if (Array.isArray(extra)) imgs.push(...extra);
      } catch {}
    }
    return imgs.length ? imgs : ['https://via.placeholder.com/500x500?text=No+Image'];
  })();

  const specs = (() => {
    if (!product?.specs) return null;
    try { return JSON.parse(product.specs) as Record<string, string>; } catch { return null; }
  })();

  const discount = calcDiscount(product?.price || 0, product?.original_price);
  const inWishlist = product ? isInWishlist(product.id) : false;

  const handleAddToCart = () => {
    if (!product) return;
    if (product.stock === 0) { toast.error('Sản phẩm đã hết hàng'); return; }
    addItem(product, quantity);
    toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    handleAddToCart();
    navigate('/cart');
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Vui lòng đăng nhập'); return; }
    if (!product) return;
    toggle(product.id);
    try {
      if (inWishlist) { await wishlistApi.remove(product.id); toast.success('Đã xóa khỏi yêu thích'); }
      else { await wishlistApi.add(product.id); toast.success('Đã thêm vào yêu thích!'); }
    } catch { toggle(product.id); }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) { toast.error('Vui lòng đăng nhập để đánh giá'); return; }
    setSubmittingReview(true);
    try {
      await reviewApi.create({ product_id: product.id, ...reviewForm });
      toast.success('Đã gửi đánh giá thành công!');
      setHasReviewed(true);
      // Reload reviews
      const [revRes, statsRes] = await Promise.all([
        reviewApi.list({ product_id: product.id, limit: 10 }),
        reviewApi.stats(product.id),
      ]);
      setReviews(revRes.data.items || []);
      setReviewStats(statsRes.data);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.error(e.response?.data?.detail || 'Gửi đánh giá thất bại');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-6 bg-gray-100 rounded animate-pulse" style={{ width: `${80 - i * 10}%` }} />)}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-[#6B8FC4] transition-colors">Trang chủ</Link>
          <ChevronRight size={14} />
          <Link to="/products" className="hover:text-[#6B8FC4] transition-colors">Sản phẩm</Link>
          {product.category && (
            <>
              <ChevronRight size={14} />
              <Link to={`/products?category_slug=${product.category.slug}`} className="hover:text-[#6B8FC4] transition-colors">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight size={14} />
          <span className="text-gray-800 line-clamp-1 max-w-xs">{product.name}</span>
        </nav>

        {/* Main product area */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
          {/* Image Gallery */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-4 sticky top-24">
              {/* Main image */}
              <div className="relative overflow-hidden rounded-xl bg-gray-50 mb-3 aspect-square">
                {discount > 0 && (
                  <div className="absolute top-3 left-3 z-10 bg-[#6B8FC4] text-white text-sm font-black px-2.5 py-1 rounded-lg">
                    -{discount}%
                  </div>
                )}
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500'; }}
                />
              </div>
              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-[#6B8FC4]' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-contain p-1"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/56'; }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product info */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl p-5">
              {/* Brand & category */}
              <div className="flex items-center gap-2 mb-2">
                {product.brand && (
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-medium">{product.brand}</span>
                )}
                {product.category && (
                  <Link to={`/products?category_slug=${product.category.slug}`} className="text-xs text-[#6B8FC4] hover:underline">
                    {product.category.name}
                  </Link>
                )}
              </div>

              <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 leading-snug">{product.name}</h1>

              {/* Rating + sold */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={14} className={i <= Math.round(reviewStats?.avg_rating || 4) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                  ))}
                  <span className="text-sm text-gray-600 ml-1">
                    {reviewStats?.avg_rating ? `${reviewStats.avg_rating}/5` : '4.5/5'}
                    <span className="text-gray-400 ml-1">({reviewStats?.total || 0} đánh giá)</span>
                  </span>
                </div>
                <span className="text-sm text-gray-500">Đã bán: <strong className="text-gray-800">{product.sold_count}</strong></span>
                <span className={`text-sm font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-[#6B8FC4]'}`}>
                  {product.stock > 0 ? `✓ Còn ${product.stock} sản phẩm` : '✗ Hết hàng'}
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-5">
                <span className="text-3xl font-black text-[#6B8FC4]">{formatPrice(product.price)}</span>
                {product.original_price && product.original_price > product.price && (
                  <div className="flex flex-col">
                    <span className="text-gray-400 line-through text-sm">{formatPrice(product.original_price)}</span>
                    <span className="text-green-600 text-xs font-semibold">Tiết kiệm {formatPrice(product.original_price - product.price)}</span>
                  </div>
                )}
              </div>

              {/* Quantity selector */}
              <div className="flex items-center gap-4 mb-5">
                <span className="text-sm text-gray-600 font-medium">Số lượng:</span>
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-sm text-gray-400">Tổng: <strong className="text-[#6B8FC4]">{formatPrice(product.price * quantity)}</strong></span>
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <button
                  onClick={handleBuyNow}
                  disabled={product.stock === 0}
                  className="flex-1 bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
                >
                  <Zap size={18} /> Mua Ngay
                </button>
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 border-2 border-[#6B8FC4] text-[#6B8FC4] hover:bg-blue-50 disabled:opacity-50 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
                >
                  <ShoppingCart size={18} /> Thêm Vào Giỏ
                </button>
              </div>

              {/* Wishlist */}
              <div className="flex gap-3">
                <button
                  onClick={handleWishlist}
                  className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl border transition-colors ${inWishlist ? 'border-[#6B8FC4] text-[#6B8FC4] bg-blue-50' : 'border-gray-200 text-gray-600 hover:border-[#6B8FC4]'}`}
                >
                  <Heart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
                  {inWishlist ? 'Đã yêu thích' : 'Yêu thích'}
                </button>
              </div>
            </div>

            {/* Guarantee badges */}
            <div className="bg-white rounded-2xl p-4 grid grid-cols-2 gap-3">
              {[
                { icon: Shield, label: 'Chính hãng 100%', sub: 'Cam kết chính hãng' },
                { icon: Truck, label: 'Giao nhanh 24h', sub: 'HN & HCM' },
                { icon: RefreshCw, label: 'Đổi trả 30 ngày', sub: 'Không cần lý do' },
                { icon: Award, label: 'Bảo hành chính hãng', sub: 'Tại trung tâm BH' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-[#6B8FC4]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{label}</p>
                    <p className="text-xs text-gray-400">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: Description / Specs / Reviews */}
        <div className="bg-white rounded-2xl overflow-hidden mb-6">
          <div className="flex border-b border-gray-100">
            {[
              { key: 'description', label: '📝 Mô tả', icon: Package },
              { key: 'specs', label: '⚙️ Thông số', icon: CheckCircle },
              { key: 'reviews', label: `⭐ Đánh giá (${reviewStats?.total || 0})`, icon: MessageSquare },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as TabType)}
                className={`px-5 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${activeTab === key ? 'border-b-2 border-[#6B8FC4] text-[#6B8FC4]' : 'text-gray-600 hover:text-gray-800'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Description tab */}
            {activeTab === 'description' && (
              <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
                {product.description ? (
                  <p className="whitespace-pre-wrap">{product.description}</p>
                ) : (
                  <p className="text-gray-400 italic">Chưa có mô tả cho sản phẩm này.</p>
                )}
              </div>
            )}

            {/* Specs tab */}
            {activeTab === 'specs' && (
              <div>
                {specs ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {Object.entries(specs).map(([key, value]) => (
                      <div key={key} className="flex border border-gray-100 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 w-40 flex-shrink-0">{key}</div>
                        <div className="px-4 py-2.5 text-sm text-gray-800 flex-1">{value}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 italic">Chưa có thông số kỹ thuật.</p>
                )}
              </div>
            )}

            {/* Reviews tab */}
            {activeTab === 'reviews' && (
              <div>
                {/* Rating summary */}
                {reviewStats && reviewStats.total > 0 && (
                  <div className="flex gap-8 mb-6 p-4 bg-gray-50 rounded-xl">
                    <div className="text-center">
                      <div className="text-5xl font-black text-[#6B8FC4]">{reviewStats.avg_rating}</div>
                      <div className="flex justify-center gap-0.5 mt-1">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} size={16} className={i <= Math.round(reviewStats.avg_rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                        ))}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{reviewStats.total} đánh giá</div>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {[5,4,3,2,1].map(star => {
                        const count = reviewStats.distribution[star] || 0;
                        const pct = reviewStats.total ? (count / reviewStats.total) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-2">
                            <span className="text-xs text-gray-600 w-4">{star}</span>
                            <Star size={10} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div className="bg-yellow-400 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-gray-400 w-6">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Review form */}
                {user && !hasReviewed && (
                  <form onSubmit={handleSubmitReview} className="mb-6 p-4 border border-gray-200 rounded-xl">
                    <h4 className="font-semibold text-gray-800 mb-3">Viết đánh giá của bạn</h4>
                    <div className="flex items-center gap-1 mb-3">
                      {[1,2,3,4,5].map(i => (
                        <button key={i} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: i }))}>
                          <Star size={24} className={i <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 fill-gray-300'} />
                        </button>
                      ))}
                      <span className="text-sm text-gray-500 ml-2">{['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Xuất sắc'][reviewForm.rating]}</span>
                    </div>
                    <input
                      type="text"
                      placeholder="Tiêu đề đánh giá (tùy chọn)"
                      value={reviewForm.title}
                      onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:border-[#6B8FC4]"
                    />
                    <textarea
                      placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      rows={3}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:border-[#6B8FC4] resize-none"
                    />
                    <button type="submit" disabled={submittingReview} className="bg-[#6B8FC4] hover:bg-[#5478b0] text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors disabled:opacity-60">
                      {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                    </button>
                  </form>
                )}

                {!user && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-xl text-sm text-gray-600 text-center">
                    <Link to="/login" className="text-[#6B8FC4] font-semibold hover:underline">Đăng nhập</Link> để viết đánh giá
                  </div>
                )}

                {/* Review list */}
                {reviews.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 text-[#6B8FC4] font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {review.user?.full_name?.[0] || 'U'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-semibold text-sm text-gray-800">{review.user?.full_name || 'Ẩn danh'}</span>
                              {review.is_verified_purchase && (
                                <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                  <CheckCircle size={10} /> Đã mua hàng
                                </span>
                              )}
                              <span className="text-xs text-gray-400">{formatDate(review.created_at)}</span>
                            </div>
                            <div className="flex gap-0.5 mb-1.5">
                              {[1,2,3,4,5].map(i => (
                                <Star key={i} size={12} className={i <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                              ))}
                            </div>
                            {review.title && <p className="font-medium text-sm text-gray-800 mb-1">{review.title}</p>}
                            {review.comment && <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-gray-800">Sản Phẩm Liên Quan</h3>
              {product.category && (
                <Link to={`/products?category_slug=${product.category.slug}`} className="text-[#6B8FC4] text-sm font-medium flex items-center gap-1 hover:underline">
                  Xem tất cả <ChevronRight size={14} />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}

        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#6B8FC4] transition-colors mb-8">
          <ArrowLeft size={16} /> Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
