import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store';
import { authApi } from '../../lib/api';
import toast from 'react-hot-toast';
import { User, Lock, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [profileForm, setProfileForm] = useState({ full_name: '', phone: '', address: '' });
  const [pwdForm, setPwdForm] = useState({ old_password: '', new_password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (user) setProfileForm({ full_name: user.full_name, phone: user.phone || '', address: user.address || '' });
  }, [user]);

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.updateMe(profileForm);
      updateUser(res.data);
      toast.success('Cập nhật thông tin thành công!');
    } catch { toast.error('Cập nhật thất bại'); }
    finally { setLoading(false); }
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.new_password !== pwdForm.confirm) { toast.error('Mật khẩu không khớp'); return; }
    setPwdLoading(true);
    try {
      await authApi.changePassword(pwdForm.old_password, pwdForm.new_password);
      toast.success('Đổi mật khẩu thành công!');
      setPwdForm({ old_password: '', new_password: '', confirm: '' });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Đổi mật khẩu thất bại');
    } finally { setPwdLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Tài khoản của tôi</h1>

      {/* Profile info */}
      <div className="card p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><User size={18} className="text-[#6B8FC4]" /> Thông tin cá nhân</h2>
        <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
          <span className="text-gray-500">Email: </span><strong>{user?.email}</strong>
          <span className="ml-4 text-gray-500">Vai trò: </span>
          <span className={`font-semibold ${user?.role === 'admin' ? 'text-[#6B8FC4]' : 'text-blue-600'}`}>{user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</span>
        </div>
        <form onSubmit={handleProfile} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Họ tên</label>
            <input value={profileForm.full_name} onChange={e => setProfileForm({ ...profileForm, full_name: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Số điện thoại</label>
            <input value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="0901234567" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Địa chỉ</label>
            <input value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} placeholder="Địa chỉ mặc định" className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary gap-2 disabled:opacity-60">
            <Save size={16} /> {loading ? 'Đang lưu...' : 'Lưu thông tin'}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Lock size={18} className="text-[#6B8FC4]" /> Đổi mật khẩu</h2>
        <form onSubmit={handlePassword} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Mật khẩu hiện tại</label>
            <input type="password" value={pwdForm.old_password} onChange={e => setPwdForm({ ...pwdForm, old_password: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Mật khẩu mới</label>
            <input type="password" value={pwdForm.new_password} onChange={e => setPwdForm({ ...pwdForm, new_password: e.target.value })} placeholder="Ít nhất 6 ký tự" className="input-field" required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Xác nhận mật khẩu mới</label>
            <input type="password" value={pwdForm.confirm} onChange={e => setPwdForm({ ...pwdForm, confirm: e.target.value })} className="input-field" required />
          </div>
          <button type="submit" disabled={pwdLoading} className="btn-primary gap-2 disabled:opacity-60">
            <Lock size={16} /> {pwdLoading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  );
}
