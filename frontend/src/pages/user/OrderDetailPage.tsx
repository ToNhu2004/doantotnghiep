import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderApi } from '../../lib/api';
import { Order } from '../../types';
import { formatPrice, formatDate, ORDER_STATUS_LABEL, ORDER_STATUS_COLOR } from '../../lib/utils';
import { Package, MapPin, Phone, ArrowLeft, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!id) return;
    orderApi.get(parseInt(id)).then(r => setOrder(r.data)).catch(() => setOrder(null)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!order || !confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;
    setCancelling(true);
    try {
      await orderApi.cancel(order.id);
      setOrder({ ...order, status: 'cancelled' });
      toast.success('Đã hủy đơn hàng thành công!');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Không thể hủy đơn hàng');
    } finally { setCancelling(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  if (!order) return <div className="text-center py-20 text-gray-500">Không tìm thấy đơn hàng</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/orders" className="text-gray-500 hover:text-[#6B8FC4]"><ArrowLeft size={20} /></Link>
        <h1 className="text-xl font-bold text-gray-800">Đơn hàng #{order.order_code}</h1>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ml-auto ${ORDER_STATUS_COLOR[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      {/* Status timeline */}
      <div className="card p-5 mb-4">
        <div className="flex justify-between items-center">
          {['pending', 'paid', 'processing', 'shipped', 'delivered'].map((s, i) => {
            const statuses = ['pending', 'paid', 'processing', 'shipped', 'delivered'];
            const currentIdx = statuses.indexOf(order.status);
            const isCompleted = statuses.indexOf(s) <= currentIdx && order.status !== 'cancelled';
            return (
              <div key={s} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i + 1}
                </div>
                <span className={`text-xs mt-1 text-center ${isCompleted ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
                  {ORDER_STATUS_LABEL[s]}
                </span>
                {i < 4 && <div className={`h-0.5 w-full mt-4 -mx-2 ${isCompleted && statuses.indexOf(statuses[i+1]) <= currentIdx ? 'bg-green-500' : 'bg-gray-200'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Shipping info */}
        <div className="card p-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><MapPin size={16} className="text-[#6B8FC4]" /> Thông tin giao hàng</h3>
          <div className="text-sm space-y-1 text-gray-700">
            <p className="font-medium">{order.shipping_name}</p>
            <p className="flex items-center gap-1"><Phone size={12} /> {order.shipping_phone}</p>
            <p className="text-gray-500">{order.shipping_address}</p>
            {order.note && <p className="text-gray-500 italic">Ghi chú: {order.note}</p>}
          </div>
        </div>

        {/* Payment info */}
        <div className="card p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Thanh toán</h3>
          <div className="text-sm space-y-2">
            <div className="flex justify-between text-gray-600"><span>Phương thức</span><span className="font-medium">{order.payment_method === 'wallet' ? '💰 Ví NTech' : order.payment_method}</span></div>
            <div className="flex justify-between text-gray-600"><span>Ngày đặt</span><span>{formatDate(order.created_at)}</span></div>
            <hr className="border-gray-100" />
            <div className="flex justify-between font-bold text-base"><span>Tổng tiền</span><span className="text-[#6B8FC4]">{formatPrice(order.total_amount)}</span></div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card p-4 mb-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Package size={16} className="text-[#6B8FC4]" /> Sản phẩm ({order.items?.length})</h3>
        <div className="space-y-3">
          {(order.items || []).map(item => (
            <div key={item.id} className="flex gap-3 py-2 border-b border-gray-100 last:border-0">
              <img src={item.product?.image_url || 'https://via.placeholder.com/56'} alt="" className="w-14 h-14 object-contain bg-gray-50 rounded"
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/56'; }} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800 line-clamp-2">{item.product?.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">x{item.quantity} · {formatPrice(item.unit_price)}/cái</p>
              </div>
              <div className="text-sm font-semibold text-[#6B8FC4]">{formatPrice(item.subtotal)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Cancel button */}
      {['pending', 'paid'].includes(order.status) && (
        <button onClick={handleCancel} disabled={cancelling} className="btn-outline text-gray-600 border-gray-300 hover:border-[#6B8FC4] hover:text-[#6B8FC4] gap-2 disabled:opacity-60">
          <X size={16} /> {cancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
        </button>
      )}
    </div>
  );
}
