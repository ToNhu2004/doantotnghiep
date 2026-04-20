import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../lib/api';
import { useAuthStore } from '../../store';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', username: '', full_name: '', phone: '', password: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Mật khẩu xác nhận không khớp'); return; }
    if (form.password.length < 6) { toast.error('Mật khẩu phải ít nhất 6 ký tự'); return; }
    setLoading(true);
    try {
      const res = await authApi.register({ email: form.email, username: form.username, full_name: form.full_name, phone: form.phone, password: form.password });
      setAuth(res.data.user, res.data.access_token);
      toast.success('Đăng ký thành công!');
      navigate('/');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2 justify-center mb-4">
              <div className="bg-[#6B8FC4] text-white font-black text-2xl px-4 py-1.5 rounded">N</div>
              <span className="font-bold text-xl text-gray-800">Tech</span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Đăng ký tài khoản</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Họ tên *</label>
                <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Nguyễn Văn A" className="input-field" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Username *</label>
                <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="nguyenvana" className="input-field" required />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" className="input-field" required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Số điện thoại</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="0901234567" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Mật khẩu *</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Ít nhất 6 ký tự" className="input-field pr-10" required />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Xác nhận mật khẩu *</label>
              <input type="password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Nhập lại mật khẩu" className="input-field" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base disabled:opacity-60">
              {loading ? 'Đang đăng ký...' : 'Đăng ký'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-[#6B8FC4] font-semibold hover:text-[#5478b0]">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
