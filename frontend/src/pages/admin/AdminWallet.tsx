import { useEffect, useState, useCallback } from 'react';
import { depositApi } from '../../lib/api';
import { DepositRequestWithUser, DepositRequestStatus } from '../../types';
import { formatPrice, formatDate } from '../../lib/utils';
import { Wallet, Search, CheckCircle, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

type FilterStatus = '' | DepositRequestStatus;

const STATUS_LABEL: Record<DepositRequestStatus, string> = {
  pending: 'Dang cho',
  approved: 'Da duyet',
  rejected: 'Tu choi',
};

const STATUS_BADGE: Record<DepositRequestStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

interface ModalState {
  open: boolean;
  type: 'approve' | 'reject';
  item: DepositRequestWithUser | null;
}
export default function AdminWallet() {
  const [items, setItems] = useState<DepositRequestWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<ModalState>({ open: false, type: 'approve', item: null });
  const [adminNote, setAdminNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const totalPending = items.filter(i => i.status === 'pending').length;
  const totalApproved = items.filter(i => i.status === 'approved').length;
  const totalAmount = items.filter(i => i.status === 'approved').reduce((s, i) => s + i.amount, 0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await depositApi.adminList({ page, limit: 10, status: filterStatus || undefined });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } finally { setLoading(false); }
  }, [page, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const filteredItems = search.trim()
    ? items.filter(i => i.user.username.toLowerCase().includes(search.toLowerCase()) || i.user.full_name.toLowerCase().includes(search.toLowerCase()))
    : items;

  const openModal = (type: 'approve' | 'reject', item: DepositRequestWithUser) => {
    setModal({ open: true, type, item });
    setAdminNote('');
  };

  const closeModal = () => setModal({ open: false, type: 'approve', item: null });

  const handleAction = async () => {
    if (!modal.item) return;
    if (modal.type === 'reject' && !adminNote.trim()) {
      toast.error('Vui long nhap ly do tu choi');
      return;
    }
    setActionLoading(true);
    try {
      if (modal.type === 'approve') {
        await depositApi.approve(modal.item.id, { admin_note: adminNote.trim() || undefined });
        toast.success('Da duyet yeu cau nap tien');
      } else {
        await depositApi.reject(modal.item.id, { admin_note: adminNote.trim() });
        toast.success('Da tu choi yeu cau nap tien');
      }
      closeModal();
      load();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Thao tac that bai');
    } finally { setActionLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Wallet size={22} className="text-[#6B8FC4]" /> Quan ly nap tien
          </h1>
          <p className="text-gray-500 text-sm">{total} yeu cau</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Dang cho duyet</p>
          <p className="text-2xl font-bold text-yellow-600">{totalPending}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Da duyet (trang hien tai)</p>
          <p className="text-2xl font-bold text-green-600">{totalApproved}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Tong tien da duyet</p>
          <p className="text-2xl font-bold text-[#6B8FC4]">{formatPrice(totalAmount)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-3 flex-wrap">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tim theo ten nguoi dung..." className="input-field pl-9 w-56" />
        </div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value as FilterStatus); setPage(1); }} className="input-field w-44">
          <option value="">Tat ca trang thai</option>
          <option value="pending">Dang cho</option>
          <option value="approved">Da duyet</option>
          <option value="rejected">Tu choi</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><div className="spinner"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">ID</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Nguoi dung</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">So tien</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Ghi chu</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Trang thai</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Ngay tao</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Thao tac</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredItems.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-500">Khong co yeu cau nao</td></tr>
                ) : filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">#{item.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{item.user.full_name}</p>
                      <p className="text-xs text-gray-400">@{item.user.username}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#6B8FC4]">{formatPrice(item.amount)}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[140px]">
                      <p className="truncate text-xs">{item.note || '-'}</p>
                      {item.admin_note && item.status === 'rejected' && (
                        <p className="text-xs text-red-500 truncate">Admin: {item.admin_note}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ' + STATUS_BADGE[item.status]}>
                        {item.status === 'approved' && <CheckCircle size={12} />}
                        {item.status === 'rejected' && <XCircle size={12} />}
                        {item.status === 'pending' && <Clock size={12} />}
                        {STATUS_LABEL[item.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(item.created_at)}</td>
                    <td className="px-4 py-3 text-center">
                      {item.status === 'pending' ? (
                        <div className="flex gap-1 justify-center">
                          <button onClick={() => openModal('approve', item)} className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-2 py-1 rounded font-medium">Duyet</button>
                          <button onClick={() => openModal('reject', item)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1 rounded font-medium">Tu choi</button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">{item.reviewed_at ? formatDate(item.reviewed_at) : '-'}</span>
                      )}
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
            <button key={p} onClick={() => setPage(p)} className={'w-9 h-9 rounded text-sm ' + (p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-300 text-gray-700')}>{p}</button>
          ))}
        </div>
      )}

      {modal.open && modal.item && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-800 mb-2 text-lg">
              {modal.type === 'approve' ? 'Xac nhan duyet yeu cau' : 'Tu choi yeu cau'}
            </h3>
            <p className="text-gray-600 mb-4 text-sm">
              {modal.type === 'approve'
                ? 'Duyet yeu cau nap ' + formatPrice(modal.item.amount) + ' cho ' + modal.item.user.full_name + '?'
                : 'Tu choi yeu cau nap ' + formatPrice(modal.item.amount) + ' cua ' + modal.item.user.full_name + '?'}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {modal.type === 'reject' ? 'Ly do tu choi *' : 'Ghi chu admin (tuy chon)'}
              </label>
              <textarea
                value={adminNote}
                onChange={e => setAdminNote(e.target.value)}
                className="input-field w-full resize-none"
                rows={3}
                placeholder={modal.type === 'reject' ? 'Nhap ly do tu choi...' : 'Ghi chu (tuy chon)'}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={closeModal} className="btn-secondary" disabled={actionLoading}>Huy</button>
              <button
                onClick={handleAction}
                disabled={actionLoading}
                className={'px-4 py-2 rounded-lg font-medium text-sm text-white disabled:opacity-60 ' + (modal.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700')}
              >
                {actionLoading ? 'Dang xu ly...' : (modal.type === 'approve' ? 'Xac nhan duyet' : 'Tu choi')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
