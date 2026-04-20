import { useEffect, useState } from 'react';
import { productApi } from '../../lib/api';
import { Product, Category } from '../../types';
import { formatPrice } from '../../lib/utils';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProductForm {
  name: string; slug: string; description: string; price: string; original_price: string;
  stock: string; brand: string; image_url: string; category_id: string; is_active: boolean; is_featured: boolean; specs: string;
}

const emptyForm: ProductForm = { name: '', slug: '', description: '', price: '', original_price: '', stock: '', brand: '', image_url: '', category_id: '', is_active: true, is_featured: false, specs: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await productApi.list({ page, limit: 10, search: search || undefined });
      setProducts(res.data.items || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    productApi.getCategories().then(r => setCategories(r.data || []));
  }, []);

  useEffect(() => { load(); }, [page, search]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name, slug: p.slug, description: p.description || '', price: String(p.price),
      original_price: String(p.original_price || ''), stock: String(p.stock), brand: p.brand || '',
      image_url: p.image_url || '', category_id: String(p.category_id || ''), is_active: p.is_active,
      is_featured: p.is_featured, specs: p.specs || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        original_price: form.original_price ? parseFloat(form.original_price) : undefined,
        stock: parseInt(form.stock),
        category_id: form.category_id ? parseInt(form.category_id) : undefined,
        slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
      };
      if (editing) {
        await productApi.update(editing.id, data);
        toast.success('Cập nhật sản phẩm thành công!');
      } else {
        await productApi.create(data);
        toast.success('Thêm sản phẩm thành công!');
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Lỗi khi lưu sản phẩm');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Xóa sản phẩm "${name}"?`)) return;
    try {
      await productApi.delete(id);
      toast.success('Đã xóa sản phẩm!');
      load();
    } catch { toast.error('Không thể xóa sản phẩm'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý sản phẩm</h1>
          <p className="text-gray-500 text-sm">{total} sản phẩm</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Thêm sản phẩm</button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Tìm sản phẩm..." className="input-field pl-9" />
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
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Sản phẩm</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Danh mục</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Giá</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Tồn kho</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Trạng thái</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 object-contain bg-gray-50 rounded"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40'; }} />
                        <div>
                          <p className="font-medium text-gray-800 line-clamp-1 max-w-48">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#6B8FC4]">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-semibold ${p.stock === 0 ? 'text-[#6B8FC4]' : p.stock < 5 ? 'text-yellow-600' : 'text-green-600'}`}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.is_active ? 'Hoạt động' : 'Ẩn'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-700 p-1"><Pencil size={16} /></button>
                        <button onClick={() => handleDelete(p.id, p.name)} className="text-[#6B8FC4] hover:text-[#5478b0] p-1"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded text-sm ${p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>{p}</button>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-800">{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 block mb-1">Tên sản phẩm *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Giá bán *</label>
                  <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Giá gốc</label>
                  <input type="number" value={form.original_price} onChange={e => setForm({ ...form, original_price: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Tồn kho</label>
                  <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Thương hiệu</label>
                  <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Danh mục</label>
                  <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} className="input-field">
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">URL ảnh</label>
                  <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 block mb-1">Mô tả</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="input-field resize-none" />
                </div>
                <div className="col-span-2 flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 text-[#6B8FC4]" />
                    <span className="text-sm">Hiển thị</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 text-[#6B8FC4]" />
                    <span className="text-sm">Nổi bật (HOT)</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Đang lưu...' : 'Lưu sản phẩm'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
