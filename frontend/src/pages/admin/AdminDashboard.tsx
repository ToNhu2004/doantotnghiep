import { useEffect, useState } from "react";
import { adminApi } from "../../lib/api";
import { RevenueStats } from "../../types";
import { formatPrice } from "../../lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Download,
} from "lucide-react";

type GroupBy = "day_of_week" | "week_of_month" | "month_of_year";

const GROUP_LABEL: Record<GroupBy, string> = {
  day_of_week: "ngày trong tuần",
  week_of_month: "tuần trong tháng",
  month_of_year: "tháng trong năm",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [groupBy, setGroupBy] = useState<GroupBy>("month_of_year");
  const now = new Date();
  const [year, setYear] = useState<number>(now.getFullYear());
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [week, setWeek] = useState<number>(1);

  useEffect(() => {
    setLoading(true);
    adminApi
      .stats({ group_by: groupBy, year, month, week })
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, [groupBy, year, month, week]);

  const currentRevenueLabel = `Tổng doanh thu (${GROUP_LABEL[stats?.group_by || groupBy]})`;
  const yearOptions = Array.from(
    { length: 6 },
    (_, i) => now.getFullYear() - i,
  );
  const maxWeeksInMonth = Math.ceil(new Date(year, month, 0).getDate() / 7);
  const weekOptions = Array.from({ length: maxWeeksInMonth }, (_, i) => i + 1);

  useEffect(() => {
    if (week > maxWeeksInMonth) setWeek(maxWeeksInMonth);
  }, [week, maxWeeksInMonth]);

  const handleExportCSV = () => {
    if (!stats) return;

    const statusLabels: Record<string, string> = {
      pending: "Chờ xác nhận",
      paid: "Đã thanh toán",
      processing: "Đang xử lý",
      shipped: "Đang giao",
      delivered: "Đã giao",
      cancelled: "Đã hủy",
    };

    const rows: string[] = [];
    const groupLabel = GROUP_LABEL[stats.group_by || groupBy];

    rows.push(`DOANH THU THEO ${groupLabel.toUpperCase()}`);
    rows.push("Mốc thời gian,Doanh thu (VND)");
    (stats.revenue_by_month || []).forEach(({ label, revenue }) => {
      rows.push(`${label},${revenue}`);
    });
    rows.push("");

    rows.push("TOP SẢN PHẨM BÁN CHẠY");
    rows.push("STT,Tên sản phẩm,Giá,Đã bán,Doanh thu (VND)");
    (stats.top_products || []).forEach((p, i) => {
      rows.push(
        `${i + 1},"${p.name}",${p.price},${p.total_sold},${p.total_revenue}`,
      );
    });
    rows.push("");

    rows.push("TRẠNG THÁI ĐƠN HÀNG");
    rows.push("Trạng thái,Số lượng");
    Object.entries(stats.orders_by_status || {}).forEach(([status, count]) => {
      rows.push(`${statusLabels[status] || status},${count}`);
    });
    rows.push("");

    rows.push("TỔNG QUAN");
    rows.push(`Tổng doanh thu (VND),${stats.total_revenue}`);
    rows.push(`Tổng đơn hàng,${stats.total_orders}`);
    rows.push(`Tổng khách hàng,${stats.total_users}`);
    rows.push(`Sản phẩm đang bán,${stats.total_products}`);

    const csvContent = rows.join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `NTech_Revenue_${stats.group_by}_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="spinner"></div>
      </div>
    );
  if (!stats) return <div>Không thể tải dữ liệu</div>;

  const statCards = [
    {
      label: currentRevenueLabel,
      value: formatPrice(stats.total_revenue || 0),
      icon: TrendingUp,
      color: "bg-[#6B8FC4]",
      change: "",
    },
    {
      label: "Tổng đơn hàng",
      value: stats.total_orders.toLocaleString(),
      icon: ShoppingBag,
      color: "bg-blue-500",
      change: "",
    },
    {
      label: "Tổng khách hàng",
      value: stats.total_users.toLocaleString(),
      icon: Users,
      color: "bg-green-500",
      change: "",
    },
    {
      label: "Sản phẩm",
      value: stats.total_products.toLocaleString(),
      icon: Package,
      color: "bg-purple-500",
      change: "Đang bán",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">Tổng quan hoạt động kinh doanh</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, change }) => (
          <div
            key={label}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`${color} text-white rounded-xl p-2.5`}>
                <Icon size={20} />
              </div>
              {change && (
                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                  {change}
                </span>
              )}
            </div>
            <div className="text-2xl font-bold text-gray-800 mb-1">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h2 className="font-bold text-gray-800">
            Doanh thu theo {GROUP_LABEL[stats.group_by || groupBy]}
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupBy)}
              className="input-field text-sm w-36"
            >
              <option value="day_of_week">Ngày trong tuần</option>
              <option value="week_of_month">Tuần trong tháng</option>
              <option value="month_of_year">Tháng trong năm</option>
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="input-field text-sm w-28"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {(groupBy === "week_of_month" || groupBy === "day_of_week") && (
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="input-field text-sm w-24"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
            )}
            {groupBy === "day_of_week" && (
              <select
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
                className="input-field text-sm w-24"
              >
                {weekOptions.map((w) => (
                  <option key={w} value={w}>
                    Tuần {w}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-[#6B8FC4] hover:bg-[#5478b0] rounded-lg transition-colors"
            >
              <Download size={15} />
              Xuất CSV
            </button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={stats.revenue_by_month || []}
            margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) =>
                v >= 1000000
                  ? `${(v / 1000000).toFixed(0)}M`
                  : `${(v / 1000).toFixed(0)}K`
              }
            />
            <Tooltip
              formatter={(value: number) => [formatPrice(value), "Doanh thu"]}
            />
            <Bar dataKey="revenue" fill="#dc2626" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">Trạng thái đơn hàng</h2>
          <div className="space-y-3">
            {Object.entries(stats.orders_by_status || {}).map(
              ([status, count]) => {
                const labels: Record<string, string> = {
                  pending: "Chờ xác nhận",
                  paid: "Đã thanh toán",
                  processing: "Đang xử lý",
                  shipped: "Đang giao",
                  delivered: "Đã giao",
                  cancelled: "Đã hủy",
                };
                const colors: Record<string, string> = {
                  pending: "bg-yellow-400",
                  paid: "bg-blue-400",
                  processing: "bg-purple-400",
                  shipped: "bg-indigo-400",
                  delivered: "bg-green-400",
                  cancelled: "bg-red-400",
                };
                const total = Object.values(stats.orders_by_status).reduce(
                  (a, b) => a + (b as number),
                  0,
                );
                const pct =
                  total > 0 ? Math.round(((count as number) / total) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">
                        {labels[status] || status}
                      </span>
                      <span className="font-semibold">
                        {count as number} ({pct}%)
                      </span>
                    </div>
                    <div className="bg-gray-100 rounded-full h-2">
                      <div
                        className={`${colors[status] || "bg-gray-400"} h-2 rounded-full`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">
            Top sản phẩm bán chạy
          </h2>
          <div className="space-y-3">
            {(stats.top_products || []).slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${i === 0 ? "bg-yellow-400 text-yellow-900" : i === 1 ? "bg-gray-300 text-gray-700" : i === 2 ? "bg-orange-400 text-orange-900" : "bg-gray-100 text-gray-600"}`}
                >
                  {i + 1}
                </span>
                <img
                  src={p.image_url || "https://via.placeholder.com/36"}
                  alt=""
                  className="w-9 h-9 object-contain bg-gray-50 rounded"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://via.placeholder.com/36";
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 font-medium line-clamp-1">
                    {p.name}
                  </p>
                  <p className="text-xs text-gray-500">{p.total_sold} đã bán</p>
                </div>
                <span className="text-sm font-semibold text-[#6B8FC4] flex-shrink-0">
                  {formatPrice(p.total_revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
