import { useEffect, useState } from 'react';
import { supabase, type PageRow, type CreditTransaction } from '@/lib/supabase';
import { PLATFORMS, ACTION_META, getPlatform, formatNumber } from '@/lib/platforms';
import { useI18n } from '@/lib/i18n';
import {
  Coins,
  TrendingUp,
  FolderKanban,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Plus,
  Play,
  ShoppingCart,
} from 'lucide-react';
import type { View } from './AppShell';

type Props = {
  credits: number;
  onNavigate: (v: View) => void;
};

export function Dashboard({ credits, onNavigate }: Props) {
  const { t } = useI18n();
  const [pages, setPages] = useState<PageRow[]>([]);
  const [txns, setTxns] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: p }, { data: t }] = await Promise.all([
        supabase.from('pages').select('*').order('created_at', { ascending: false }),
        supabase
          .from('credit_transactions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(8),
      ]);
      setPages((p as PageRow[]) ?? []);
      setTxns((t as CreditTransaction[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const totalHits = pages.reduce((s, p) => s + p.hits, 0);
  const totalSpent = pages.reduce((s, p) => s + p.credits_spent, 0);
  const activeCount = pages.filter((p) => p.status === 'active').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-rose-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero balance card */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-48 h-48 bg-rose-500/10 rounded-full blur-2xl" />
          <div className="absolute right-20 -bottom-16 w-40 h-40 bg-pink-500/10 rounded-full blur-2xl" />
          <div className="relative">
            <div className="text-sm text-slate-300">{t('dash.yourCreditBalance')}</div>
            <div className="flex items-end gap-2 mt-1">
              <span className="text-5xl font-bold tracking-tight">{formatNumber(credits)}</span>
              <span className="text-slate-400 mb-2">{t('shell.credits')}</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-5">
              <button
                onClick={() => onNavigate('earn')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold shadow hover:scale-[1.02] transition"
              >
                <Sparkles className="w-4 h-4" />
                {t('dash.earnCredits')}
              </button>
              <button
                onClick={() => onNavigate('buy')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow hover:scale-[1.02] transition"
              >
                <ShoppingCart className="w-4 h-4" />
                {t('nav.buy')}
              </button>
              <button
                onClick={() => onNavigate('pages')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
              >
                <Plus className="w-4 h-4" />
                {t('dash.addPage')}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <MiniStat label={t('dash.activePages')} value={formatNumber(activeCount)} icon={Play} color="text-emerald-600 bg-emerald-50" />
          <MiniStat label={t('dash.totalHits')} value={formatNumber(totalHits)} icon={TrendingUp} color="text-violet-600 bg-violet-50" />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label={t('dash.totalPages')} value={formatNumber(pages.length)} icon={FolderKanban} color="text-sky-600 bg-sky-50" />
        <StatTile label={t('dash.activePages')} value={formatNumber(activeCount)} icon={Play} color="text-emerald-600 bg-emerald-50" />
        <StatTile label={t('dash.totalHits')} value={formatNumber(totalHits)} icon={TrendingUp} color="text-violet-600 bg-violet-50" />
        <StatTile label={t('dash.creditsSpent')} value={formatNumber(totalSpent)} icon={Coins} color="text-amber-600 bg-amber-50" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent pages */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">{t('dash.yourPages')}</h3>
            <button
              onClick={() => onNavigate('pages')}
              className="text-xs font-medium text-rose-500 hover:underline"
            >
              {t('dash.viewAll')}
            </button>
          </div>
          {pages.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">
              {t('dash.noPages')}
            </div>
          ) : (
            <div className="space-y-2">
              {pages.slice(0, 5).map((p) => {
                const platform = getPlatform(p.platform);
                const action = ACTION_META[p.action_type];
                const PI = platform.icon;
                return (
                  <div key={p.id} className="flex items-center gap-3 py-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: platform.color + '15' }}
                    >
                      <PI className="w-4 h-4" style={{ color: platform.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-700 truncate">{p.title}</div>
                      <div className="text-xs text-slate-400">
                        {t(action.labelKey)} • {formatNumber(p.hits)} {t('dash.hits')}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        p.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {p.status === 'active' ? t('dash.active') : t('dash.paused')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent transactions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">{t('dash.recentActivity')}</h3>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-rose-500 hover:underline"
            >
              {t('dash.viewAll')}
            </button>
          </div>
          {txns.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">
              {t('dash.noActivity')}
            </div>
          ) : (
            <div className="space-y-1">
              {txns.map((txn) => {
                const positive = txn.amount > 0;
                return (
                  <div key={txn.id} className="flex items-center gap-3 py-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-700 truncate">{txn.reason}</div>
                      <div className="text-xs text-slate-400">
                        {new Date(txn.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-bold ${positive ? 'text-emerald-600' : 'text-rose-600'}`}
                    >
                      {positive ? '+' : ''}
                      {txn.amount}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Platform breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-800 mb-4">{t('dash.platformBreakdown')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {PLATFORMS.map((p) => {
            const count = pages.filter((x) => x.platform === p.id).length;
            const Icon = p.icon;
            return (
              <div
                key={p.id}
                className="flex flex-col items-center gap-1.5 py-4 rounded-xl border border-slate-100 bg-slate-50/50"
              >
                <Icon className="w-5 h-5" style={{ color: p.color }} />
                <div className="text-lg font-bold text-slate-800">{count}</div>
                <div className="text-[10px] text-slate-500">{t(p.labelKey)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Coins;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color} mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Activity;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-xl font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
