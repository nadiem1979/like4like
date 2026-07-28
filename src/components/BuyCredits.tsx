import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import {
  Coins,
  Copy,
  Check,
  Send,
  Wallet,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
} from 'lucide-react';

const USDT_ADDRESS = 'TWgfEThNHuKZMrnXBvrph7cWw1iUAyhyFw';
const CONTACT_URL = 'https://t.me/';

type Package = {
  id: string;
  credits: number;
  price: number;
  popular?: boolean;
};

const PACKAGES: Package[] = [
  { id: 'p1', credits: 100, price: 1 },
  { id: 'p2', credits: 500, price: 4.5, popular: true },
  { id: 'p3', credits: 1000, price: 8 },
  { id: 'p4', credits: 2500, price: 18 },
  { id: 'p5', credits: 5000, price: 32 },
  { id: 'p6', credits: 10000, price: 60 },
];

type Order = {
  id: string;
  package_credits: number;
  package_price: number;
  tx_hash: string;
  message: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export function BuyCredits({ credits }: { credits: number }) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<Package>(PACKAGES[1]);
  const [txHash, setTxHash] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoadingOrders(true);
    const { data } = await supabase
      .from('purchase_orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    setOrders((data as Order[]) ?? []);
    setLoadingOrders(false);
  }

  function copyAddress() {
    navigator.clipboard.writeText(USDT_ADDRESS).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!txHash.trim()) {
      setError(t('buy.pasteTxHash'));
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('submit_purchase_order', {
        p_credits: selected.credits,
        p_price: selected.price,
        p_tx_hash: txHash.trim(),
        p_message: message.trim() || null,
      });
      if (error) throw error;
      if (data) {
        setSuccess(t('buy.orderSubmitted'));
        setTxHash('');
        setMessage('');
        await loadOrders();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('buy.failedSubmit'));
    } finally {
      setSubmitting(false);
    }
  }

  const statusLabel = (s: Order['status']) =>
    s === 'approved' ? t('buy.statusApproved') : s === 'rejected' ? t('buy.statusRejected') : t('buy.statusPending');

  return (
    <div className="space-y-6">
      {/* Balance banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl p-5 text-white relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white/80">{t('shell.yourBalance')}</div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-3xl font-bold">{credits.toLocaleString()}</span>
                <span className="text-sm text-white/80">{t('shell.credits')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="relative flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t('buy.title')}</h2>
            <p className="text-white/90 text-sm mt-1 max-w-xl">{t('buy.subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {/* Wallet */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Wallet className="w-5 h-5 text-emerald-600" />
              <h3 className="font-semibold text-slate-800">{t('buy.usdtWallet')}</h3>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <code className="flex-1 text-sm text-slate-700 break-all">{USDT_ADDRESS}</code>
              <button
                onClick={copyAddress}
                className="flex-shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t('buy.copied') : t('buy.copy')}
              </button>
            </div>
            <div className="flex items-start gap-2 mt-3 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span>{t('buy.networkWarning')}</span>
            </div>
          </div>

          {/* Packages */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-800 mb-3">{t('buy.choosePackage')}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PACKAGES.map((pkg) => {
                const active = selected.id === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelected(pkg)}
                    className={`relative p-3 rounded-xl border text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {pkg.popular && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-400 text-amber-900">
                        {t('buy.popular')}
                      </span>
                    )}
                    <div className="flex items-center gap-1 text-slate-800 font-bold">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      {pkg.credits.toLocaleString()}
                    </div>
                    <div className="text-sm font-semibold text-emerald-700 mt-0.5">
                      ${pkg.price} USDT
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-semibold text-slate-800">{t('buy.submitPayment')}</h3>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm">
              <div className="text-slate-600">{t('buy.youAreBuying')}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <Coins className="w-4 h-4 text-amber-500" />
                  {selected.credits.toLocaleString()} {t('buy.credits')}
                </span>
                <span className="font-bold text-emerald-700">${selected.price} USDT</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('buy.txHash')}</label>
              <input
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder={t('buy.txHashPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">{t('buy.message')}</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                placeholder={t('buy.messagePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-transparent resize-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-md shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition-all"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {t('buy.submitOrder')}
            </button>

            <a
              href={CONTACT_URL}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
            >
              <MessageCircle className="w-4 h-4" />
              {t('buy.contactUs')}
            </a>
          </form>
        </div>

        {/* Orders + how it works */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">{t('buy.yourOrders')}</h3>
              <span className="text-xs text-slate-400">{orders.length} {t('buy.total')}</span>
            </div>
            {loadingOrders ? (
              <div className="flex justify-center py-10 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-400">{t('buy.noOrders')}</div>
            ) : (
              <div className="space-y-2">
                {orders.map((o) => (
                  <OrderRow key={o.id} order={o} statusLabel={statusLabel(o.status)} />
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-slate-100 rounded-2xl p-5">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              {t('buy.howItWorks')}
            </h3>
            <ol className="space-y-2 text-sm text-slate-300">
              <li className="flex gap-2"><span className="font-bold text-emerald-400">1.</span><span>{t('buy.step1')}</span></li>
              <li className="flex gap-2"><span className="font-bold text-emerald-400">2.</span><span>{t('buy.step2')}</span></li>
              <li className="flex gap-2"><span className="font-bold text-emerald-400">3.</span><span>{t('buy.step3')}</span></li>
              <li className="flex gap-2"><span className="font-bold text-emerald-400">4.</span><span>{t('buy.step4')}</span></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderRow({ order, statusLabel }: { order: Order; statusLabel: string }) {
  const status = order.status;
  const StatusIcon = status === 'approved' ? CheckCircle2 : status === 'rejected' ? XCircle : Clock;
  const statusColor =
    status === 'approved'
      ? 'text-emerald-600 bg-emerald-50'
      : status === 'rejected'
      ? 'text-rose-600 bg-rose-50'
      : 'text-amber-600 bg-amber-50';

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${statusColor}`}>
        <StatusIcon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <Coins className="w-3.5 h-3.5 text-amber-500" />
          {order.package_credits.toLocaleString()} credits
        </div>
        <div className="text-xs text-slate-400 truncate">
          ${order.package_price} • {order.tx_hash.slice(0, 16)}…
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor}`}>
          {statusLabel}
        </span>
        <div className="text-[10px] text-slate-400 mt-1">
          {new Date(order.created_at).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
