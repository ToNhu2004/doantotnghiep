import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useCartStore, useAuthStore, useNotifStore } from '../store';
import { orderApi, couponApi } from '../lib/api';
import { formatPrice } from '../lib/utils';
import { ShoppingBag, Wallet, MapPin, Tag, CheckCircle, X, ChevronRight, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { user, updateUser } = useAuthStore();
  const { triggerRefresh } = useNotifStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    shipping_name: user?.full_name || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address || '',
    note: '',
    payment_method: 'wallet',
  });

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string; discount: number; message: string;
  } | null>(null);

  // Filter to only selected items passed from CartPage
  const selectedIds: number[] = location.state?.selectedIds || [];
  const selectedItems = selectedIds.length > 0
    ? items.filter(i => selectedIds.includes(i.product.id))
    : items;

  const cartTotal = selectedItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discountAmount = appliedCoupon?.discount || 0;
  const finalTotal = Math.max(cartTotal - discountAmount, 0);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await couponApi.apply(couponCode.trim(), cartTotal);
      const data = res.data;
      if (data.valid) {
        setAppliedCoupon({ code: couponCode.trim().toUpperCase(), discount: data.discount_amount, message: data.message });
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Không thể áp dụng mã giảm giá');
    } finally {
      setCouponLoading(false); }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.shipping_name || !form.shipping_phone || !form.shipping_address) {
      toast.error('Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }
    if (form.payment_method === 'wallet' && user && user.wallet_balance < finalTotal) {
      toast.error(`Số dư ví không đủ. Cần ${formatPrice(finalTotal)}, có ${formatPrice(user.wallet_balance)}`);
      return;
    }
    setLoading(true);
    try {
      const orderData = {
        items: selectedItems.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
        coupon_code: appliedCoupon?.code || undefined,
        ...form,
      };
      const res = await orderApi.create(orderData);
      clearCart();
      if (user && form.payment_method === 'wallet') {
        updateUser({ ...user, wallet_balance: user.wallet_balance - finalTotal });
      }
      // Trigger notification refresh in Navbar
      triggerRefresh();
      toast.success('Đặt hàng thành công! 🎉');
      navigate(`/orders/${res.data.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Đặt hàng thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link to="/cart" className="hover:text-[#6B8FC4]">Giỏ hàng</Link>
        <ChevronRight size={14} />
        <span className="text-gray-800 font-semibold">Thanh toán</span>
      </div>

      <h1 className="text-2xl font-black text-gray-800 mb-6">Xác Nhận Đơn Hàng</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Shipping + Payment */}
          <div className="lg:col-span-2 space-y-4">
            {/* Shipping */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-[#6B8FC4]" /> Thông tin giao hàng
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Họ tên *</label>
                  <input
                    name="shipping_name" value={form.shipping_name} onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Số điện thoại *</label>
                  <input
                    name="shipping_phone" value={form.shipping_phone} onChange={handleChange}
                    placeholder="0901234567"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 block mb-1">Địa chỉ giao hàng *</label>
                  <input
                    name="shipping_address" value={form.shipping_address} onChange={handleChange}
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 block mb-1">Ghi chú đơn hàng</label>
                  <textarea
                    name="note" value={form.note} onChange={handleChange}
                    placeholder="Giao hàng giờ hành chính, gọi trước khi giao..."
                    rows={2}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4] resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Coupon code */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Tag size={18} className="text-[#6B8FC4]" /> Mã giảm giá
              </h2>
              {appliedCoupon ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-green-700">{appliedCoupon.code}</p>
                    <p className="text-xs text-green-600">{appliedCoupon.message}</p>
                  </div>
                  <span className="text-sm font-bold text-green-700 mr-2">-{formatPrice(appliedCoupon.discount)}</span>
                  <button type="button" onClick={handleRemoveCoupon} className="text-gray-400 hover:text-[#6B8FC4]">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Nhập mã giảm giá (VD: WELCOME10)"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4] uppercase"
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleApplyCoupon())}
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim() || couponLoading}
                    className="bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
                  >
                    {couponLoading ? '...' : 'Áp dụng'}
                  </button>
                </div>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Mã thử: <span className="font-mono bg-gray-100 px-1 rounded">WELCOME10</span>, <span className="font-mono bg-gray-100 px-1 rounded">NTECH50K</span>, <span className="font-mono bg-gray-100 px-1 rounded">SUMMER2024</span>
              </p>
            </div>

            {/* Payment method */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Wallet size={18} className="text-[#6B8FC4]" /> Phương thức thanh toán
              </h2>
              <div className="space-y-3">
                {/* Wallet payment */}
                <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${form.payment_method === 'wallet' ? 'border-[#6B8FC4] bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment_method" value="wallet" checked={form.payment_method === 'wallet'} onChange={handleChange} className="text-[#6B8FC4]" />
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Wallet size={20} className="text-[#6B8FC4]" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">Ví NTech</div>
                    <div className="text-xs text-gray-500">
                      Số dư: <strong className={user && user.wallet_balance >= finalTotal ? 'text-green-600' : 'text-[#6B8FC4]'}>
                        {formatPrice(user?.wallet_balance || 0)}
                      </strong>
                      {user && user.wallet_balance < finalTotal && (
                        <span className="text-[#6B8FC4] ml-2">⚠ Không đủ số dư</span>
                      )}
                    </div>
                  </div>
                  {user && user.wallet_balance < finalTotal && (
                    <Link to="/wallet" className="text-xs text-[#6B8FC4] border border-[#6B8FC4] rounded-lg px-2 py-1 hover:bg-blue-50 flex-shrink-0">
                      Nạp thêm →
                    </Link>
                  )}
                </label>

                {/* COD payment */}
                <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${form.payment_method === 'cod' ? 'border-[#6B8FC4] bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment_method" value="cod" checked={form.payment_method === 'cod'} onChange={handleChange} className="text-[#6B8FC4]" />
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Truck size={20} className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">Thanh toán khi nhận hàng (COD)</div>
                    <div className="text-xs text-gray-500">Trả tiền mặt khi nhận hàng tại nhà</div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#6B8FC4]" /> Đơn hàng ({selectedItems.length} sản phẩm)
              </h3>

              {/* Item list */}
              <div className="space-y-3 text-sm max-h-64 overflow-y-auto mb-4">
                {selectedItems.map(({ product, quantity }) => (
                  <div key={product.id} className="flex gap-3">
                    <div className="w-12 h-12 bg-gray-50 rounded-lg flex-shrink-0 overflow-hidden">
                      <img
                        src={product.image_url || 'https://via.placeholder.com/48'}
                        alt={product.name}
                        className="w-full h-full object-contain p-1"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48'; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 line-clamp-2 font-medium">{product.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">x{quantity} × {formatPrice(product.price)}</p>
                    </div>
                    <span className="text-sm font-bold text-gray-800 flex-shrink-0">{formatPrice(product.price * quantity)}</span>
                  </div>
                ))}
              </div>

              <hr className="border-gray-100 my-3" />

              {/* Price breakdown */}
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span className="text-green-600 font-medium">Miễn phí</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span className="flex items-center gap-1">
                      <Tag size={12} /> Mã {appliedCoupon.code}
                    </span>
                    <span>-{formatPrice(appliedCoupon.discount)}</span>
                  </div>
                )}
                <hr className="border-gray-100" />
                <div className="flex justify-between font-black text-base">
                  <span>Tổng thanh toán</span>
                  <span className="text-[#6B8FC4] text-lg">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Đang xử lý...
                  </span>
                ) : (
                  <span>✓ Đặt hàng · {formatPrice(finalTotal)}</span>
                )}
              </button>

              <p className="text-xs text-gray-400 text-center mt-3">
                Bằng cách đặt hàng, bạn đồng ý với <Link to="/terms" className="underline hover:text-[#6B8FC4]">Điều khoản dịch vụ</Link>
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
