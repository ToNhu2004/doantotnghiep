import { useState, useEffect, useCallback } from 'react';
import { walletApi, depositApi } from '../../lib/api';
import { Transaction, DepositRequest, DepositRequestStatus } from '../../types';
import { formatPrice, formatDate, TRANSACTION_TYPE_LABEL } from '../../lib/utils';
import { useAuthStore } from '../../store';
import {
  Wallet, Plus, ArrowUpRight, ArrowDownRight, RotateCcw,
  Clock, CheckCircle, XCircle, FileText
} from 'lucide-react';
import toast from 'react-hot-toast';

const TOPUP_AMOUNTS = [100000, 200000, 500000, 1000000, 2000000, 5000000];

type DepositFilter = 'all' | DepositRequestStatus;

const STATUS_LABEL: Record<DepositRequestStatus, string> = {
  pending: 'Đang chờ',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
};

const STATUS_BADGE: Record<DepositRequestStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const STATUS_AMOUNT: Record<DepositRequestStatus, string> = {
  pending: 'text-yellow-600',
  approved: 'text-green-600',
  rejected: 'text-red-500',
};

export default function WalletPage() {
  const { user, updateUser } = useAuthStore();

  // Transaction history
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(true);

  // Deposit form
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // My deposit requests
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [depositLoading, setDepositLoading] = useState(true);
  const [depositFilter, setDepositFilter] = useState<DepositFilter>('all');

  const hasPending = depositRequests.some(r => r.status === 'pending');

  const loadTransactions = useCallback(async () => {
    setTxLoading(true);
    try {
      const r = await walletApi.transactions({ page: 1, limit: 20 });
      setTransactions(r.data.items || []);
    } finally {
      setTxLoading(false);
    }
  }, []);

  const loadDepositRequests = useCallback(async () => {
    setDepositLoading(true);
    try {
      const r = await depositApi.list({ page: 1, limit: 50 });
      setDepositRequests(r.data.items || []);
    } finally {
      setDepositLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
    loadDepositRequests();
  }, [loadTransactions, loadDepositRequests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt < 10000) {
      toast.error('Số tiền tối thiểu là 10,000 VND');
      return;
    }
    if (amt > 100000000) {
      toast.error('Số tiền tối đa là 100,000,000 VND');
      return;
    }
    setSubmitLoading(true);
    try {
      await depositApi.submit({ amount: amt, note: note.trim() || undefined });
      toast.success('Yêu cầu nạp tiền đã được gửi. Vui lòng chờ admin xét duyệt.');
      setAmount('');
      setNote('');
      await loadDepositRequests();
      await loadTransactions();
      // Refresh user balance via walletApi
      const balRes = await walletApi.getBalance();
      if (user) updateUser({ ...user, wallet_balance: balRes.data.balance ?? user.wallet_balance });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || 'Gửi yêu cầu thất bại');
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredRequests = depositFilter === 'all'
    ? depositRequests
    : depositRequests.filter(r => r.status === depositFilter);

  const txIcon = (type: string) => {
    if (type === 'topup') return <ArrowDownRight size={18} className="text-green-600" />;
    if (type === 'refund') return <RotateCcw size={18} className="text-blue-600" />;
    return <ArrowUpRight size={18} className="text-[#6B8FC4]" />;
  };

  const txAmountClass = (type: string) => type === 'purchase' ? 'text-[#6B8FC4]' : 'text-green-600';

  const depositStatusIcon = (status: DepositRequestStatus) => {
    if (status === 'approved') return <CheckCircle size={14} className="text-green-600" />;
    if (status === 'rejected') return <XCircle size={14} className="text-red-500" />;
    return <Clock size={14} className="text-yellow-600" />;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Wallet size={24} className="text-[#6B8FC4]" /> Ví tiền
      </h1>

      {/* Balance card */}
      <div className="bg-gradient-to-r from-[#6B8FC4] to-[#5478b0] text-white rounded-xl p-6 mb-6 shadow-lg">
        <p className="text-blue-200 text-sm mb-1">Số dư hiện tại</p>
        <p className="text-4xl font-black mb-4">{formatPrice(user?.wallet_balance || 0)}</p>
        <p className="text-blue-200 text-xs">{user?.full_name} · {user?.email}</p>
      </div>

      {/* Deposit Request Form */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Plus size={18} className="text-[#6B8FC4]" /> Nạp tiền
        </h2>

        {hasPending && (
          <div className="mb-4 bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm text-orange-700">
            ⚠️ Bạn đã có yêu cầu đang chờ xử lý. Vui lòng chờ admin duyệt.
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 mb-4">
          {TOPUP_AMOUNTS.map(a => (
            <button
              key={a}
              type="button"
              onClick={() => setAmount(String(a))}
              className={`py-2 text-sm rounded-lg border-2 font-medium transition-colors ${
                amount === String(a)
                  ? 'border-[#6B8FC4] bg-blue-50 text-[#5478b0]'
                  : 'border-gray-200 hover:border-[#6B8FC4] text-gray-700'
              }`}
            >
              {formatPrice(a)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Nhập số tiền (VND)"
            className="input-field w-full"
            min="10000"
            max="100000000"
            step="1000"
          />
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Ghi chú (tùy chọn)"
            className="input-field w-full resize-none"
            rows={2}
          />
          <button
            type="submit"
            disabled={submitLoading || hasPending}
            className="btn-primary w-full disabled:opacity-60"
          >
            {submitLoading ? 'Đang gửi...' : 'Gửi yêu cầu nạp tiền'}
          </button>
        </form>

        <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          ⚠️ Yêu cầu nạp tiền cần được admin xét duyệt trước khi được cộng vào ví.
        </div>
      </div>

      {/* My Deposit Requests */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText size={18} className="text-[#6B8FC4]" /> Yêu cầu nạp tiền của tôi
        </h2>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-lg">
          {(['all', 'pending', 'approved', 'rejected'] as DepositFilter[]).map(f => (
            <button
              key={f}
              onClick={() => setDepositFilter(f)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                depositFilter === f
                  ? 'bg-white text-[#5478b0] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {f === 'all' ? 'Tất cả' : STATUS_LABEL[f]}
            </button>
          ))}
        </div>

        {depositLoading ? (
          <div className="flex justify-center py-8"><div className="spinner"></div></div>
        ) : filteredRequests.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Chưa có yêu cầu nạp tiền nào</p>
        ) : (
          <div className="space-y-3">
            {filteredRequests.map(req => (
              <div key={req.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className={`text-xl font-black ${STATUS_AMOUNT[req.status]}`}>
                      +{formatPrice(req.amount)}
                    </p>
                    {req.note && (
                      <p className="text-xs text-gray-500 mt-1 truncate">Ghi chú: {req.note}</p>
                    )}
                    {req.admin_note && req.status === 'rejected' && (
                      <p className="text-xs text-red-500 mt-1">Lý do từ chối: {req.admin_note}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">{formatDate(req.created_at)}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium flex-shrink-0 ${STATUS_BADGE[req.status]}`}>
                    {depositStatusIcon(req.status)}
                    {STATUS_LABEL[req.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction history */}
      <div className="card p-5">
        <h2 className="font-bold text-gray-800 mb-4">Lịch sử giao dịch</h2>
        {txLoading ? (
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
