import { useState, type ReactNode } from 'react';
import {
  Heart,
  LayoutDashboard,
  FolderKanban,
  Coins,
  LogOut,
  Menu,
  X,
  Wallet,
  ShoppingCart,
  Users,
  Languages,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useI18n, type Lang } from '@/lib/i18n';

export type View = 'dashboard' | 'pages' | 'earn' | 'buy' | 'referrals' | 'history' | 'admin';

type Props = {
  current: View;
  onNavigate: (v: View) => void;
  credits: number;
  children: ReactNode;
  isAdmin: boolean;
};

export function AppShell({ current, onNavigate, credits, children, isAdmin }: Props) {
  const { user } = useAuth();
  const { t, lang, setLang } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function signOut() {
    await supabase.auth.signOut();
  }

  const emailName = user?.email?.split('@')[0] ?? t('shell.user');

  const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'pages', label: t('nav.pages'), icon: FolderKanban },
    { id: 'earn', label: t('nav.earn'), icon: Coins },
    { id: 'buy', label: t('nav.buy'), icon: ShoppingCart },
    { id: 'referrals', label: t('nav.referrals'), icon: Users },
    { id: 'history', label: t('nav.history'), icon: Wallet },
    ...(isAdmin ? [{ id: 'admin' as View, label: t('nav.admin'), icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transform transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/30">
            <Heart className="w-5 h-5 text-white" fill="white" />
          </div>
          <div>
            <div className="font-bold tracking-tight leading-none">{t('app.name')}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">{t('app.tagline')}</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = current === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-rose-500/20 to-pink-500/10 text-white border border-rose-500/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-rose-400' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="px-3 py-3 rounded-xl bg-white/5 mb-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">{t('shell.yourBalance')}</div>
            <div className="flex items-center gap-1.5 mt-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-xl font-bold text-white">{credits.toLocaleString()}</span>
              <span className="text-xs text-slate-400">{t('shell.credits')}</span>
            </div>
          </div>
          <div className="px-3 py-2 mb-1 truncate text-xs text-slate-400">{emailName}</div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            <LogOut className="w-5 h-5" />
            {t('shell.logOut')}
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
          <button
            className="lg:hidden p-2 -ml-2 text-slate-600"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t('shell.toggleMenu')}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="hidden lg:block">
            <h1 className="font-semibold text-slate-800">
              {NAV.find((n) => n.id === current)?.label ?? t('nav.dashboard')}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-50 border border-amber-200">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-amber-700 text-sm">
                {credits.toLocaleString()}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

function LanguageSwitcher({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100 border border-slate-200">
      <Languages className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
      {(['en', 'ar'] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
            lang === l
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {l === 'en' ? 'EN' : 'ع'}
        </button>
      ))}
    </div>
  );
}
