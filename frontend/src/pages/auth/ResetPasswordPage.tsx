import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../lib/api';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';

export default function ResetPasswordPage() {
  const [form, setForm] = useState({ token: '', new_password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.new_password !== form.confirm) { toast.error('Mật khẩu không khớp'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword(form.token, form.new_password);
      toast.success('Đặt lại mật khẩu thành công!');
      navigate('/login');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Token không hợp lệ hoặc đã hết hạn');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="text-center mb-6">
            <div className="bg-blue-100 text-[#6B8FC4] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Lock size={28} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Đặt lại mật khẩu</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Reset Token</label>
              <input value={form.token} onChange={e => setForm({ ...form, token: e.target.value })} placeholder="Nhập token từ email" className="input-field font-mono text-sm" required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Mật khẩu mới</label>
              <input type="password" value={form.new_password} onChange={e => setForm({ ...form, new_password: e.target.value })} placeholder="Ít nhất 6 ký tự" className="input-field" required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Xác nhận mật khẩu</label>
              <input type="password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Nhập lại mật khẩu mới" className="input-field" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
              {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/login" className="text-sm text-[#6B8FC4]">← Quay lại đăng nhập</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
