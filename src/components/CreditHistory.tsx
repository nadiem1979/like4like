import { useEffect, useState } from 'react';
import { supabase, type CreditTransaction } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { Loader2, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';

export function CreditHistory() {
  const { t } = useI18n();
  const [txns, setTxns] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('credit_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (!error) setTxns((data as CreditTransaction[]) ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const total = txns.reduce((s, x) => s + x.amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">{t('history.netCredits')}</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">
            {total > 0 ? '+' : ''}
            {total.toLocaleString()}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">{t('history.earned')}</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            +{txns.filter((x) => x.amount > 0).reduce((s, x) => s + x.amount, 0).toLocaleString()}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500">{t('history.spent')}</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">
            {txns.filter((x) => x.amount < 0).reduce((s, x) => s + x.amount, 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-800">{t('history.creditHistory')}</h3>
        </div>
        {txns.length === 0 ? (
          <div className="text-center py-16 text-sm text-slate-400">
            {t('history.noTransactions')}
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {txns.map((x) => {
              const positive = x.amount > 0;
              return (
                <div key={x.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/50 transition">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-700 truncate">{x.reason}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(x.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {positive ? '+' : ''}
                    {x.amount}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
