import { useEffect, useState } from 'react';
import { adminApi, walletApi } from '../../lib/api';
import { User } from '../../types';
import { formatPrice, formatDate } from '../../lib/utils';
import { Search, Wallet, Shield, Ban } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [topupTarget, setTopupTarget] = useState<User | null>(null);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.users({ page, limit: 10, search: search || undefined });
      setUsers(res.data.items || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, search]);

  const handleToggle = async (id: number) => {
    try {
      await adminApi.toggleUser(id);
      toast.success('Cập nhật trạng thái người dùng!');
      load();
    } catch { toast.error('Thao tác thất bại'); }
  };

  const handleChangeRole = async (id: number, role: string) => {
    if (!confirm(`Đổi vai trò thành ${role}?`)) return;
    try {
      await adminApi.changeRole(id, role);
      toast.success('Đã cập nhật quyền!');
      load();
    } catch { toast.error('Thao tác thất bại'); }
  };

  const handleTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topupTarget) return;
    const amt = parseInt(topupAmount);
    if (!amt || amt < 1000) { toast.error('Số tiền không hợp lệ'); return; }
    setTopupLoading(true);
    try {
      await walletApi.adminTopup(topupTarget.id, amt);
      toast.success(`Nạp ${formatPrice(amt)} cho ${topupTarget.full_name} thành công!`);
      setTopupTarget(null);
      setTopupAmount('');
      load();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Nạp tiền thất bại');
    } finally { setTopupLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý người dùng</h1>
          <p className="text-gray-500 text-sm">{total} tài khoản</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Tìm tên, email..." className="input-field pl-9" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><div className="spinner"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Người dùng</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Ngày tham gia</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Số dư ví</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Vai trò</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Trạng thái</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{user.full_name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                      <p className="text-xs text-gray-400">{user.phone || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(user.created_at)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-600">{formatPrice(user.wallet_balance)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.role === 'admin' ? 'bg-blue-100 text-[#5478b0]' : 'bg-blue-100 text-blue-700'}`}>
                        {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {user.is_active ? 'Hoạt động' : 'Bị khóa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => { setTopupTarget(user); setTopupAmount(''); }} title="Nạp tiền" className="p-1.5 text-green-600 hover:bg-green-50 rounded"><Wallet size={15} /></button>
                        <button onClick={() => handleChangeRole(user.id, user.role === 'admin' ? 'user' : 'admin')} title="Đổi vai trò" className="p-1.5 text-purple-600 hover:bg-purple-50 rounded"><Shield size={15} /></button>
                        <button onClick={() => handleToggle(user.id)} title="Khóa/Mở khóa" className="p-1.5 text-[#6B8FC4] hover:bg-blue-50 rounded"><Ban size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded text-sm ${p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>{p}</button>
          ))}
        </div>
      )}

      {/* Topup Modal */}
      {topupTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-gray-800 mb-1">Nạp tiền cho người dùng</h3>
            <p className="text-sm text-gray-500 mb-4">{topupTarget.full_name} · Số dư: <strong>{formatPrice(topupTarget.wallet_balance)}</strong></p>
            <form onSubmit={handleTopup} className="space-y-3">
              <input type="number" value={topupAmount} onChange={e => setTopupAmount(e.target.value)} placeholder="Số tiền (VND)" className="input-field" min="1000" step="1000" required />
              <div className="flex gap-2">
                <button type="submit" disabled={topupLoading} className="btn-primary flex-1 justify-center disabled:opacity-60">
                  {topupLoading ? 'Đang nạp...' : 'Nạp tiền'}
                </button>
                <button type="button" onClick={() => setTopupTarget(null)} className="btn-secondary">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
