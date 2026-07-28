import { useEffect, useState } from 'react';
import { supabase, type Profile } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import {
  Users,
  Gift,
  Copy,
  Check,
  Share2,
  Loader2,
  UserPlus,
  Coins,
  ExternalLink,
} from 'lucide-react';

type Props = {
  profile: Profile | null;
};

type Referral = {
  id: string;
  created_at: string;
};

export function Referrals({ profile }: Props) {
  const { t } = useI18n();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<'link' | 'code' | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.rpc('get_my_referrals');
      if (!error && data) {
        setReferrals(data as Referral[]);
      }
      setLoading(false);
    })();
  }, []);

  const refCode = profile?.referral_code ?? '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const refLink = refCode ? `${origin}/?ref=${refCode}` : '';

  function copy(text: string, kind: 'link' | 'code') {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    });
  }

  function share() {
    if (navigator.share && refLink) {
      navigator
        .share({
          title: t('app.name'),
          text: t('ref.subtitle'),
          url: refLink,
        })
        .catch(() => {});
    } else {
      copy(refLink, 'link');
    }
  }

  const earnedFromReferrals = referrals.length * 50;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="relative flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t('ref.title')}</h2>
            <p className="text-white/90 text-sm mt-1 max-w-xl">{t('ref.subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatBox label={t('ref.totalReferrals')} value={referrals.length.toString()} icon={Users} color="text-violet-600 bg-violet-50" />
        <StatBox label={t('ref.creditsEarned')} value={earnedFromReferrals.toLocaleString()} icon={Coins} color="text-amber-600 bg-amber-50" />
        <StatBox label={t('ref.perReferral')} value="50" icon={Gift} color="text-emerald-600 bg-emerald-50" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="font-semibold text-slate-800">{t('ref.yourReferralLink')}</h3>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('ref.referralCode')}</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-sm font-bold text-slate-700 tracking-wider">
              {refCode || '—'}
            </div>
            <button
              onClick={() => copy(refCode, 'code')}
              disabled={!refCode}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition"
            >
              {copied === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('ref.referralLink')}</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 truncate">
              {refLink || '—'}
            </div>
            <button
              onClick={() => copy(refLink, 'link')}
              disabled={!refLink}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition"
            >
              {copied === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          onClick={share}
          disabled={!refLink}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold shadow-md shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all"
        >
          <Share2 className="w-4 h-4" />
          {t('ref.shareReferralLink')}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-800 mb-3">{t('ref.howItWorks')}</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <Step num="1" title={t('ref.step1Title')} desc={t('ref.step1Desc')} icon={Share2} />
          <Step num="2" title={t('ref.step2Title')} desc={t('ref.step2Desc')} icon={UserPlus} />
          <Step num="3" title={t('ref.step3Title')} desc={t('ref.step3Desc')} icon={Gift} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800">{t('ref.peopleReferred')}</h3>
          <span className="text-xs text-slate-400">{referrals.length} {t('ref.joined')}</span>
        </div>
        {loading ? (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        ) : referrals.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">{t('ref.noReferrals')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((r, i) => (
              <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-sm">
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700">{t('ref.referredUser')}</div>
                  <div className="text-xs text-slate-400">
                    {new Date(r.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs font-bold text-emerald-700">+50</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-center">
        <a
          href={refLink ? refLink : '#'}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-violet-500 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {t('ref.previewLink')}
        </a>
      </div>
    </div>
  );
}

function StatBox({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Users;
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

function Step({
  num,
  title,
  desc,
  icon: Icon,
}: {
  num: string;
  title: string;
  desc: string;
  icon: typeof Share2;
}) {
  return (
    <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-sm">
          {num}
        </div>
        <Icon className="w-4 h-4 text-violet-500" />
      </div>
      <div className="font-semibold text-sm text-slate-800">{title}</div>
      <div className="text-xs text-slate-500 mt-1">{desc}</div>
    </div>
  );
}
