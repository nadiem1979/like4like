import { useEffect, useState } from 'react';
import { supabase, type PageRow, type ActionType, type PagePlatform } from '@/lib/supabase';
import { PLATFORMS, ACTION_META, getPlatform, formatNumber } from '@/lib/platforms';
import { useI18n } from '@/lib/i18n';
import {
  Plus,
  Trash2,
  Pause,
  Play,
  Pencil,
  X,
  ExternalLink,
  Loader2,
  AlertCircle,
  Coins,
  TrendingUp,
  Search,
  FolderKanban,
} from 'lucide-react';

type Props = {
  onCreditsChange: () => void;
};

type FormState = {
  platform: PagePlatform;
  action_type: ActionType;
  title: string;
  url: string;
  cpc: number;
  total_limit: number;
  daily_limit: number;
};

const EMPTY_FORM: FormState = {
  platform: 'facebook',
  action_type: 'likes',
  title: '',
  url: '',
  cpc: 5,
  total_limit: 1000,
  daily_limit: 100,
};

export function ManagePages({ onCreditsChange }: Props) {
  const { t } = useI18n();
  const [pages, setPages] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PageRow | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<'all' | PagePlatform>('all');

  useEffect(() => {
    loadPages();
  }, []);

  async function loadPages() {
    setLoading(true);
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setError(error.message);
    } else {
      setPages((data as PageRow[]) ?? []);
    }
    setLoading(false);
  }

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  }

  function openEdit(p: PageRow) {
    setEditing(p);
    setForm({
      platform: p.platform,
      action_type: p.action_type,
      title: p.title,
      url: p.url,
      cpc: p.cpc,
      total_limit: p.total_limit,
      daily_limit: p.daily_limit,
    });
    setError(null);
    setShowForm(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.title.trim() || !form.url.trim()) {
      setError(t('pages.titleUrlRequired'));
      return;
    }
    if (form.cpc < 1) {
      setError(t('pages.cpcMin'));
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const { error } = await supabase
          .from('pages')
          .update({
            platform: form.platform,
            action_type: form.action_type,
            title: form.title.trim(),
            url: form.url.trim(),
            cpc: form.cpc,
            total_limit: form.total_limit,
            daily_limit: form.daily_limit,
          })
          .eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('pages').insert({
          platform: form.platform,
          action_type: form.action_type,
          title: form.title.trim(),
          url: form.url.trim(),
          cpc: form.cpc,
          total_limit: form.total_limit,
          daily_limit: form.daily_limit,
        });
        if (error) throw error;
      }
      setShowForm(false);
      await loadPages();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('pages.failedSave'));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(p: PageRow) {
    const next = p.status === 'active' ? 'paused' : 'active';
    const { error } = await supabase.from('pages').update({ status: next }).eq('id', p.id);
    if (error) {
      setError(error.message);
      return;
    }
    setPages((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)));
  }

  async function remove(p: PageRow) {
    if (!confirm(t('pages.deleteConfirm', { title: p.title }))) return;
    const { error } = await supabase.from('pages').delete().eq('id', p.id);
    if (error) {
      setError(error.message);
      return;
    }
    setPages((prev) => prev.filter((x) => x.id !== p.id));
  }

  async function simulateHit(p: PageRow) {
    const { data, error } = await supabase.rpc('register_page_hit', { p_page_id: p.id });
    if (error) {
      setError(error.message);
      return;
    }
    if (data === true) {
      await loadPages();
      onCreditsChange();
    } else {
      setError(t('pages.noHitRegistered'));
    }
  }

  const filtered = pages.filter((p) => {
    if (filterPlatform !== 'all' && p.platform !== filterPlatform) return false;
    if (query && !p.title.toLowerCase().includes(query.toLowerCase()) && !p.url.toLowerCase().includes(query.toLowerCase()))
      return false;
    return true;
  });

  const totalHits = pages.reduce((s, p) => s + p.hits, 0);
  const totalSpent = pages.reduce((s, p) => s + p.credits_spent, 0);
  const activeCount = pages.filter((p) => p.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('pages.totalPages')} value={formatNumber(pages.length)} icon={FolderKanban} color="text-sky-600 bg-sky-50" />
        <StatCard label={t('pages.activePages')} value={formatNumber(activeCount)} icon={Play} color="text-emerald-600 bg-emerald-50" />
        <StatCard label={t('pages.totalHits')} value={formatNumber(totalHits)} icon={TrendingUp} color="text-violet-600 bg-violet-50" />
        <StatCard label={t('pages.creditsSpent')} value={formatNumber(totalSpent)} icon={Coins} color="text-amber-600 bg-amber-50" />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 rtl:left-auto rtl:right-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('pages.searchPages')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
            />
          </div>
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value as 'all' | PagePlatform)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          >
            <option value="all">{t('pages.allPlatforms')}</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {t(p.labelKey)}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold text-sm shadow-md shadow-rose-500/30 hover:shadow-rose-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          {t('pages.addPage')}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto rtl:ml-0 rtl:mr-auto text-rose-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState onAdd={openAdd} hasFilter={!!query || filterPlatform !== 'all'} />
      ) : (
        <div className="grid gap-3">
          {filtered.map((p) => (
            <PageCard
              key={p.id}
              page={p}
              onEdit={() => openEdit(p)}
              onToggle={() => toggleStatus(p)}
              onDelete={() => remove(p)}
              onSimulate={() => simulateHit(p)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl">
              <h2 className="font-bold text-lg text-slate-800">
                {editing ? t('pages.editPage') : t('pages.addNewPage')}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.platform')}</label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {PLATFORMS.map((p) => {
                    const Icon = p.icon;
                    const active = form.platform === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setForm((f) => ({
                            ...f,
                            platform: p.id,
                            action_type: p.actions.includes(f.action_type)
                              ? f.action_type
                              : p.actions[0],
                          }));
                        }}
                        className={`flex flex-col items-center gap-1 py-2.5 rounded-lg border transition ${
                          active
                            ? 'border-rose-500 bg-rose-50 text-rose-600'
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" style={{ color: active ? undefined : p.color }} />
                        <span className="text-[10px] font-medium">{t(p.labelKey)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.actionType')}</label>
                <div className="flex flex-wrap gap-2">
                  {getPlatform(form.platform).actions.map((a) => {
                    const meta = ACTION_META[a];
                    const Icon = meta.icon;
                    const active = form.action_type === a;
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, action_type: a }))}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition ${
                          active
                            ? 'border-rose-500 bg-rose-50 text-rose-600'
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {t(meta.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.pageTitle')}</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder={t('pages.pageTitle')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.pageUrl')}</label>
                <input
                  value={form.url}
                  onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                  placeholder="https://facebook.com/yourpage"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.cpc')}</label>
                  <input
                    type="number"
                    min={1}
                    value={form.cpc}
                    onChange={(e) => setForm((f) => ({ ...f, cpc: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.totalLimit')}</label>
                  <input
                    type="number"
                    min={0}
                    value={form.total_limit}
                    onChange={(e) => setForm((f) => ({ ...f, total_limit: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('pages.dailyLimit')}</label>
                  <input
                    type="number"
                    min={0}
                    value={form.daily_limit}
                    onChange={(e) => setForm((f) => ({ ...f, daily_limit: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-transparent"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 -mt-1">{t('pages.cpcHint')}</p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                >
                  {t('pages.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold text-sm shadow-md shadow-rose-500/30 hover:shadow-rose-500/50 disabled:opacity-60 transition"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {editing ? t('pages.saveChanges') : t('pages.addPage')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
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

function PageCard({
  page,
  onEdit,
  onToggle,
  onDelete,
  onSimulate,
}: {
  page: PageRow;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onSimulate: () => void;
}) {
  const { t } = useI18n();
  const platform = getPlatform(page.platform);
  const action = ACTION_META[page.action_type];
  const PI = platform.icon;
  const AI = action.icon;
  const pctTotal = page.total_limit > 0 ? Math.min(100, (page.credits_spent / page.total_limit) * 100) : 0;
  const isActive = page.status === 'active';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: platform.color + '15' }}
        >
          <PI className="w-6 h-6" style={{ color: platform.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-800 truncate">{page.title}</h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    isActive
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isActive ? t('pages.active') : t('pages.paused')}
                </span>
              </div>
              <a
                href={page.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-400 hover:text-rose-500 inline-flex items-center gap-1 mt-0.5 truncate max-w-full"
              >
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{page.url}</span>
              </a>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={onEdit}
                title={t('pages.edit')}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={onToggle}
                title={isActive ? t('pages.pause') : t('pages.activate')}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={onDelete}
                title={t('pages.delete')}
                className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <Metric label={t('pages.action')} value={t(action.labelKey)} icon={<AI className="w-3.5 h-3.5" />} />
            <Metric label={t('pages.cpc')} value={`${page.cpc}`} />
            <Metric label={t('pages.hits')} value={formatNumber(page.hits)} />
            <Metric label={t('pages.spent')} value={formatNumber(page.credits_spent)} />
          </div>

          {page.total_limit > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>{t('pages.totalLimitLabel')}</span>
                <span>
                  {formatNumber(page.credits_spent)} / {formatNumber(page.total_limit)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 transition-all"
                  style={{ width: `${pctTotal}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-3 flex justify-end">
            <button
              onClick={onSimulate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              {t('pages.simulateHit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="bg-slate-50 rounded-lg px-2.5 py-1.5">
      <div className="text-[10px] text-slate-400 uppercase tracking-wide flex items-center gap-1">
        {icon}
        {label}
      </div>
      <div className="text-sm font-semibold text-slate-700 mt-0.5">{value}</div>
    </div>
  );
}

function EmptyState({ onAdd, hasFilter }: { onAdd: () => void; hasFilter: boolean }) {
  const { t } = useI18n();
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
        <FolderKanban className="w-7 h-7 text-slate-400" />
      </div>
      <h3 className="font-semibold text-slate-700">
        {hasFilter ? t('pages.noPagesMatch') : t('pages.noPagesYet')}
      </h3>
      <p className="text-sm text-slate-500 mt-1 mb-4">
        {hasFilter ? t('pages.tryDifferent') : t('pages.addFirstPage')}
      </p>
      {!hasFilter && (
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold text-sm shadow-md shadow-rose-500/30 hover:scale-[1.02] transition"
        >
          <Plus className="w-4 h-4" />
          {t('pages.addYourFirstPage')}
        </button>
      )}
    </div>
  );
}
