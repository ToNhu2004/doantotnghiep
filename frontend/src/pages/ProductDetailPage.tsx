import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { productApi, reviewApi } from "../lib/api";
import { Product, Review, ReviewStats } from "../types";
import { formatPrice, calcDiscount, formatDate } from "../lib/utils";
import { useCartStore, useWishlistStore, useAuthStore } from "../store";
import { wishlistApi } from "../lib/api";
import ProductCard from "../components/Product/ProductCard";
import {
  ShoppingCart,
  Heart,
  Shield,
  Truck,
  RefreshCw,
  Star,
  ChevronRight,
  Minus,
  Plus,
  Package,
  MessageSquare,
  CheckCircle,
  Award,
  Zap,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";

type TabType = "specs" | "description" | "reviews";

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
  const [activeTab, setActiveTab] = useState<TabType>("description");

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productApi
      .getBySlug(slug)
      .then(async (r) => {
        const p = r.data;
        setProduct(p);
        setSelectedImage(0);

        // Load related & reviews
        const [relRes, revRes, statsRes] = await Promise.all([
          p.category_id
            ? productApi.list({ category_id: p.category_id, limit: 6, page: 1 })
            : Promise.resolve({ data: { items: [] } }),
          reviewApi.list({ product_id: p.id, limit: 10 }),
          reviewApi.stats(p.id),
        ]);
        setRelated(
          (relRes.data.items || [])
            .filter((r: Product) => r.id !== p.id)
            .slice(0, 4),
        );
        setReviews(revRes.data.items || []);
        setReviewStats(statsRes.data);
        if (user) {
          setHasReviewed(
            (revRes.data.items || []).some(
              (rv: Review) => rv.user_id === user.id,
            ),
          );
        }
      })
      .catch(() => navigate("/products"))
      .finally(() => setLoading(false));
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
    return imgs.length
      ? imgs
      : [
          "data:image/jpeg;base64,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",
        ];
  })();

  const specs = (() => {
    if (!product?.specs) return null;
    try {
      return JSON.parse(product.specs) as Record<string, string>;
    } catch {
      return null;
    }
  })();

  const discount = calcDiscount(product?.price || 0, product?.original_price);
  const inWishlist = product ? isInWishlist(product.id) : false;

  const handleAddToCart = () => {
    if (!product) return;
    if (product.stock === 0) {
      toast.error("Sản phẩm đã hết hàng");
      return;
    }
    addItem(product, quantity);
    toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    handleAddToCart();
    navigate("/cart");
  };

  const handleWishlist = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập");
      return;
    }
    if (!product) return;
    toggle(product.id);
    try {
      if (inWishlist) {
        await wishlistApi.remove(product.id);
        toast.success("Đã xóa khỏi yêu thích");
      } else {
        await wishlistApi.add(product.id);
        toast.success("Đã thêm vào yêu thích!");
      }
    } catch {
      toggle(product.id);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) {
      toast.error("Vui lòng đăng nhập để đánh giá");
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewApi.create({ product_id: product.id, ...reviewForm });
      toast.success("Đã gửi đánh giá thành công!");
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
      toast.error(e.response?.data?.detail || "Gửi đánh giá thất bại");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading)
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-6 bg-gray-100 rounded animate-pulse"
                style={{ width: `${80 - i * 10}%` }}
              />
            ))}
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
          <Link to="/" className="hover:text-[#6B8FC4] transition-colors">
            Trang chủ
          </Link>
          <ChevronRight size={14} />
          <Link
            to="/products"
            className="hover:text-[#6B8FC4] transition-colors"
          >
            Sản phẩm
          </Link>
          {product.category && (
            <>
              <ChevronRight size={14} />
              <Link
                to={`/products?category_slug=${product.category.slug}`}
                className="hover:text-[#6B8FC4] transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight size={14} />
          <span className="text-gray-800 line-clamp-1 max-w-xs">
            {product.name}
          </span>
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
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "data:image/jpeg;base64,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";
                  }}
                />
              </div>
              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? "border-[#6B8FC4]" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-contain p-1"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://via.placeholder.com/56";
                        }}
                      />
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
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-medium">
                    {product.brand}
                  </span>
                )}
                {product.category && (
                  <Link
                    to={`/products?category_slug=${product.category.slug}`}
                    className="text-xs text-[#6B8FC4] hover:underline"
                  >
                    {product.category.name}
                  </Link>
                )}
              </div>

              <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 leading-snug">
                {product.name}
              </h1>

              {/* Rating + sold */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={14}
                      className={
                        i <= Math.round(reviewStats?.avg_rating || 4)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-200 fill-gray-200"
                      }
                    />
                  ))}
                  <span className="text-sm text-gray-600 ml-1">
                    {reviewStats?.avg_rating
                      ? `${reviewStats.avg_rating}/5`
                      : "4.5/5"}
                    <span className="text-gray-400 ml-1">
                      ({reviewStats?.total || 0} đánh giá)
                    </span>
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  Đã bán:{" "}
                  <strong className="text-gray-800">
                    {product.sold_count}
                  </strong>
                </span>
                <span
                  className={`text-sm font-semibold ${product.stock > 0 ? "text-green-600" : "text-[#6B8FC4]"}`}
                >
                  {product.stock > 0
                    ? `✓ Còn ${product.stock} sản phẩm`
                    : "✗ Hết hàng"}
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-5">
                <span className="text-3xl font-black text-[#6B8FC4]">
                  {formatPrice(product.price)}
                </span>
                {product.original_price &&
                  product.original_price > product.price && (
                    <div className="flex flex-col">
                      <span className="text-gray-400 line-through text-sm">
                        {formatPrice(product.original_price)}
                      </span>
                      <span className="text-green-600 text-xs font-semibold">
                        Tiết kiệm{" "}
                        {formatPrice(product.original_price - product.price)}
                      </span>
                    </div>
                  )}
              </div>

              {/* Quantity selector */}
              <div className="flex items-center gap-4 mb-5">
                <span className="text-sm text-gray-600 font-medium">
                  Số lượng:
                </span>
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    disabled={quantity >= product.stock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-sm text-gray-400">
                  Tổng:{" "}
                  <strong className="text-[#6B8FC4]">
                    {formatPrice(product.price * quantity)}
                  </strong>
                </span>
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
                  className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl border transition-colors ${inWishlist ? "border-[#6B8FC4] text-[#6B8FC4] bg-blue-50" : "border-gray-200 text-gray-600 hover:border-[#6B8FC4]"}`}
                >
                  <Heart
                    size={14}
                    fill={inWishlist ? "currentColor" : "none"}
                  />
                  {inWishlist ? "Đã yêu thích" : "Yêu thích"}
                </button>
              </div>
            </div>

            {/* Guarantee badges */}
            <div className="bg-white rounded-2xl p-4 grid grid-cols-2 gap-3">
              {[
                {
                  icon: Shield,
                  label: "Chính hãng 100%",
                  sub: "Cam kết chính hãng",
                },
                { icon: Truck, label: "Giao nhanh 24h", sub: "HN & HCM" },
                {
                  icon: RefreshCw,
                  label: "Đổi trả 30 ngày",
                  sub: "Không cần lý do",
                },
                {
                  icon: Award,
                  label: "Bảo hành chính hãng",
                  sub: "Tại trung tâm BH",
                },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-[#6B8FC4]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">
                      {label}
                    </p>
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
              { key: "description", label: "📝 Mô tả", icon: Package },
              { key: "specs", label: "⚙️ Thông số", icon: CheckCircle },
              {
                key: "reviews",
                label: `⭐ Đánh giá (${reviewStats?.total || 0})`,
                icon: MessageSquare,
              },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as TabType)}
                className={`px-5 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${activeTab === key ? "border-b-2 border-[#6B8FC4] text-[#6B8FC4]" : "text-gray-600 hover:text-gray-800"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Description tab */}
            {activeTab === "description" && (
              <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
                {product.description ? (
                  <p className="whitespace-pre-wrap">{product.description}</p>
                ) : (
                  <p className="text-gray-400 italic">
                    Chưa có mô tả cho sản phẩm này.
                  </p>
                )}
              </div>
            )}

            {/* Specs tab */}
            {activeTab === "specs" && (
              <div>
                {specs ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {Object.entries(specs).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex border border-gray-100 rounded-lg overflow-hidden"
                      >
                        <div className="bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 w-40 flex-shrink-0">
                          {key}
                        </div>
                        <div className="px-4 py-2.5 text-sm text-gray-800 flex-1">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 italic">
                    Chưa có thông số kỹ thuật.
                  </p>
                )}
              </div>
            )}

            {/* Reviews tab */}
            {activeTab === "reviews" && (
              <div>
                {/* Rating summary */}
                {reviewStats && reviewStats.total > 0 && (
                  <div className="flex gap-8 mb-6 p-4 bg-gray-50 rounded-xl">
                    <div className="text-center">
                      <div className="text-5xl font-black text-[#6B8FC4]">
                        {reviewStats.avg_rating}
                      </div>
                      <div className="flex justify-center gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            size={16}
                            className={
                              i <= Math.round(reviewStats.avg_rating)
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-200 fill-gray-200"
                            }
                          />
                        ))}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {reviewStats.total} đánh giá
                      </div>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviewStats.distribution[star] || 0;
                        const pct = reviewStats.total
                          ? (count / reviewStats.total) * 100
                          : 0;
                        return (
                          <div key={star} className="flex items-center gap-2">
                            <span className="text-xs text-gray-600 w-4">
                              {star}
                            </span>
                            <Star
                              size={10}
                              className="text-yellow-400 fill-yellow-400 flex-shrink-0"
                            />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-yellow-400 h-2 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-400 w-6">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Review form */}
                {user && !hasReviewed && (
                  <form
                    onSubmit={handleSubmitReview}
                    className="mb-6 p-4 border border-gray-200 rounded-xl"
                  >
                    <h4 className="font-semibold text-gray-800 mb-3">
                      Viết đánh giá của bạn
                    </h4>
                    <div className="flex items-center gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setReviewForm((f) => ({ ...f, rating: i }))
                          }
                        >
                          <Star
                            size={24}
                            className={
                              i <= reviewForm.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300 fill-gray-300"
                            }
                          />
                        </button>
                      ))}
                      <span className="text-sm text-gray-500 ml-2">
                        {
                          [
                            "",
                            "Rất tệ",
                            "Tệ",
                            "Bình thường",
                            "Tốt",
                            "Xuất sắc",
                          ][reviewForm.rating]
                        }
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="Tiêu đề đánh giá (tùy chọn)"
                      value={reviewForm.title}
                      onChange={(e) =>
                        setReviewForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:border-[#6B8FC4]"
                    />
                    <textarea
                      placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                      value={reviewForm.comment}
                      onChange={(e) =>
                        setReviewForm((f) => ({
                          ...f,
                          comment: e.target.value,
                        }))
                      }
                      rows={3}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:border-[#6B8FC4] resize-none"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="bg-[#6B8FC4] hover:bg-[#5478b0] text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors disabled:opacity-60"
                    >
                      {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                    </button>
                  </form>
                )}

                {!user && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-xl text-sm text-gray-600 text-center">
                    <Link
                      to="/login"
                      className="text-[#6B8FC4] font-semibold hover:underline"
                    >
                      Đăng nhập
                    </Link>{" "}
                    để viết đánh giá
                  </div>
                )}

                {/* Review list */}
                {reviews.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">
                    Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="border-b border-gray-100 pb-4 last:border-0"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 text-[#6B8FC4] font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {review.user?.full_name?.[0] || "U"}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-semibold text-sm text-gray-800">
                                {review.user?.full_name || "Ẩn danh"}
                              </span>
                              {review.is_verified_purchase && (
                                <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                  <CheckCircle size={10} /> Đã mua hàng
                                </span>
                              )}
                              <span className="text-xs text-gray-400">
                                {formatDate(review.created_at)}
                              </span>
                            </div>
                            <div className="flex gap-0.5 mb-1.5">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <Star
                                  key={i}
                                  size={12}
                                  className={
                                    i <= review.rating
                                      ? "text-yellow-400 fill-yellow-400"
                                      : "text-gray-200 fill-gray-200"
                                  }
                                />
                              ))}
                            </div>
                            {review.title && (
                              <p className="font-medium text-sm text-gray-800 mb-1">
                                {review.title}
                              </p>
                            )}
                            {review.comment && (
                              <p className="text-sm text-gray-600 leading-relaxed">
                                {review.comment}
                              </p>
                            )}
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
              <h3 className="text-lg font-black text-gray-800">
                Sản Phẩm Liên Quan
              </h3>
              {product.category && (
                <Link
                  to={`/products?category_slug=${product.category.slug}`}
                  className="text-[#6B8FC4] text-sm font-medium flex items-center gap-1 hover:underline"
                >
                  Xem tất cả <ChevronRight size={14} />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#6B8FC4] transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
