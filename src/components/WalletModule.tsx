import { useMemo, useState } from 'react';
import { WalletTransaction, Member, TransactionType } from '../types';
import { formatDateTime } from '../utils/skillSwap';

interface WalletModuleProps {
  activeMember: Member;
  members: Member[];
  transactions: WalletTransaction[];
  onSwitchMember: (memberId: string) => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  starting: 'Starting Credit',
  booking: 'Session Booking',
  refund: 'Cancellation Refund',
  earning: 'Mentor Earning',
};

export default function WalletModule({
  activeMember,
  members,
  transactions,
  onSwitchMember,
}: WalletModuleProps) {
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');

  const memberTransactions = useMemo(() => {
    return transactions
      .filter((tx) => tx.memberId === activeMember.id)
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, activeMember.id]);

  const filteredTransactions = useMemo(() => {
    if (filterType === 'all') return memberTransactions;
    return memberTransactions.filter((tx) => tx.type === filterType);
  }, [memberTransactions, filterType]);

  const summary = useMemo(() => {
    let earned = 0;
    let spent = 0;
    let refunded = 0;
    memberTransactions.forEach((tx) => {
      if (tx.type === 'earning') earned += tx.amount;
      if (tx.type === 'booking') spent += Math.abs(tx.amount);
      if (tx.type === 'refund') refunded += tx.amount;
    });
    return { earned, spent, refunded };
  }, [memberTransactions]);

  return (
    <section aria-labelledby="wallet-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 id="wallet-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
            Credit Wallet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every new demo member starts with 10 credits. All bookings, refunds, and mentor earnings are recorded below.
          </p>
        </div>
      </div>

      {/* Balance & Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-blue-600 text-white rounded-xl p-5">
          <p className="text-xs font-medium text-blue-100">Available Balance ({activeMember.name})</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular">
            {activeMember.credits} <span className="text-base font-medium text-blue-100">credits</span>
          </p>
          <p className="mt-2 text-xs text-blue-100">Session costs range from 1–5 credits</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Mentor Earnings</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 font-mono-tabular">
            +{summary.earned} cr
          </p>
          <p className="mt-2 text-xs text-slate-500">Awarded only after session completion</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Spent on Bookings</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
            -{summary.spent} cr
          </p>
          <p className="mt-2 text-xs text-slate-500">Deducted immediately on booking</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Refunds Received</p>
          <p className="mt-2 text-2xl font-bold text-blue-700 font-mono-tabular">
            +{summary.refunded} cr
          </p>
          <p className="mt-2 text-xs text-slate-500">100% ≥2h prior · 50% (&lt;2h, floor)</p>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">
            Transaction History ({filteredTransactions.length})
          </h3>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['all', 'starting', 'booking', 'refund', 'earning'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filterType === t
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {t === 'all' ? 'All' : TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No transactions recorded for this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Date &amp; Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((tx) => {
                  const isPositive = tx.amount > 0;
                  const isZero = tx.amount === 0;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap font-mono-tabular text-xs">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                        {TYPE_LABELS[tx.type]}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {tx.bookingId ?? '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 min-w-[240px]">
                        {tx.description}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-semibold font-mono-tabular whitespace-nowrap ${
                          isPositive
                            ? 'text-emerald-700'
                            : isZero
                              ? 'text-slate-500'
                              : 'text-rose-700'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Demo Members Quick Balance Overview */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          Demo Member Balances (Click to Switch)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {members.map((m) => {
            const isCurrent = m.id === activeMember.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSwitchMember(m.id)}
                className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-blue-50 border-blue-300'
                    : 'bg-slate-50 border-slate-200 hover:border-blue-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">{m.name}</span>
                  <span className="text-sm font-bold text-blue-700 font-mono-tabular shrink-0">
                    {m.credits} cr
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 truncate">{m.title}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
