import { useState, useEffect } from "react";
import { couponApi } from "../../lib/api";
import { Coupon } from "../../types";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  ToggleLeft,
  ToggleRight,
  Copy,
} from "lucide-react";
import { formatPrice } from "../../lib/utils";
import toast from "react-hot-toast";

interface CouponForm {
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  min_order_amount: number;
  max_discount: number | "";
  usage_limit: number | "";
  is_active: boolean;
  expires_at: string;
}

const defaultForm: CouponForm = {
  code: "",
  description: "",
  type: "percent",
  value: 10,
  min_order_amount: 0,
  max_discount: "",
  usage_limit: "",
  is_active: true,
  expires_at: "",
};

function formatDate(d: string) {
  return d ? new Date(d).toLocaleDateString("vi-VN") : "—";
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CouponForm>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await couponApi.list({ page: 1, limit: 100 });
      const data = res.data;

      // Backend hiện trả về mảng coupon trực tiếp, nhưng vẫn hỗ trợ fallback
      // nếu sau này API đổi sang dạng phân trang { items: [...] }.
      if (Array.isArray(data)) {
        setCoupons(data);
      } else {
        setCoupons(data?.items || []);
      }
    } catch {
      toast.error("Lỗi tải coupon");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleOpen = (c?: Coupon) => {
    if (c) {
      setEditingId(c.id);
      setForm({
        code: c.code,
        description: c.description || "",
        type: c.type,
        value: c.value,
        min_order_amount: c.min_order_amount,
        max_discount: c.max_discount ?? "",
        usage_limit: c.usage_limit ?? "",
        is_active: c.is_active,
        expires_at: c.expires_at ? c.expires_at.slice(0, 10) : "",
      });
    } else {
      setEditingId(null);
      setForm(defaultForm);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) {
      toast.error("Mã coupon là bắt buộc");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        max_discount:
          form.max_discount === "" ? null : Number(form.max_discount),
        usage_limit: form.usage_limit === "" ? null : Number(form.usage_limit),
        expires_at: form.expires_at
          ? new Date(form.expires_at).toISOString()
          : null,
      };
      if (editingId) {
        await couponApi.update(editingId, payload);
        toast.success("Đã cập nhật coupon");
      } else {
        await couponApi.create(payload);
        toast.success("Đã tạo coupon mới");
      }
      setModalOpen(false);
      load();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.error(e.response?.data?.detail || "Lỗi lưu coupon");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await couponApi.delete(id);
      toast.success("Đã xóa coupon");
      setDeleteConfirm(null);
      load();
    } catch {
      toast.error("Lỗi xóa coupon");
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Đã sao chép: ${code}`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800">
            Quản lý Mã Giảm Giá
          </h1>
          <p className="text-sm text-gray-500 mt-1">{coupons.length} coupon</p>
        </div>
        <button
          onClick={() => handleOpen()}
          className="flex items-center gap-2 bg-[#6B8FC4] hover:bg-[#5478b0] text-white font-semibold px-4 py-2.5 rounded-xl text-sm"
        >
          <Plus size={16} /> Tạo mã giảm giá
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Tổng coupon",
            value: coupons.length,
            color: "text-gray-800",
          },
          {
            label: "Đang hoạt động",
            value: coupons.filter((c) => c.is_active).length,
            color: "text-green-600",
          },
          {
            label: "Hết hạn/Tắt",
            value: coupons.filter((c) => !c.is_active).length,
            color: "text-[#6B8FC4]",
          },
          {
            label: "Lượt sử dụng",
            value: coupons.reduce((s, c) => s + c.used_count, 0),
            color: "text-blue-600",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-xl p-4 border border-gray-100"
          >
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">
                Mã
              </th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">
                Giảm giá
              </th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">
                Đơn tối thiểu
              </th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden xl:table-cell">
                Lượt dùng
              </th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">
                Hết hạn
              </th>
              <th className="text-center px-4 py-3 font-semibold text-gray-600">
                Trạng thái
              </th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-gray-100 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : coupons.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-gray-400"
                >
                  Chưa có mã giảm giá nào
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold bg-gray-100 px-2 py-1 rounded text-gray-800">
                        {c.code}
                      </span>
                      <button
                        onClick={() => handleCopyCode(c.code)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <Copy size={13} />
                      </button>
                    </div>
                    {c.description && (
                      <p className="text-xs text-gray-400 mt-0.5 max-w-[180px] truncate">
                        {c.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span
                      className={`font-semibold ${c.type === "percent" ? "text-orange-600" : "text-green-600"}`}
                    >
                      {c.type === "percent"
                        ? `-${c.value}%`
                        : `-${formatPrice(c.value)}`}
                    </span>
                    {c.max_discount && (
                      <p className="text-xs text-gray-400">
                        Tối đa {formatPrice(c.max_discount)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-600">
                    {c.min_order_amount > 0
                      ? formatPrice(c.min_order_amount)
                      : "Không giới hạn"}
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <span className="text-gray-700">{c.used_count}</span>
                    {c.usage_limit && (
                      <span className="text-gray-400">/{c.usage_limit}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                    {c.expires_at ? formatDate(c.expires_at) : "Không hết hạn"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${c.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                    >
                      {c.is_active ? "Hoạt động" : "Tắt"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpen(c)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Sửa"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(c.id)}
                        className="p-1.5 text-[#6B8FC4] hover:bg-blue-50 rounded-lg"
                        title="Xóa"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-screen overflow-y-auto">
            <div className="p-5 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-black text-gray-800">
                {editingId ? "Sửa mã giảm giá" : "Tạo mã giảm giá mới"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Mã coupon *
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        code: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="WELCOME10"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#6B8FC4]"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Loại giảm giá
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        type: e.target.value as "percent" | "fixed",
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                  >
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (₫)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Mô tả
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="Giảm 10% cho lần mua đầu tiên"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Giá trị giảm *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.value}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, value: Number(e.target.value) }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {form.type === "percent"
                      ? "VD: 10 → giảm 10%"
                      : "VD: 50000 → giảm 50.000₫"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Đơn tối thiểu (₫)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.min_order_amount}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        min_order_amount: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Giảm tối đa (₫)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.max_discount}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        max_discount:
                          e.target.value === "" ? "" : Number(e.target.value),
                      }))
                    }
                    placeholder="Trống = không giới hạn"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Giới hạn sử dụng
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.usage_limit}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        usage_limit:
                          e.target.value === "" ? "" : Number(e.target.value),
                      }))
                    }
                    placeholder="Trống = không giới hạn"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Ngày hết hạn
                </label>
                <input
                  type="date"
                  value={form.expires_at}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, expires_at: e.target.value }))
                  }
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6B8FC4]"
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, is_active: !f.is_active }))
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors ${form.is_active ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.is_active ? "translate-x-6" : "translate-x-0.5"}`}
                  />
                </button>
                <span className="text-sm font-medium text-gray-700">
                  {form.is_active ? "Đang hoạt động" : "Đã tắt"}
                </span>
              </label>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  {submitting
                    ? "Đang lưu..."
                    : editingId
                      ? "Lưu thay đổi"
                      : "Tạo coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDeleteConfirm(null)}
          />
          <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <Tag size={40} className="text-[#6B8FC4] mx-auto mb-3" />
            <h3 className="font-bold text-gray-800 mb-2">Xóa mã giảm giá?</h3>
            <p className="text-sm text-gray-500 mb-5">
              Thao tác này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-200 font-semibold py-2.5 rounded-xl text-sm"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-[#6B8FC4] text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-[#5478b0]"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
