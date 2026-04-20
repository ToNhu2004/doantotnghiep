import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner } from '../../types';
import { bannerApi } from '../../lib/api';

const DEFAULT_BANNERS: Banner[] = [
  {
    id: 1, title: 'RTX 4090 - Đỉnh Cao Gaming',
    subtitle: 'Card màn hình mạnh nhất thế giới - Giảm đến 15%',
    image_url: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&h=450&fit=crop',
    link: '/products?category_slug=card-man-hinh',
    sort_order: 1, is_active: true, created_at: ''
  },
  {
    id: 2, title: 'Laptop Gaming 2024',
    subtitle: 'Bộ sưu tập laptop gaming mới nhất - Hiệu năng vượt trội',
    image_url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1200&h=450&fit=crop',
    link: '/products?category_slug=laptop-gaming',
    sort_order: 2, is_active: true, created_at: ''
  },
  {
    id: 3, title: 'Flash Sale - Giảm Đến 40%',
    subtitle: 'Hàng ngàn sản phẩm giá sốc - Số lượng có hạn!',
    image_url: 'https://images.unsplash.com/photo-1555617981-dac3772e4783?w=1200&h=450&fit=crop',
    link: '/products?featured=true',
    sort_order: 3, is_active: true, created_at: ''
  },
  {
    id: 4, title: 'Màn Hình OLED Gaming',
    subtitle: 'Trải nghiệm OLED siêu sắc nét 240Hz - Chính xác từng pixel',
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200&h=450&fit=crop',
    link: '/products?category_slug=man-hinh',
    sort_order: 4, is_active: true, created_at: ''
  },
];

export default function BannerSlider() {
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_BANNERS);
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    bannerApi.list().then(r => {
      if (r.data && r.data.length > 0) setBanners(r.data);
    }).catch(() => {});
  }, []);

  const goTo = useCallback((idx: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent(idx);
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating]);

  const next = useCallback(() => goTo((current + 1) % banners.length), [current, banners.length, goTo]);
  const prev = useCallback(() => goTo((current - 1 + banners.length) % banners.length), [current, banners.length, goTo]);

  useEffect(() => {
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next]);

  if (!banners.length) return null;
  const banner = banners[current];

  return (
    <div className="relative overflow-hidden rounded-none md:rounded-xl group" style={{ height: '380px' }}>
      {/* Background image */}
      <div className="absolute inset-0 transition-all duration-700">
        <img
          src={banner.image_url}
          alt={banner.title}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1200x450?text=Banner'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="max-w-7xl mx-auto px-6 md:px-10 w-full">
          <div className="max-w-lg">
            <div className="inline-block bg-[#6B8FC4] text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wide">
              🔥 Khuyến mãi đặc biệt
            </div>
            <h2 className="text-2xl md:text-4xl font-black text-white mb-3 leading-tight drop-shadow-lg">
              {banner.title}
            </h2>
            {banner.subtitle && (
              <p className="text-sm md:text-base text-gray-200 mb-5 leading-relaxed">{banner.subtitle}</p>
            )}
            {banner.link && (
              <Link
                to={banner.link}
                className="inline-flex items-center gap-2 bg-[#6B8FC4] hover:bg-[#5478b0] text-white font-bold px-6 py-3 rounded-xl transition-colors shadow-lg text-sm"
              >
                Xem ngay →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`transition-all rounded-full ${i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'}`}
          />
        ))}
      </div>

      {/* Counter */}
      <div className="absolute top-4 right-4 bg-black/40 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
        {current + 1}/{banners.length}
      </div>
    </div>
  );
}
