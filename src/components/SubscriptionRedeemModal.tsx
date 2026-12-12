import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, ShieldAlert, Ticket, X } from 'lucide-react';
import type { LeadRecord } from '../mcldz/logger';
import {
  computeRemainingDays,
  FORGE_SUBSCRIPTION_PLANS,
  FORGE_VOUCHERS,
  parseRedemptionCode,
  type ForgeSubscriptionState,
  type SmsWalletState,
} from '../mcldz/subscriptionSms';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface SubscriptionRedeemModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: ForgeSubscriptionState;
  onRedeemed: (payload: {
    subscription: ForgeSubscriptionState;
    smsWallet?: SmsWalletState;
    lead?: LeadRecord;
  }) => void;
}

export function SubscriptionRedeemModal({
  isOpen,
  onClose,
  subscription,
  onRedeemed,
}: SubscriptionRedeemModalProps) {
  const [code, setCode] = useState('FORGE-PRO-30');
  const [planId, setPlanId] = useState(subscription.planId || FORGE_SUBSCRIPTION_PLANS[0].id);
  const [subscriberName, setSubscriberName] = useState(subscription.subscriberName);
  const [subscriberEmail, setSubscriberEmail] = useState(subscription.subscriberEmail);
  const [phone, setPhone] = useState('0550 12 34 56');
  const [wilaya, setWilaya] = useState('Alger');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubscriberName(subscription.subscriberName);
    setSubscriberEmail(subscription.subscriberEmail);
    setNotice(null);
    setError(null);
  }, [isOpen, subscription.subscriberName, subscription.subscriberEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const parsedCode = useMemo(() => parseRedemptionCode(code, planId), [code, planId]);
  const remainingDays = computeRemainingDays(subscription.expiresAt);

  if (!isOpen) return null;

  const generatePinTest = () => {
    const chunk = () => String(Math.floor(1000 + Math.random() * 9000));
    setCode(`${chunk()} ${chunk()} ${chunk()} ${chunk()}`);
    setError(null);
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);

    if (!parsedCode.valid) {
      setError(parsedCode.error || 'Code de recharge ou voucher invalide.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/subscription/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          planId,
          subscriberName,
          subscriberEmail,
          phone,
          wilaya,
        }),
      });
      const data = (await res.json()) as {
        subscription?: ForgeSubscriptionState;
        smsWallet?: SmsWalletState;
        lead?: LeadRecord;
        redemption?: { daysAdded: number; bonusSmsCredits: number; planName: string };
        error?: string;
      };
      if (!res.ok || !data.subscription) {
        throw new Error(data.error || 'Échec de validation du code.');
      }

      onRedeemed({
        subscription: data.subscription,
        smsWallet: data.smsWallet,
        lead: data.lead,
      });

      const days = data.redemption?.daysAdded ?? parsedCode.daysToAdd;
      const bonus = data.redemption?.bonusSmsCredits ?? parsedCode.bonusSmsCredits;
      setNotice(
        `Abonnement Forge Studio DZ renouvelé : +${days} jours (${data.subscription.planName}) et +${bonus} crédits SMS offerts.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Renouvellement abonnement Forge Studio DZ par carte recharge ou voucher"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Renouvellement Abonnement Forge Studio DZ · Carte & Voucher
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Licence actuelle :{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {subscription.planName}
              </span>{' '}
              · {remainingDays} jour(s) restant(s) · Expire le{' '}
              {subscription.expiresAt.slice(0, 10)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre d'abonnement"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Redemption Form */}
            <form onSubmit={handleRedeem} className="lg:col-span-7 space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Code Carte Recharge (14-16 chiffres) ou Voucher Promo
                  </label>
                  <button
                    type="button"
                    onClick={generatePinTest}
                    className="text-xs font-medium text-[#E95420] hover:underline cursor-pointer"
                  >
                    Générer PIN carte test
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="FORGE-PRO-30 ou 4490 8821 3304 1920"
                    className="w-full pl-9 pr-3 py-2.5 text-sm font-mono uppercase tracking-wider rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>
              </div>

              {/* Quick Vouchers Bar */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Codes Vouchers Forge Studio DZ disponibles
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {FORGE_VOUCHERS.map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => {
                        setCode(v.code);
                        setPlanId(v.planId);
                        setError(null);
                      }}
                      className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        code.trim().toUpperCase() === v.code
                          ? 'border-[#E95420] bg-[#E95420]/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="font-mono text-[11px] font-bold text-[#E95420] truncate">
                        {v.code}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                        +{v.durationDays}j · +{v.bonusSmsCredits} SMS
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Plan Tier (for numeric 14-16 digit recharge cards) */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Formule associée (pour carte PIN 14-16 chiffres)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {FORGE_SUBSCRIPTION_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setPlanId(plan.id)}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        planId === plan.id
                          ? 'border-[#E95420] bg-[#E95420]/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {plan.durationDays} jours
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {plan.name}
                      </div>
                      <div className="font-mono text-xs font-bold tabular-nums text-[#E95420] mt-1">
                        {plan.priceDzd.toLocaleString('fr-FR')} DZD
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Abonné / Entreprise
                  </label>
                  <input
                    type="text"
                    value={subscriberName}
                    onChange={(e) => setSubscriberName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email compte Forge
                  </label>
                  <input
                    type="email"
                    value={subscriberEmail}
                    onChange={(e) => setSubscriberEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Téléphone +213
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Wilaya (58)
                  </label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {WILAYAS_58.map((w) => (
                      <option key={w.code} value={w.name}>
                        {w.code} — {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {notice && (
                <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !parsedCode.valid}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                <Ticket className="h-4 w-4" />
                <span>
                  {isSubmitting
                    ? 'Activation en cours...'
                    : `Activer et renouveler (+${parsedCode.daysToAdd} jours · +${parsedCode.bonusSmsCredits} SMS)`}
                </span>
              </button>
            </form>

            {/* Right Verification Card & Redemption History */}
            <aside className="lg:col-span-5 space-y-4">
              <div className="rounded-xl p-5 bg-slate-950 text-white border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Aperçu validation code</span>
                  <span className="font-mono text-[#FF9C78]">
                    {parsedCode.valid ? parsedCode.kind : 'Non valide'}
                  </span>
                </div>
                <div className="font-mono text-base tracking-wider tabular-nums text-white">
                  {parsedCode.maskedCode}
                </div>
                <div className="divide-y divide-slate-800 text-xs pt-2">
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-400">Extension durée</span>
                    <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                      +{parsedCode.daysToAdd} jours
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-400">Bonus SMS Leads DZ</span>
                    <span className="font-mono font-semibold text-[#FF9C78] tabular-nums">
                      +{parsedCode.bonusSmsCredits} crédits
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-400">Valeur équivalente</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {parsedCode.valueDzd.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Historique renouvellements ({subscription.redemptions.length})
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                  {subscription.redemptions.map((r) => (
                    <div key={r.id} className="py-2 first:pt-0 last:pb-0 text-xs flex justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                          {r.codeMasked}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 truncate">
                          {r.kind} · {r.planName}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                          +{r.daysAdded}j
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {r.redeemedAt.slice(0, 10)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
