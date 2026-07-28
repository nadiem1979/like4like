import { useCallback, useEffect, useState } from 'react';
import { supabase, type AdminStats, type AdminOrder, type AdminPage, type AdminUser } from '@/lib/supabase';
import { PLATFORMS, ACTION_META, getPlatform, formatNumber } from '@/lib/platforms';
import { useI18n } from '@/lib/i18n';
import {
  Shield,
  Coins,
  MousePointerClick,
  Users,
  FolderKanban,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  ShoppingCart,
  Wallet,
} from 'lucide-react';

type Tab = 'overview' | 'orders' | 'pages' | 'users';

export function AdminPanel() {
  const { t } = useI18n();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [pages, setPages] = useState<AdminPage[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, ordersRes, pagesRes, usersRes] = await Promise.all([
        supabase.rpc('get_admin_stats'),
        supabase.rpc('get_all_purchase_orders_admin'),
        supabase.rpc('get_all_pages_admin'),
        supabase.rpc('get_all_users_admin'),
      ]);
      if (statsRes.error) throw statsRes.error;
      if (ordersRes.error) throw ordersRes.error;
      if (pagesRes.error) throw pagesRes.error;
      if (usersRes.error) throw usersRes.error;
      setStats(statsRes.data as AdminStats);
      setOrders((ordersRes.data as AdminOrder[]) ?? []);
      setPages((pagesRes.data as AdminPage[]) ?? []);
      setUsers((usersRes.data as AdminUser[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.noAccess'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function approveOrder(order: AdminOrder) {
    if (!confirm(t('admin.approveConfirm', { n: order.package_credits }))) return;
    setBusyId(order.id);
    try {
      const { error } = await supabase.rpc('approve_purchase_order', { p_order_id: order.id });
      if (error) throw error;
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.insufficientPool'));
    } finally {
      setBusyId(null);
    }
  }

  async function rejectOrder(order: AdminOrder) {
    if (!confirm(t('admin.rejectConfirm'))) return;
    setBusyId(order.id);
    try {
      const { error } = await supabase.rpc('reject_purchase_order', { p_order_id: order.id });
      if (error) throw error;
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <AlertCircle className="w-8 h-8 text-rose-500" />
        <p className="text-sm text-slate-600">{error}</p>
      </div>
    );
  }

  const availableCredits = stats ? stats.credits_collected - stats.credits_distributed : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-rose-500/10 rounded-full blur-2xl" />
        <div className="relative flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center backdrop-blur-sm">
            <Shield className="w-6 h-6 text-rose-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t('admin.title')}</h2>
            <p className="text-slate-300 text-sm mt-1">{t('admin.subtitle')}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Credit Pool Hero */}
      {stats && (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Wallet className="w-4 h-4" />
                {t('admin.poolBalance')}
              </div>
              <div className="flex items-end gap-2 mt-2">
                <span className="text-5xl font-bold tracking-tight">{formatNumber(availableCredits)}</span>
                <span className="text-white/70 mb-2">{t('shell.credits')}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-white/15 text-xs font-medium">
                <MousePointerClick className="w-3.5 h-3.5" />
                {t('admin.onePerClick')}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            <PoolMini label={t('admin.totalClicks')} value={formatNumber(stats.total_clicks)} icon={MousePointerClick} />
            <PoolMini label={t('admin.collected')} value={formatNumber(stats.credits_collected)} icon={Coins} />
          </div>
        </div>
      )}

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile label={t('admin.totalUsers')} value={formatNumber(stats.total_users)} icon={Users} color="text-sky-600 bg-sky-50" />
          <StatTile label={t('admin.totalPages')} value={formatNumber(stats.total_pages)} icon={FolderKanban} color="text-violet-600 bg-violet-50" />
          <StatTile label={t('admin.activePages')} value={formatNumber(stats.active_pages)} icon={Activity} color="text-emerald-600 bg-emerald-50" />
          <StatTile label={t('admin.pendingOrders')} value={formatNumber(stats.pending_orders)} icon={Clock} color="text-amber-600 bg-amber-50" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1">
        {([
          { id: 'overview' as Tab, label: t('admin.purchaseOrders'), icon: ShoppingCart },
          { id: 'pages' as Tab, label: t('admin.allPages'), icon: FolderKanban },
          { id: 'users' as Tab, label: t('admin.allUsers'), icon: Users },
        ]).map((tb) => {
          const Icon = tb.icon;
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tb.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400">{t('admin.noOrders')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.buyer')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.credits')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.price')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.txHash')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.status')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.date')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-700 font-medium truncate max-w-[160px]">{o.buyer_email}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <Coins className="w-3.5 h-3.5" />
                          {formatNumber(o.package_credits)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">${o.package_price}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs truncate max-w-[120px]">{o.tx_hash}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={o.status} t={t} />
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {o.status === 'pending' ? (
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => approveOrder(o)}
                              disabled={busyId === o.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition"
                            >
                              {busyId === o.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                              {t('admin.approve')}
                            </button>
                            <button
                              onClick={() => rejectOrder(o)}
                              disabled={busyId === o.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 transition"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              {t('admin.reject')}
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'pages' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {pages.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400">{t('dash.noPages')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.owner')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.platform')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.title2')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.hits')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.spent')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pages.map((p) => {
                    const platform = getPlatform(p.platform);
                    const PI = platform.icon;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3 text-slate-700 font-medium truncate max-w-[160px]">{p.owner_email}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5">
                            <PI className="w-4 h-4" style={{ color: platform.color }} />
                            <span className="text-slate-600">{t(platform.labelKey)}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700 truncate max-w-[180px]">{p.title}</td>
                        <td className="px-4 py-3 text-slate-600">{formatNumber(p.hits)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatNumber(p.credits_spent)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            p.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {p.status === 'active' ? t('dash.active') : t('dash.paused')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {users.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400">{t('dash.noPages')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.email')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.balance')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.role')}</th>
                    <th className="text-left px-4 py-3 font-medium">{t('admin.joined')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-700 font-medium truncate max-w-[200px]">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <Coins className="w-3.5 h-3.5" />
                          {formatNumber(u.credits)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.is_admin ? (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-medium">
                            <Shield className="w-3 h-3" />
                            {t('admin.admin')}
                          </span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                            {t('admin.member')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status, t }: { status: AdminOrder['status']; t: (k: string) => string }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
        <CheckCircle2 className="w-3 h-3" />
        {t('admin.approved')}
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-medium">
        <XCircle className="w-3 h-3" />
        {t('admin.rejected')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
      <Clock className="w-3 h-3" />
      {t('admin.pending')}
    </span>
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

function PoolMini({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Coins;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-600">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-xl font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
