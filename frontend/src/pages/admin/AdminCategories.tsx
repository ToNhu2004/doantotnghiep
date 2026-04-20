import { useState, useEffect } from 'react';
import { productApi } from '../../lib/api';
import { Category } from '../../types';
import { Plus, Edit, Trash2, Tag, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  image_url: string;
}

const defaultForm: CategoryForm = { name: '', slug: '', description: '', image_url: '' };

function slugify(s: string) {
  return s.toLowerCase()
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
    .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
    .replace(/[ìíịỉĩ]/g, 'i')
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
    .replace(/[ùúụủũưừứựửữ]/g, 'u')
    .replace(/[ỳýỵỷỹ]/g, 'y')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryForm>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await productApi.getCategories();
      setCategories(res.data || []);
    } catch { toast.error('Lỗi tải danh mục'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleOpen = (cat?: Category) => {
    if (cat) {
      setEditingId(cat.id);
      setForm({ name: cat.name, slug: cat.slug, description: cat.description || '', image_url: cat.image_url || '' });
    } else {
      setEditingId(null);
      setForm(defaultForm);
    }
    setModalOpen(true);
  };

  const handleNameChange = (name: string) => {
    setForm(f => ({ ...f, name, slug: editingId ? f.slug : slugify(name) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) { toast.error('Tên và slug là bắt buộc'); return; }
    setSubmitting(true);
    try {
      if (editingId) {
        await productApi.updateCategory(editingId, form);
        toast.success('Đã cập nhật danh mục');
      } else {
        await productApi.createCategory(form);
        toast.success('Đã thêm danh mục mới');
      }
      setModalOpen(false);
      load();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.error(e.response?.data?.detail || 'Lỗi lưu danh mục');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id: number) => {
    try {
      await productApi.deleteCategory(id);
      toast.success('Đã xóa danh mục');
      setDeleteConfirm(null);
      load();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.error(e.response?.data?.detail || 'Lỗi xóa danh mục');
    }
  };

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800">Quản lý Danh Mục</h1>
          <p className="text-sm text-gray-500 mt-1">{categories.length} danh mục</p>
        </div>
        <button
          onClick={() => handleOpen()}
          className="flex items-center gap-2 bg-[#6B8FC4] hover:bg-[#5478b0] text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
        >
          <Plus size={16} /> Thêm danh mục
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm danh mục..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm w-full focus:outline-none focus:border-[#6B8FC4]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Danh mục</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Slug</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Mô tả</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse w-32" /></td>
                  <td className="px-4 py-3 hidden md:table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse w-24" /></td>
                  <td className="px-4 py-3 hidden lg:table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse w-40" /></td>
                  <td className="px-4 py-3" />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-12 text-center text-gray-400">Không tìm thấy danh mục</td></tr>
            ) : (
              filtered.map((cat) => (
                <tr key={cat.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {cat.image_url ? (
                        <img src={cat.image_url} alt={cat.name} className="w-8 h-8 rounded-lg object-cover bg-gray-100"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Tag size={14} className="text-[#6B8FC4]" />
                        </div>
                      )}
                      <span className="font-medium text-gray-800">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{cat.slug}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">{cat.description || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpen(cat)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Sửa"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(cat.id)}
                        className="p-1.5 text-[#6B8FC4] hover:bg-blue-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="p-5 border-b border-gray-100">
              <h2 className="font-black text-gray-800">{editingId ? 'Sửa danh mục' : 'Thêm danh mục mới'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Tên danh mục *</label>
                <input
                  type="text" value={form.name} onChange={e => handleNameChange(e.target.value)}
                  placeholder="VD: Laptop Gaming"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Slug *</label>
                <input
                  type="text" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                  placeholder="laptop-gaming"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#6B8FC4]"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">Dùng cho URL: /products?category_slug={form.slug || 'slug'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Mô tả</label>
                <input
                  type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Mô tả ngắn về danh mục"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">URL hình ảnh</label>
                <input
                  type="url" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm hover:bg-gray-50">
                  Hủy
                </button>
                <button type="submit" disabled={submitting} className="flex-1 bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">
                  {submitting ? 'Đang lưu...' : (editingId ? 'Lưu thay đổi' : 'Thêm danh mục')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <Trash2 size={40} className="text-[#6B8FC4] mx-auto mb-3" />
            <h3 className="font-bold text-gray-800 mb-2">Xóa danh mục?</h3>
            <p className="text-sm text-gray-500 mb-5">Thao tác này không thể hoàn tác. Sản phẩm thuộc danh mục này sẽ không bị xóa.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-200 font-semibold py-2.5 rounded-xl text-sm">Hủy</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 bg-[#6B8FC4] text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-[#5478b0]">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
