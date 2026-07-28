import { useEffect, useMemo, useState } from 'react';
import { supabase, type PageRow, type ActionType, type PagePlatform } from '@/lib/supabase';
import { PLATFORMS, ACTION_META, getPlatform } from '@/lib/platforms';
import { useI18n } from '@/lib/i18n';
import {
  Coins,
  Loader2,
  Check,
  X,
  ExternalLink,
  Sparkles,
  Clock,
  Trophy,
  ChevronRight,
  Inbox,
} from 'lucide-react';

type Props = {
  onCreditsChange: () => void;
};

type EarnTask = {
  page: PageRow;
  reward: number;
};

type CategoryKey = string;

function categoryKey(platform: PagePlatform, action: ActionType): CategoryKey {
  return `${platform}:${action}`;
}

export function EarnCredits({ onCreditsChange }: Props) {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<EarnTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<CategoryKey | null>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .neq('user_id', '00000000-0000-0000-0000-000000000000')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(60);
    if (error) {
      setMessage(error.message);
    }
    const rows = (data as PageRow[] | null) ?? [];
    setTasks(
      rows.map((p) => ({
        page: p,
        reward: Math.max(1, Math.round(p.cpc * 0.8)),
      })),
    );
    setLoading(false);
  }

  const categories = useMemo(() => {
    const map = new Map<CategoryKey, EarnTask[]>();
    for (const task of tasks) {
      const key = categoryKey(task.page.platform, task.page.action_type);
      const arr = map.get(key) ?? [];
      arr.push(task);
      map.set(key, arr);
    }
    const list = PLATFORMS.flatMap((p) =>
      p.actions.map((a) => ({
        key: categoryKey(p.id, a),
        platform: p.id,
        action: a,
        tasks: map.get(categoryKey(p.id, a)) ?? [],
      })),
    ).filter((c) => c.tasks.length > 0);
    return list;
  }, [tasks]);

  useEffect(() => {
    if (!activeKey && categories.length > 0) {
      setActiveKey(categories[0].key);
    }
    if (activeKey && !categories.some((c) => c.key === activeKey)) {
      setActiveKey(categories[0]?.key ?? null);
    }
  }, [categories, activeKey]);

  const activeCategory = categories.find((c) => c.key === activeKey) ?? null;

  async function confirmTask(task: EarnTask) {
    setBusyId(task.page.id);
    const { data, error } = await supabase.rpc('award_earn_credits', {
      p_amount: task.reward,
      p_reason: `Earned: ${task.page.action_type} on ${task.page.platform}`,
    });
    if (error) {
      setMessage(error.message);
    } else if (data === true) {
      setMessage(t('earn.creditsEarned', { n: task.reward }));
      onCreditsChange();
      setTasks((prev) => prev.filter((x) => x.page.id !== task.page.id));
    } else {
      setMessage(t('auth.somethingWrong'));
    }
    setConfirmingId(null);
    setBusyId(null);
    setTimeout(() => setMessage(null), 2500);
  }

  const totalAvailable = tasks.length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -right-16 -bottom-12 w-52 h-52 bg-white/10 rounded-full" />
        <div className="relative flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t('earn.title')}</h2>
            <p className="text-white/90 text-sm mt-1 max-w-xl">{t('earn.subtitle')}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <Check className="w-4 h-4" />
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-7 h-7 text-amber-500" />
          </div>
          <h3 className="font-semibold text-slate-700">{t('earn.noTasks')}</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{t('earn.noTasksDesc')}</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[280px_1fr] gap-5">
          {/* Category sidebar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="px-2 py-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('earn.categories')}
              </span>
              <span className="text-xs text-slate-400">{totalAvailable} {t('earn.tasks')}</span>
            </div>
            <div className="space-y-0.5">
              {categories.map((c) => {
                const platform = getPlatform(c.platform);
                const action = ACTION_META[c.action];
                const PI = platform.icon;
                const AI = action.icon;
                const active = activeKey === c.key;
                return (
                  <button
                    key={c.key}
                    onClick={() => setActiveKey(c.key)}
                    className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-left transition ${
                      active
                        ? 'bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: platform.color + '15' }}
                    >
                      <PI className="w-4 h-4" style={{ color: platform.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold truncate ${active ? 'text-rose-700' : 'text-slate-700'}`}>
                        {t(platform.labelKey)} {t(action.labelKey)}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <AI className="w-3 h-3" />
                        {c.tasks.length} {t('earn.available')}
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 flex-shrink-0 transition ${
                        active ? 'text-rose-400 translate-x-0.5' : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Task list */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {activeCategory ? (
              <>
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-2.5">
                    {(() => {
                      const platform = getPlatform(activeCategory.platform);
                      const PI = platform.icon;
                      return (
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: platform.color + '15' }}
                        >
                          <PI className="w-4 h-4" style={{ color: platform.color }} />
                        </div>
                      );
                    })()}
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {t(getPlatform(activeCategory.platform).labelKey)}{' '}
                        {t(ACTION_META[activeCategory.action].labelKey)}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {activeCategory.tasks.length} {activeCategory.tasks.length === 1 ? t('earn.task') : t('earn.tasksCount')} • {t('earn.earnCreditsEach')}
                      </p>
                    </div>
                  </div>
                </div>

                <ol className="divide-y divide-slate-50">
                  {activeCategory.tasks.map((task, idx) => {
                    const action = ACTION_META[task.page.action_type];
                    const AI = action.icon;
                    const isConfirming = confirmingId === task.page.id;
                    const isBusy = busyId === task.page.id;

                    return (
                      <li key={task.page.id} className="px-5 py-4 hover:bg-slate-50/40 transition">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold mt-0.5">
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-slate-800 text-sm truncate">
                              {task.page.title}
                            </h4>
                            <a
                              href={task.page.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-rose-500 hover:underline inline-flex items-center gap-1 mt-0.5"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span className="truncate max-w-xs">{task.page.url}</span>
                            </a>
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-2">
                            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span className="text-xs font-bold text-amber-700">+{task.reward}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pl-10">
                          {isConfirming ? (
                            <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-2">
                              <div className="flex-1 flex items-center gap-1.5 text-xs text-slate-600 px-2">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {t('earn.didYouComplete', { action: t(action.labelKey).toLowerCase() })}
                              </div>
                              <button
                                onClick={() => setConfirmingId(null)}
                                className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition"
                                disabled={isBusy}
                              >
                                <X className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => confirmTask(task)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 disabled:opacity-60 transition"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                {t('earn.confirm')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmingId(task.page.id)}
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-semibold shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all"
                            >
                              <AI className="w-4 h-4" />
                              {t(action.labelKey)} {t('earn.forCredits')}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <div className="py-16 text-center text-slate-400">
                <Inbox className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">{t('earn.selectCategory')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
