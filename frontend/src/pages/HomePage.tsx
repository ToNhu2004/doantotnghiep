import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../lib/api';
import { Product, Category } from '../types';
import ProductCard from '../components/Product/ProductCard';
import BannerSlider from '../components/Layout/BannerSlider';
import FlashSaleTimer from '../components/Layout/FlashSaleTimer';
import { ChevronRight, Zap, Star, TrendingUp } from 'lucide-react';

const BRANDS = [
  { name: 'ASUS', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg' },
  { name: 'MSI', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/13/MSI_Logo.svg' },
  { name: 'Gigabyte', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Gigabyte_logo.svg' },
  { name: 'Intel', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Intel_logo_%282006-2020%29.svg' },
  { name: 'AMD', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/AMD_Logo.svg' },
  { name: 'NVIDIA', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Nvidia_logo.svg' },
  { name: 'Samsung', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg' },
  { name: 'Corsair', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Corsair_components_logo.svg' },
];

const QUICK_CATS = [
  { label: 'Laptop Gaming', slug: 'laptop-gaming', emoji: '💻', color: 'from-[#6B8FC4] to-[#354f82]' },
  { label: 'Card Màn Hình', slug: 'card-man-hinh', emoji: '🎮', color: 'from-purple-500 to-purple-700' },
  { label: 'PC Gaming', slug: 'pc-gaming', emoji: '🖥️', color: 'from-blue-500 to-blue-700' },
  { label: 'CPU', slug: 'cpu', emoji: '⚡', color: 'from-yellow-500 to-orange-600' },
  { label: 'Màn Hình', slug: 'man-hinh', emoji: '🖥', color: 'from-green-500 to-green-700' },
  { label: 'RAM', slug: 'ram', emoji: '🔧', color: 'from-cyan-500 to-cyan-700' },
  { label: 'SSD', slug: 'o-cung-ssd', emoji: '💾', color: 'from-indigo-500 to-indigo-700' },
  { label: 'Bàn Phím', slug: 'ban-phim', emoji: '⌨️', color: 'from-pink-500 to-pink-700' },
  { label: 'Chuột', slug: 'chuot', emoji: '🖱️', color: 'from-orange-500 to-orange-700' },
  { label: 'Tai Nghe', slug: 'tai-nghe', emoji: '🎧', color: 'from-teal-500 to-teal-700' },
  { label: 'Ghế Gaming', slug: 'ghe-gaming', emoji: '🪑', color: 'from-[#5478b0] to-pink-700' },
  { label: 'Mainboard', slug: 'mainboard', emoji: '📟', color: 'from-gray-600 to-gray-800' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, catRes, sellerRes, newRes] = await Promise.all([
          productApi.list({ featured: true, limit: 8, page: 1 }),
          productApi.getCategories(),
          productApi.list({ sort_by: 'sold_count', sort_order: 'desc', limit: 8 }),
          productApi.list({ sort_by: 'created_at', sort_order: 'desc', limit: 8 }),
        ]);
        setFeatured(featRes.data.items || []);
        setCategories(catRes.data || []);
        setBestSellers(sellerRes.data.items || []);
        setNewProducts(newRes.data.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="bg-gray-50">
      {/* Banner Slider */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3">
            <BannerSlider />
          </div>
          {/* Right promo panels */}
          <div className="hidden lg:flex flex-col gap-4">
            {[
              { title: 'Laptop Mỏng Nhẹ', sub: 'MacBook & Dell XPS', bg: 'from-gray-800 to-gray-900', slug: 'laptop-van-phong', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=150&fit=crop' },
              { title: 'Ghế Gaming', sub: 'Secretlab, DXRacer', bg: 'from-[#354f82] to-[#293e65]', slug: 'ghe-gaming', img: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=300&h=150&fit=crop' },
            ].map((item) => (
              <Link
                key={item.slug}
                to={`/products?category_slug=${item.slug}`}
                className="relative overflow-hidden rounded-xl flex-1 min-h-[120px] group"
              >
                <img src={item.img} alt={item.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className={`absolute inset-0 bg-gradient-to-t ${item.bg} opacity-70`} />
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  <h3 className="text-white font-bold text-sm">{item.title}</h3>
                  <p className="text-gray-300 text-xs">{item.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick categories */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
          {QUICK_CATS.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category_slug=${cat.slug}`}
              className="flex flex-col items-center gap-1.5 bg-white rounded-xl p-2 hover:shadow-md border border-gray-100 hover:border-[#6B8FC4] transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform`}>
                {cat.emoji}
              </div>
              <span className="text-xs text-gray-700 font-medium text-center leading-tight line-clamp-1">{cat.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Flash sale section */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <div className="bg-gradient-to-r from-[#6B8FC4] via-[#5478b0] to-[#354f82] rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Zap size={28} className="text-yellow-300" />
              <div>
                <h2 className="text-white font-black text-xl uppercase tracking-wide">FLASH SALE</h2>
                <p className="text-blue-200 text-xs">Giá sốc - Số lượng có hạn!</p>
              </div>
            </div>
            <FlashSaleTimer />
            <Link
              to="/products?featured=true"
              className="bg-white text-[#6B8FC4] font-bold px-5 py-2 rounded-xl hover:bg-blue-50 text-sm transition-colors"
            >
              Xem tất cả →
            </Link>
          </div>
        </div>

        {/* Flash sale products */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-72 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Brand logos */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="text-center text-sm font-semibold text-gray-500 mb-4 uppercase tracking-widest">
            Thương hiệu đối tác chính hãng
          </h3>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4 items-center">
            {BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/products?search=${encodeURIComponent(brand.name)}`}
                className="flex items-center justify-center h-10 opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0"
                title={brand.name}
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-h-8 max-w-full object-contain"
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = 'none';
                    const parent = el.parentElement;
                    if (parent) parent.innerHTML = `<span class="text-xs font-bold text-gray-600">${brand.name}</span>`;
                  }}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Best sellers */}
      <div className="max-w-7xl mx-auto px-4 py-4 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-[#6B8FC4]" />
            <h2 className="text-lg font-black text-gray-800 uppercase">Bán Chạy Nhất</h2>
            <span className="bg-[#6B8FC4] text-white text-xs px-2 py-0.5 rounded font-bold">TOP</span>
          </div>
          <Link to="/products?sort_by=sold_count&sort_order=desc" className="text-[#6B8FC4] hover:text-[#5478b0] text-sm font-medium flex items-center gap-1">
            Xem thêm <ChevronRight size={16} />
          </Link>
        </div>
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* 3-column promo banners */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Laptop Gaming', sub: 'Từ 15 triệu | Trả góp 0%', bg: 'from-blue-600 to-blue-900', slug: 'laptop-gaming', img: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=180&fit=crop' },
            { title: 'GPU RTX 40 Series', sub: 'DLSS 3 - Frame Generation', bg: 'from-green-600 to-green-900', slug: 'card-man-hinh', img: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&h=180&fit=crop' },
            { title: 'Gear Phụ Kiện Gaming', sub: 'Bàn phím, chuột, tai nghe', bg: 'from-purple-600 to-purple-900', slug: 'ban-phim', img: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=400&h=180&fit=crop' },
          ].map((item) => (
            <Link
              key={item.slug}
              to={`/products?category_slug=${item.slug}`}
              className="relative overflow-hidden rounded-2xl h-40 group"
            >
              <img src={item.img} alt={item.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className={`absolute inset-0 bg-gradient-to-r ${item.bg} opacity-70 group-hover:opacity-80 transition-opacity`} />
              <div className="absolute inset-0 flex flex-col justify-center p-6">
                <h3 className="text-white font-black text-lg mb-1">{item.title}</h3>
                <p className="text-white/80 text-sm mb-3">{item.sub}</p>
                <span className="text-white text-sm font-semibold">Xem ngay →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* New arrivals */}
      <div className="max-w-7xl mx-auto px-4 py-4 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Star size={20} className="text-yellow-500" />
            <h2 className="text-lg font-black text-gray-800 uppercase">Sản Phẩm Mới Nhất</h2>
            <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded font-bold">NEW</span>
          </div>
          <Link to="/products?sort=created_at-desc" className="text-[#6B8FC4] hover:text-[#5478b0] text-sm font-medium flex items-center gap-1">
            Xem thêm <ChevronRight size={16} />
          </Link>
        </div>
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Category showcase */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <h2 className="text-lg font-black text-gray-800 uppercase mb-4">Danh Mục Nổi Bật</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category_slug=${cat.slug}`}
              className="bg-white rounded-xl p-3 text-center hover:border-[#6B8FC4] border border-gray-100 transition-all group hover:shadow-md"
            >
              <div className="w-14 h-14 mx-auto mb-2 overflow-hidden rounded-xl bg-gray-50">
                <img
                  src={cat.image_url || 'https://via.placeholder.com/56'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/56'; }}
                />
              </div>
              <p className="text-xs font-medium text-gray-700 line-clamp-2 leading-tight">{cat.name}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
