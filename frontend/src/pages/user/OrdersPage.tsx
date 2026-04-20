import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../lib/api';
import { Order } from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_LABEL, ORDER_STATUS_COLOR } from '../../lib/utils';
import { Package, ChevronRight } from 'lucide-react';

const STATUS_TABS = ['all', 'pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    orderApi.myOrders({ page, limit: 10, status: activeTab !== 'all' ? activeTab : undefined })
      .then(r => {
        setOrders(r.data.items || []);
        setPages(r.data.pages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab, page]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2"><Package size={24} className="text-[#6B8FC4]" /> Đơn hàng của tôi</h1>

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto mb-6 bg-white rounded-lg p-1 shadow-sm">
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => { setActiveTab(s); setPage(1); }}
            className={`px-3 py-1.5 rounded text-sm whitespace-nowrap transition-colors font-medium ${activeTab === s ? 'bg-[#6B8FC4] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {s === 'all' ? 'Tất cả' : ORDER_STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="spinner"></div></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <Package size={48} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">Không có đơn hàng nào</p>
          <Link to="/products" className="btn-primary mt-4 inline-flex">Mua sắm ngay</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-semibold text-gray-800">#{order.order_code}</span>
                  <span className="text-sm text-gray-500 ml-3">{formatDate(order.created_at)}</span>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ORDER_STATUS_COLOR[order.status]}`}>
                  {ORDER_STATUS_LABEL[order.status]}
                </span>
              </div>
              <div className="flex gap-2 mb-3 overflow-x-auto">
                {(order.items || []).slice(0, 3).map(item => (
                  <img key={item.id} src={item.product?.image_url || 'https://via.placeholder.com/48'} alt="" className="w-12 h-12 object-contain bg-gray-50 rounded border border-gray-100 flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48'; }} />
                ))}
                {order.items?.length > 3 && (
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500 flex-shrink-0">+{order.items.length - 3}</div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">{order.items?.length || 0} sản phẩm · <strong className="text-[#6B8FC4]">{formatPrice(order.total_amount)}</strong></div>
                <Link to={`/orders/${order.id}`} className="flex items-center gap-1 text-sm text-[#6B8FC4] hover:text-[#5478b0] font-medium">
                  Xem chi tiết <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded text-sm ${p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-300 text-gray-700 hover:border-[#6B8FC4]'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}
