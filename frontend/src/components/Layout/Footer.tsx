import { Link } from 'react-router-dom';
import {
  Phone, Mail, MapPin, Facebook, Youtube, Instagram,
  Shield, Truck, CreditCard, Headphones, Award, RefreshCw
} from 'lucide-react';

const FOOTER_LINKS = {
  'Về GearShop': [
    { label: 'Giới thiệu', href: '/about' },
    { label: 'Tin tức', href: '/blog' },
    { label: 'Tuyển dụng', href: '/careers' },
    { label: 'Liên hệ', href: '/contact' },
  ],
  'Hỗ Trợ Khách Hàng': [
    { label: 'Hướng dẫn mua hàng', href: '/guide' },
    { label: 'Chính sách đổi trả', href: '/return-policy' },
    { label: 'Chính sách bảo hành', href: '/warranty' },
    { label: 'Hướng dẫn thanh toán', href: '/payment-guide' },
    { label: 'Tra cứu đơn hàng', href: '/orders' },
    { label: 'Câu hỏi thường gặp', href: '/faq' },
  ],
  'Danh Mục Sản Phẩm': [
    { label: 'Laptop Gaming', href: '/products?category_slug=laptop-gaming' },
    { label: 'Card Màn Hình', href: '/products?category_slug=card-man-hinh' },
    { label: 'CPU - Bộ Vi Xử Lý', href: '/products?category_slug=cpu' },
    { label: 'Màn Hình Gaming', href: '/products?category_slug=man-hinh' },
    { label: 'Bàn Phím Cơ', href: '/products?category_slug=ban-phim' },
    { label: 'Chuột Gaming', href: '/products?category_slug=chuot' },
    { label: 'Tai Nghe Gaming', href: '/products?category_slug=tai-nghe' },
  ],
};

const TRUST_BADGES = [
  { icon: Shield, label: 'Hàng chính hãng', sub: '100% chính hãng' },
  { icon: Truck, label: 'Giao hàng nhanh', sub: 'Ship toàn quốc' },
  { icon: RefreshCw, label: 'Đổi trả 30 ngày', sub: 'Miễn phí đổi trả' },
  { icon: CreditCard, label: 'Thanh toán an toàn', sub: 'Ví GearShop' },
  { icon: Headphones, label: 'Hỗ trợ 24/7', sub: '1800-6975 miễn phí' },
  { icon: Award, label: 'Bảo hành chính hãng', sub: 'Tại nhà máy' },
];

const PAYMENT_LOGOS = ['VISA', 'MC', 'VCB', 'MOMO', 'ZALO', 'VNPAY'];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Trust badges */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {TRUST_BADGES.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-red-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{label}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand info */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="bg-red-600 text-white font-black text-xl px-3 py-1.5 rounded">GEAR</div>
              <span className="text-white font-bold text-xl">SHOP</span>
            </Link>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              GearShop - Hệ thống bán lẻ thiết bị công nghệ và gaming lớn nhất Việt Nam.
              Chuyên cung cấp laptop, PC, linh kiện và phụ kiện gaming chính hãng.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                <span>557 Điện Biên Phủ, P.25, Q.Bình Thạnh, TP.HCM</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-red-400 flex-shrink-0" />
                <a href="tel:18006975" className="hover:text-white transition-colors">Hotline: 1800-6975 (miễn phí)</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-red-400 flex-shrink-0" />
                <a href="mailto:support@gearshop.vn" className="hover:text-white transition-colors">support@gearshop.vn</a>
              </div>
            </div>
            {/* Social */}
            <div className="flex gap-3 mt-4">
              {[
                { icon: Facebook, label: 'Facebook', color: 'hover:bg-blue-600' },
                { icon: Youtube, label: 'YouTube', color: 'hover:bg-red-600' },
                { icon: Instagram, label: 'Instagram', color: 'hover:bg-pink-600' },
              ].map(({ icon: Icon, label, color }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className={`w-9 h-9 bg-gray-700 ${color} rounded-lg flex items-center justify-center transition-colors`}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wide">{title}</h4>
              <ul className="space-y-2">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="text-sm text-gray-400 hover:text-white transition-colors hover:translate-x-1 inline-block transition-transform"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Payment logos */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="text-xs text-gray-500 mr-2">Thanh toán:</span>
            {PAYMENT_LOGOS.map((logo) => (
              <div
                key={logo}
                className="bg-white rounded px-2 py-1 text-xs font-bold text-gray-700 shadow-sm"
              >
                {logo}
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 text-center">
            © 2024 GearShop Technology JSC. Giấy phép ĐKKD số: 0123456789
          </p>
        </div>
      </div>
    </footer>
  );
}
