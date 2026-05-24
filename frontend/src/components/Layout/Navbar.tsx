import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Settings,
  Package,
  Wallet,
  ChevronDown,
  Heart,
  Bell,
  CheckCheck,
} from "lucide-react";
import {
  useAuthStore,
  useCartStore,
  useWishlistStore,
  useNotifStore,
} from "../../store";
import { formatPrice } from "../../lib/utils";
import { notificationApi, productApi, wishlistApi } from "../../lib/api";
import { Product, Notification, WishlistItem } from "../../types";

const MEGA_CATEGORIES = [
  {
    label: "Laptop",
    slug: "laptop",
    children: [
      { label: "Laptop Gaming", slug: "laptop-gaming" },
      { label: "Laptop Văn Phòng", slug: "laptop-van-phong" },
      { label: "MacBook", slug: "laptop-van-phong" },
    ],
  },
  {
    label: "PC & Linh Kiện",
    slug: "pc",
    children: [
      { label: "PC Gaming", slug: "pc-gaming" },
      { label: "Card Màn Hình", slug: "card-man-hinh" },
      { label: "CPU - Vi Xử Lý", slug: "cpu" },
      { label: "RAM", slug: "ram" },
      { label: "Ổ Cứng SSD", slug: "o-cung-ssd" },
      { label: "Mainboard", slug: "mainboard" },
      { label: "Nguồn PSU", slug: "nguon-psu" },
      { label: "Case - Vỏ Máy", slug: "case-thung-may" },
      { label: "Tản Nhiệt", slug: "tan-nhiet" },
    ],
  },
  {
    label: "Màn Hình",
    slug: "man-hinh",
    children: [
      { label: "Màn Hình Gaming", slug: "man-hinh" },
      { label: "Màn Hình Văn Phòng", slug: "man-hinh" },
      { label: "Màn Hình 4K", slug: "man-hinh" },
    ],
  },
  {
    label: "Phụ Kiện",
    slug: "phu-kien",
    children: [
      { label: "Bàn Phím Cơ", slug: "ban-phim" },
      { label: "Chuột Gaming", slug: "chuot" },
      { label: "Tai Nghe", slug: "tai-nghe" },
      { label: "Loa Máy Tính", slug: "loa" },
      { label: "Webcam", slug: "webcam" },
    ],
  },
  {
    label: "Ghế & Bàn",
    slug: "ghe",
    children: [{ label: "Ghế Gaming", slug: "ghe-gaming" }],
  },
];

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { itemCount } = useCartStore();
  const { productIds: wishlistIds, setWishlist } = useWishlistStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<Product[]>([]);
  const [searchFocus, setSearchFocus] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { refreshTick } = useNotifStore();

  const refreshNotifications = () => {
    if (!user) return;
    notificationApi
      .unreadCount()
      .then((r) => setUnreadCount(r.data.count))
      .catch(() => {});
    notificationApi
      .list({ limit: 8 })
      .then((r) =>
        setNotifications(Array.isArray(r.data) ? r.data : r.data.items || []),
      )
      .catch(() => {});
  };

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }
    wishlistApi
      .get()
      .then((res) => {
        const rows = Array.isArray(res.data)
          ? (res.data as WishlistItem[])
          : [];
        const ids = [...new Set(rows.map((i) => i.product_id))];
        setWishlist(ids);
      })
      .catch(() => {});
  }, [user, setWishlist]);

  useEffect(() => {
    refreshNotifications();
    // Poll every 30s for new notifications
    const interval = setInterval(refreshNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Refresh when order is placed (triggered from CheckoutPage)
  useEffect(() => {
    if (refreshTick > 0) refreshNotifications();
  }, [refreshTick]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (search.trim().length < 2) {
      setSearchSuggestions([]);
      return;
    }
    searchTimer.current = setTimeout(() => {
      productApi
        .list({ search: search.trim(), limit: 5 })
        .then((r) => {
          setSearchSuggestions(r.data.items || []);
        })
        .catch(() => {});
    }, 300);
  }, [search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearchFocus(false);
      setSearchSuggestions([]);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setUserMenuOpen(false);
  };

  const count = itemCount();

  return (
    <header className="bg-[#354f82] text-white sticky top-0 z-50 shadow-lg">
      {/* Top bar */}
      <div className="bg-[#293e65] py-1 text-xs text-center text-blue-200 hidden md:block">
        🚚 Miễn phí ship đơn trên 500K &nbsp;|&nbsp; ⚡ Giao hàng trong ngày tại
        HN & HCM &nbsp;|&nbsp; 📞 Hotline:{" "}
        <strong className="text-white">1800-6975</strong> &nbsp;|&nbsp;
        <Link to="/wishlist" className="hover:text-white">
          ❤ Yêu thích ({wishlistIds.length})
        </Link>
      </div>

      {/* Main navbar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 flex-shrink-0">
          <div className="bg-white text-[#354f82] font-black text-lg px-2.5 py-1 rounded leading-tight">
            N
          </div>
          <div className="hidden sm:block">
            <div className="text-white font-black text-base leading-tight">
              Tech
            </div>
            <div className="text-blue-200 text-[9px] leading-tight">
              TECHNOLOGY
            </div>
          </div>
        </Link>

        {/* Search with suggestions */}
        <div className="flex-1 max-w-2xl relative" ref={searchRef}>
          <form onSubmit={handleSearch}>
            <div className="flex bg-white rounded-lg overflow-hidden shadow-sm">
              <input
                type="text"
                placeholder="Tìm kiếm laptop, GPU, phụ kiện gaming..."
                className="flex-1 px-4 py-2 text-gray-800 text-sm outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocus(true)}
                onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
              />
              <button
                type="submit"
                className="bg-[#6B8FC4] hover:bg-[#5478b0] px-4 py-2 transition-colors flex items-center gap-1 text-sm font-medium"
              >
                <Search size={16} />
                <span className="hidden sm:block">Tìm</span>
              </button>
            </div>
          </form>

          {/* Search suggestions dropdown */}
          {searchFocus && searchSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white rounded-b-lg shadow-xl z-50 border border-gray-100 overflow-hidden">
              {searchSuggestions.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 transition-colors"
                  onClick={() => {
                    setSearchFocus(false);
                    setSearch("");
                  }}
                >
                  <img
                    src={p.image_url || "https://via.placeholder.com/40"}
                    alt=""
                    className="w-10 h-10 object-contain flex-shrink-0 bg-gray-50 rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://via.placeholder.com/40";
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 font-medium line-clamp-1">
                      {p.name}
                    </p>
                    <p className="text-xs text-[#6B8FC4] font-semibold">
                      {formatPrice(p.price)}
                    </p>
                  </div>
                </Link>
              ))}
              <Link
                to={`/products?search=${encodeURIComponent(search)}`}
                className="block px-4 py-2.5 text-sm text-[#6B8FC4] hover:bg-blue-50 font-medium border-t border-gray-100 text-center"
                onClick={() => setSearchFocus(false)}
              >
                Xem tất cả kết quả cho "{search}" →
              </Link>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative flex flex-col items-center p-2 hover:bg-[#5478b0] rounded-lg transition-colors"
          >
            <Heart size={20} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-[#354f82] text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
            <span className="text-xs hidden lg:block mt-0.5">Yêu thích</span>
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative flex flex-col items-center p-2 hover:bg-[#5478b0] rounded-lg transition-colors"
          >
            <ShoppingCart size={20} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-[#354f82] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count > 9 ? "9+" : count}
              </span>
            )}
            <span className="text-xs hidden lg:block mt-0.5">Giỏ hàng</span>
          </Link>

          {/* Notification Bell */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative flex flex-col items-center p-2 hover:bg-[#5478b0] rounded-lg transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#6B8FC4] text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
                <span className="text-xs hidden lg:block mt-0.5">
                  Thông báo
                </span>
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white text-gray-800 rounded-xl shadow-2xl w-80 z-50 border border-gray-100 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">Thông báo</span>
                      {unreadCount > 0 && (
                        <span className="bg-[#6B8FC4] text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={() => {
                            notificationApi
                              .markAllRead()
                              .then(() => {
                                setUnreadCount(0);
                                setNotifications((prev) =>
                                  prev.map((n) => ({ ...n, is_read: true })),
                                );
                              })
                              .catch(() => {});
                          }}
                          className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                          title="Đánh dấu tất cả đã đọc"
                        >
                          <CheckCheck size={13} /> Đọc tất cả
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-gray-500">
                        <Bell
                          size={28}
                          className="mx-auto mb-2 text-gray-300"
                        />
                        Không có thông báo nào
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || "/orders"}
                          onClick={() => {
                            setNotifOpen(false);
                            if (!n.is_read) {
                              notificationApi
                                .markRead(n.id)
                                .then(() => {
                                  setUnreadCount((c) => Math.max(0, c - 1));
                                  setNotifications((prev) =>
                                    prev.map((x) =>
                                      x.id === n.id
                                        ? { ...x, is_read: true }
                                        : x,
                                    ),
                                  );
                                })
                                .catch(() => {});
                            }
                          }}
                          className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-50 transition-colors ${!n.is_read ? "bg-blue-50" : ""}`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${n.type === "order" ? "bg-green-100 text-green-600" : n.type === "promo" ? "bg-yellow-100 text-yellow-600" : "bg-blue-100 text-blue-600"}`}
                          >
                            {n.type === "order" ? (
                              <Package size={14} />
                            ) : n.type === "promo" ? (
                              <Bell size={14} />
                            ) : (
                              <Bell size={14} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs font-semibold line-clamp-1 ${!n.is_read ? "text-gray-900" : "text-gray-700"}`}
                            >
                              {n.title}
                            </p>
                            <p className="text-xs text-gray-500 line-clamp-2 mt-0.5 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                          {!n.is_read && (
                            <div className="w-2 h-2 bg-[#6B8FC4] rounded-full flex-shrink-0 mt-1" />
                          )}
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                    <Link
                      to="/orders"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#6B8FC4] hover:text-[#5478b0] font-medium flex items-center justify-center gap-1"
                    >
                      <Package size={12} /> Xem đơn hàng của tôi →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Menu */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex flex-col items-center p-2 hover:bg-[#5478b0] rounded-lg transition-colors"
              >
                <div className="flex items-center gap-1">
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                    {user.full_name[0]}
                  </div>
                  <ChevronDown size={12} />
                </div>
                <span className="text-xs hidden lg:block mt-0.5 max-w-16 truncate">
                  {user.full_name.split(" ").pop()}
                </span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white text-gray-800 rounded-xl shadow-xl w-60 z-50 py-2">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-[#6B8FC4] font-bold text-sm">
                        {user.full_name[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-sm truncate">
                          {user.full_name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 p-2 bg-green-50 rounded-lg flex items-center gap-2">
                      <Wallet size={14} className="text-green-600" />
                      <span className="text-xs font-semibold text-green-700">
                        {formatPrice(user.wallet_balance)}
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm"
                  >
                    <Settings size={15} className="text-gray-400" /> Tài khoản
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm"
                  >
                    <Package size={15} className="text-gray-400" /> Đơn hàng của
                    tôi
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm"
                  >
                    <Heart size={15} className="text-gray-400" /> Sản phẩm yêu
                    thích
                  </Link>
                  <Link
                    to="/wallet"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm"
                  >
                    <Wallet size={15} className="text-gray-400" /> Ví tiền
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm text-[#6B8FC4] font-semibold"
                    >
                      <Settings size={15} /> Quản trị viên
                    </Link>
                  )}
                  <hr className="my-1 border-gray-100" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm text-[#6B8FC4] w-full text-left"
                  >
                    <LogOut size={15} /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="flex flex-col items-center p-2 hover:bg-[#5478b0] rounded-lg transition-colors"
            >
              <User size={20} />
              <span className="text-xs hidden lg:block mt-0.5">Đăng nhập</span>
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 hover:bg-[#5478b0] rounded-lg"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Category mega nav */}
      <nav className="bg-[#293e65] hidden md:block">
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-center text-sm">
            {MEGA_CATEGORIES.map((cat) => (
              <li
                key={cat.slug}
                className="relative"
                onMouseEnter={() => setMegaOpen(cat.slug)}
                onMouseLeave={() => setMegaOpen(null)}
              >
                <Link
                  to={`/products?category_slug=${cat.children[0]?.slug || cat.slug}`}
                  className="flex items-center gap-1 px-3 py-2.5 hover:bg-[#354f82] whitespace-nowrap transition-colors font-medium"
                >
                  {cat.label}
                  {cat.children.length > 1 && <ChevronDown size={12} />}
                </Link>

                {megaOpen === cat.slug && cat.children.length > 1 && (
                  <div className="absolute left-0 top-full bg-white text-gray-800 shadow-2xl rounded-b-xl min-w-48 py-2 z-50 border-t-2 border-[#6B8FC4]">
                    {cat.children.map((child) => (
                      <Link
                        key={child.slug}
                        to={`/products?category_slug=${child.slug}`}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 hover:text-[#6B8FC4] text-sm transition-colors whitespace-nowrap"
                        onClick={() => setMegaOpen(null)}
                      >
                        <span className="w-1.5 h-1.5 bg-[#6B8FC4] rounded-full flex-shrink-0" />
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
            <li className="ml-auto">
              <Link
                to="/products?featured=true"
                className="flex items-center gap-1 px-3 py-2.5 text-yellow-300 font-bold hover:text-yellow-200 whitespace-nowrap animate-pulse"
              >
                ⚡ FLASH SALE
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#293e65] border-t border-[#354f82] px-4 py-3">
          {user ? (
            <div className="space-y-1">
              <div className="py-2 border-b border-[#354f82] mb-2">
                <p className="font-semibold text-sm">{user.full_name}</p>
                <p className="text-xs text-blue-300">
                  {formatPrice(user.wallet_balance)}
                </p>
              </div>
              <Link
                to="/profile"
                className="block py-2 text-sm hover:text-blue-200"
                onClick={() => setMobileOpen(false)}
              >
                👤 Tài khoản
              </Link>
              <Link
                to="/orders"
                className="block py-2 text-sm hover:text-blue-200"
                onClick={() => setMobileOpen(false)}
              >
                📦 Đơn hàng
              </Link>
              <Link
                to="/wishlist"
                className="block py-2 text-sm hover:text-blue-200"
                onClick={() => setMobileOpen(false)}
              >
                ❤ Yêu thích
              </Link>
              <Link
                to="/wallet"
                className="block py-2 text-sm hover:text-blue-200"
                onClick={() => setMobileOpen(false)}
              >
                💰 Ví tiền
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="block py-2 text-sm text-yellow-300"
                  onClick={() => setMobileOpen(false)}
                >
                  ⚙ Quản trị
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="block py-2 text-sm text-blue-300 w-full text-left"
              >
                🚪 Đăng xuất
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              <Link
                to="/login"
                className="block py-2 text-sm"
                onClick={() => setMobileOpen(false)}
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="block py-2 text-sm"
                onClick={() => setMobileOpen(false)}
              >
                Đăng ký
              </Link>
            </div>
          )}
          <div className="mt-3 pt-3 border-t border-[#354f82] grid grid-cols-2 gap-1 text-sm">
            {MEGA_CATEGORIES.flatMap((c) => c.children)
              .slice(0, 8)
              .map((c) => (
                <Link
                  key={c.slug}
                  to={`/products?category_slug=${c.slug}`}
                  className="py-1.5 text-blue-200 hover:text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  {c.label}
                </Link>
              ))}
          </div>
        </div>
      )}

      {/* Backdrop */}
      {(userMenuOpen || notifOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setUserMenuOpen(false);
            setNotifOpen(false);
          }}
        />
      )}
    </header>
  );
}
