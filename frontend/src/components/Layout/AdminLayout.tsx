import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, ChevronRight,
  LogOut, Tag, Folder, BarChart2, Settings, MessageSquare, Wallet
} from 'lucide-react';
import { useAuthStore } from '../../store';
import { useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/products', label: 'Sản phẩm', icon: Package },
  { path: '/admin/categories', label: 'Danh mục', icon: Folder },
  { path: '/admin/orders', label: 'Đơn hàng', icon: ShoppingBag },
  { path: '/admin/coupons', label: 'Mã giảm giá', icon: Tag },
  { path: '/admin/users', label: 'Người dùng', icon: Users },
  { path: '/admin/chat', label: 'Live Chat', icon: MessageSquare },
  { path: '/admin/wallet', label: 'Quản lý ví', icon: Wallet },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeItem = navItems.find(n =>
    n.path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(n.path)
  );

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col flex-shrink-0">
        {/* Brand */}
        <div className="p-5 border-b border-gray-700/50">
          <Link to="/" className="flex items-center gap-2 mb-3">
            <div className="bg-[#6B8FC4] text-white font-black text-lg px-2.5 py-1 rounded">N</div>
            <span className="font-bold text-white">Tech</span>
          </Link>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-8 h-8 rounded-full bg-[#6B8FC4]/30 flex items-center justify-center text-[#6B8FC4] font-bold text-sm">
              {user?.full_name?.[0] || 'A'}
            </div>
            <div>
              <p className="text-sm font-semibold text-white truncate max-w-[140px]">{user?.full_name}</p>
              <p className="text-xs text-[#6B8FC4] font-medium">Quản trị viên</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto">
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider px-3 mb-2">Quản lý</p>
          <ul className="space-y-0.5">
            {navItems.map(({ path, label, icon: Icon }) => {
              const isActive = path === '/admin'
                ? location.pathname === '/admin'
                : location.pathname.startsWith(path);
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                      isActive
                        ? 'bg-[#6B8FC4] text-white shadow-sm'
                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                    {isActive && <ChevronRight size={13} className="ml-auto opacity-60" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-700/50 space-y-0.5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white text-sm transition-colors"
          >
            <Settings size={17} /> Về trang chủ
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#6B8FC4] hover:bg-gray-800 w-full text-sm transition-colors"
          >
            <LogOut size={17} /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/admin" className="text-gray-400 hover:text-[#6B8FC4] transition-colors">Admin</Link>
            {activeItem && activeItem.path !== '/admin' && (
              <>
                <ChevronRight size={13} className="text-gray-300" />
                <span className="text-gray-700 font-semibold">{activeItem.label}</span>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
