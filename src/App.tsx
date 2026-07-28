import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { I18nProvider } from '@/lib/i18n';
import { supabase, type Profile } from '@/lib/supabase';
import { AuthScreen } from '@/components/AuthScreen';
import { AppShell, type View } from '@/components/AppShell';
import { Dashboard } from '@/components/Dashboard';
import { ManagePages } from '@/components/ManagePages';
import { EarnCredits } from '@/components/EarnCredits';
import { BuyCredits } from '@/components/BuyCredits';
import { Referrals } from '@/components/Referrals';
import { CreditHistory } from '@/components/CreditHistory';
import { AdminPanel } from '@/components/AdminPanel';
import { Loader2 } from 'lucide-react';

function AppInner() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<View>('dashboard');
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    let attempt = 0;
    while (attempt < 5) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (data) {
        setProfile(data as Profile);
        return;
      }
      await new Promise((r) => setTimeout(r, 250));
      attempt += 1;
    }
    setProfile(null);
  }, [user]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 text-rose-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <AppShell current={view} onNavigate={setView} credits={profile?.credits ?? 0} isAdmin={profile?.is_admin ?? false}>
      {view === 'dashboard' && <Dashboard credits={profile?.credits ?? 0} onNavigate={setView} />}
      {view === 'pages' && <ManagePages onCreditsChange={refreshProfile} />}
      {view === 'earn' && <EarnCredits onCreditsChange={refreshProfile} />}
      {view === 'buy' && <BuyCredits credits={profile?.credits ?? 0} />}
      {view === 'referrals' && <Referrals profile={profile} />}
      {view === 'history' && <CreditHistory />}
      {view === 'admin' && <AdminPanel />}
    </AppShell>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </I18nProvider>
  );
}
