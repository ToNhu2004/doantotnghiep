import { useEffect, useState } from 'react';
import { orderApi } from '../../lib/api';
import { Order } from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_LABEL, ORDER_STATUS_COLOR } from '../../lib/utils';
import { Search, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const ALL_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
const NEXT_STATUS: Record<string, string> = {
  pending: 'paid', paid: 'processing', processing: 'shipped', shipped: 'delivered',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderApi.adminAll({ page, limit: 10, search: search || undefined, status: filterStatus || undefined });
      setOrders(res.data.items || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, search, filterStatus]);

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    try {
      await orderApi.updateStatus(orderId, newStatus);
      toast.success(`Cập nhật trạng thái: ${ORDER_STATUS_LABEL[newStatus]}`);
      load();
    } catch { toast.error('Cập nhật thất bại'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý đơn hàng</h1>
          <p className="text-gray-500 text-sm">{total} đơn hàng</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-3 flex-wrap">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Tìm mã đơn, tên KH..." className="input-field pl-9 w-56" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="input-field appearance-none pr-8 w-48">
            <option value="">Tất cả trạng thái</option>
            {ALL_STATUSES.map(s => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><div className="spinner"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã đơn</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Khách hàng</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Ngày đặt</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Tổng tiền</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Trạng thái</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">#{order.order_code}</p>
                      <p className="text-xs text-gray-400">{order.items?.length} sản phẩm</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-800">{order.shipping_name}</p>
                      <p className="text-xs text-gray-400">{order.shipping_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#6B8FC4]">{formatPrice(order.total_amount)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLOR[order.status]}`}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {NEXT_STATUS[order.status] && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, NEXT_STATUS[order.status])}
                          className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-1 rounded font-medium transition-colors"
                        >
                          → {ORDER_STATUS_LABEL[NEXT_STATUS[order.status]]}
                        </button>
                      )}
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                          className="ml-1 text-xs bg-blue-50 text-[#6B8FC4] hover:bg-blue-100 px-2 py-1 rounded font-medium"
                        >
                          Hủy
                        </button>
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
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded text-sm ${p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}
