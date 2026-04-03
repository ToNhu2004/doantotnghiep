import { useState, useEffect } from 'react';
import { walletApi } from '../../lib/api';
import { Transaction } from '../../types';
import { formatPrice, formatDate, TRANSACTION_TYPE_LABEL } from '../../lib/utils';
import { useAuthStore } from '../../store';
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const TOPUP_AMOUNTS = [100000, 200000, 500000, 1000000, 2000000, 5000000];

export default function WalletPage() {
  const { user, updateUser } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    walletApi.transactions({ page: 1, limit: 20 })
      .then(r => setTransactions(r.data.items || []))
      .finally(() => setLoading(false));
  }, []);

  const handleTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { toast.error('Vui lòng nhập số tiền hợp lệ'); return; }
    setTopupLoading(true);
    try {
      const res = await walletApi.topup(amt);
      if (user) updateUser({ ...user, wallet_balance: res.data.new_balance });
      toast.success(`Nạp ${formatPrice(amt)} thành công!`);
      setAmount('');
      // Refresh transactions
      const txRes = await walletApi.transactions({ page: 1, limit: 20 });
      setTransactions(txRes.data.items || []);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Nạp tiền thất bại');
    } finally { setTopupLoading(false); }
  };

  const txIcon = (type: string) => {
    if (type === 'topup') return <ArrowDownRight size={18} className="text-green-600" />;
    if (type === 'refund') return <RotateCcw size={18} className="text-blue-600" />;
    return <ArrowUpRight size={18} className="text-red-600" />;
  };

  const txAmountClass = (type: string) => type === 'purchase' ? 'text-red-600' : 'text-green-600';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2"><Wallet size={24} className="text-red-600" /> Ví tiền</h1>

      {/* Balance card */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl p-6 mb-6 shadow-lg">
        <p className="text-red-200 text-sm mb-1">Số dư hiện tại</p>
        <p className="text-4xl font-black mb-4">{formatPrice(user?.wallet_balance || 0)}</p>
        <p className="text-red-200 text-xs">{user?.full_name} · {user?.email}</p>
      </div>

      {/* Top up */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Plus size={18} className="text-red-600" /> Nạp tiền</h2>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {TOPUP_AMOUNTS.map(a => (
            <button key={a} onClick={() => setAmount(String(a))}
              className={`py-2 text-sm rounded-lg border-2 font-medium transition-colors ${amount === String(a) ? 'border-red-600 bg-red-50 text-red-700' : 'border-gray-200 hover:border-red-400 text-gray-700'}`}>
              {formatPrice(a)}
            </button>
          ))}
        </div>
        <form onSubmit={handleTopup} className="flex gap-3">
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Nhập số tiền (VND)" className="input-field flex-1" min="1" step="1000" />
          <button type="submit" disabled={topupLoading} className="btn-primary disabled:opacity-60 whitespace-nowrap">
            {topupLoading ? 'Đang nạp...' : 'Nạp tiền'}
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-2">* Tiền nạp được cộng ngay vào tài khoản.</p>
      </div>

      {/* Transaction history */}
      <div className="card p-5">
        <h2 className="font-bold text-gray-800 mb-4">Lịch sử giao dịch</h2>
        {loading ? (
          <div className="flex justify-center py-8"><div className="spinner"></div></div>
        ) : transactions.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Chưa có giao dịch nào</p>
        ) : (
          <div className="space-y-2">
            {transactions.map(tx => (
              <div key={tx.id} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {txIcon(tx.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{TRANSACTION_TYPE_LABEL[tx.type]}</p>
                  <p className="text-xs text-gray-500 truncate">{tx.description}</p>
                  <p className="text-xs text-gray-400">{formatDate(tx.created_at)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-semibold text-sm ${txAmountClass(tx.type)}`}>
                    {tx.amount > 0 ? '+' : ''}{formatPrice(tx.amount)}
                  </p>
                  <p className="text-xs text-gray-400">Số dư: {formatPrice(tx.balance_after)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
