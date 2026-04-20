import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../lib/api';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ token?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      setResult(res.data);
      toast.success('Đã gửi thông tin đặt lại mật khẩu!');
    } catch {
      toast.error('Có lỗi xảy ra, vui lòng thử lại');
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
              <Mail size={28} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Quên mật khẩu</h1>
            <p className="text-gray-500 text-sm mt-1">Nhập email để nhận link đặt lại mật khẩu</p>
          </div>

          {result ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
                <p className="font-semibold mb-2">✅ Đã tạo token đặt lại mật khẩu!</p>
                <p className="text-xs text-gray-600 mb-2">(Trong môi trường production, sẽ gửi qua email)</p>
                {result.token && (
                  <div className="bg-white rounded p-2 break-all font-mono text-xs border border-green-200">
                    <p className="text-gray-500 mb-1">Token:</p>
                    <p className="text-green-700">{result.token}</p>
                  </div>
                )}
              </div>
              <Link to="/reset-password" className="btn-primary w-full justify-center">
                Đặt lại mật khẩu →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Email đăng ký</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" className="input-field" required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
                {loading ? 'Đang xử lý...' : 'Gửi yêu cầu'}
              </button>
            </form>
          )}

          <div className="mt-4 text-center">
            <Link to="/login" className="text-sm text-[#6B8FC4] hover:text-[#5478b0]">← Quay lại đăng nhập</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
