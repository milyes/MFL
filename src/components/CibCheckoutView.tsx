import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MessageSquare,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import {
  detectCardNetwork,
  SUBSCRIPTION_PLANS,
  validateCibForm,
  validateSmsCreditForm,
  validateSubscriptionRechargeForm,
} from '../mcldz/cib';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import type { LeadRecord, PaymentMethod } from '../mcldz/logger';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface CibCheckoutViewProps {
  defaultProjectTitle: string;
  defaultCategory: BusinessCategory;
  defaultAmountDzd: number;
  subscriptionPlanName: string;
  subscriptionDays: number;
  smsBalance: number;
  onOpenSubscriptionRedeem: () => void;
  onOpenSmsCredits: () => void;
  onPaymentSuccess: (lead: LeadRecord) => void;
}

type PaymentMode = 'card' | 'sms' | 'recharge';

const TEST_CIB_NUMBER = '6280 0000 0000 0008';
const TEST_EDAHABIA_NUMBER = '6280 5800 0000 0008';
const TEST_VOUCHER_CODE = '4490 8821 3304 1920';
const SMS_CREDIT_TIERS = [500, 1000, 2000, 5000];

export function CibCheckoutView({
  defaultProjectTitle,
  defaultCategory,
  defaultAmountDzd,
  subscriptionPlanName,
  subscriptionDays,
  smsBalance,
  onOpenSubscriptionRedeem,
  onOpenSmsCredits,
  onPaymentSuccess,
}: CibCheckoutViewProps) {
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('card');

  const [fullName, setFullName] = useState('Riad Mansouri');
  const [phone, setPhone] = useState('0550 12 34 56');
  const [wilaya, setWilaya] = useState('Alger');
  const [projectTitle, setProjectTitle] = useState(defaultProjectTitle);
  const [category, setCategory] = useState<BusinessCategory>(defaultCategory);
  const [amountDzd, setAmountDzd] = useState(defaultAmountDzd);

  // Card mode state
  const [cardNumber, setCardNumber] = useState(TEST_CIB_NUMBER);
  const [expiry, setExpiry] = useState('11/28');
  const [cvv, setCvv] = useState('412');

  // SMS Crédit mode state
  const [smsAmountDzd, setSmsAmountDzd] = useState(1000);
  const [smsOtpCode, setSmsOtpCode] = useState('4829');
  const [smsSentNotice, setSmsSentNotice] = useState<string | null>(null);

  // Recharge Carte Abonnement state
  const [selectedPlanId, setSelectedPlanId] = useState<string>(SUBSCRIPTION_PLANS[0].id);
  const [rechargeAmountDzd, setRechargeAmountDzd] = useState<number>(SUBSCRIPTION_PLANS[0].priceDzd);
  const [voucherCode, setVoucherCode] = useState(TEST_VOUCHER_CODE);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const liveValidation = useMemo(
    () =>
      validateCibForm({
        fullName,
        phone,
        cardNumber,
        expiry,
        cvv,
        amountDzd,
        wilaya,
      }),
    [fullName, phone, cardNumber, expiry, cvv, amountDzd, wilaya],
  );

  const smsValidation = useMemo(
    () =>
      validateSmsCreditForm({
        fullName,
        phone,
        otpCode: smsOtpCode,
        amountDzd: smsAmountDzd,
        wilaya,
      }),
    [fullName, phone, smsOtpCode, smsAmountDzd, wilaya],
  );

  const rechargeValidation = useMemo(
    () =>
      validateSubscriptionRechargeForm({
        fullName,
        phone,
        voucherCode,
        planId: selectedPlanId,
        amountDzd: rechargeAmountDzd,
        wilaya,
      }),
    [fullName, phone, voucherCode, selectedPlanId, rechargeAmountDzd, wilaya],
  );

  const detectedNetwork = detectCardNetwork(cardNumber);

  const activeErrors =
    paymentMode === 'card'
      ? liveValidation.errors
      : paymentMode === 'sms'
        ? smsValidation.errors
        : rechargeValidation.errors;

  const activeValid =
    paymentMode === 'card'
      ? liveValidation.valid
      : paymentMode === 'sms'
        ? smsValidation.valid
        : rechargeValidation.valid;

  const activeAmountDzd =
    paymentMode === 'card'
      ? amountDzd
      : paymentMode === 'sms'
        ? smsAmountDzd
        : rechargeAmountDzd;

  const handleGenerateOtp = () => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setSmsOtpCode(code);
    setSmsSentNotice(
      `SMS envoyé vers ${smsValidation.normalizedPhone || phone} via ${smsValidation.operator} (${smsValidation.shortCode}) · Code : ${code}`,
    );
  };

  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (plan) {
      setRechargeAmountDzd(plan.priceDzd);
    }
  };

  const handleGenerateVoucher = () => {
    const randChunk = () => String(Math.floor(1000 + Math.random() * 9000));
    setVoucherCode(`${randChunk()} ${randChunk()} ${randChunk()} ${randChunk()}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    setSubmitError(null);

    if (!activeValid) {
      setSubmitError(activeErrors[0] || 'Vérifiez les champs saisis.');
      return;
    }

    setIsSubmitting(true);
    try {
      let method: PaymentMethod = 'CIB';
      let submittedProject = projectTitle;
      let submittedAmount = activeAmountDzd;
      let confirmationText = '';

      if (paymentMode === 'card') {
        method = detectedNetwork === 'Edahabia' ? 'Edahabia' : 'CIB';
        confirmationText = `Transaction ${method} enregistrée (${liveValidation.maskedCard} · ${submittedAmount.toLocaleString('fr-FR')} DZD).`;
      } else if (paymentMode === 'sms') {
        method = 'SMS Crédit';
        submittedAmount = smsValidation.totalDebitedDzd;
        submittedProject = `${projectTitle || 'Crédit'} · SMS ${smsValidation.operator}`;
        confirmationText = `Paiement SMS Crédit (${smsValidation.operator} · code court ${smsValidation.shortCode}) validé pour ${submittedAmount.toLocaleString('fr-FR')} DZD.`;
      } else {
        method = 'Carte Abonnement';
        submittedProject = `${projectTitle || 'Abonnement'} · ${rechargeValidation.planLabel}`;
        confirmationText = `Recharge Carte Abonnement (${rechargeValidation.maskedVoucher} · ${rechargeValidation.durationDays} jours) activée pour ${submittedAmount.toLocaleString('fr-FR')} DZD.`;
      }

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          wilaya,
          category,
          projectTitle: submittedProject,
          amountDzd: submittedAmount,
          paymentMethod: method,
          status: 'Validé',
        }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        throw new Error(data.error || 'Erreur lors de l’enregistrement.');
      }
      onPaymentSuccess(data.lead);
      setSubmitMessage(confirmationText);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Forge Studio DZ Subscription & SMS Credits Widget Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Licence Forge Studio DZ : </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {subscriptionPlanName}
            </span>
            <span className="text-slate-400 mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {subscriptionDays} jour(s) restant(s)
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Solde Crédits SMS : </span>
            <span className="font-mono font-semibold tabular-nums text-[#E95420]">
              {smsBalance} SMS
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSubscriptionRedeem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>Renouveler par Carte / Voucher</span>
          </button>
          <button
            type="button"
            onClick={onOpenSmsCredits}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#E95420]" />
            <span>Gérer & Acheter Crédits SMS</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Passerelle CIB / Edahabia · SMS Crédit · Recharge
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Validation Luhn, facturation opérateur +213 et activation carte abonnement
            </p>
          </div>
        </div>

        {/* Payment Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setPaymentMode('card');
              setSubmitError(null);
              setSubmitMessage(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              paymentMode === 'card'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Carte CIB / Edahabia</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentMode('sms');
              setSubmitError(null);
              setSubmitMessage(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              paymentMode === 'sms'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Paiement SMS Crédit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentMode('recharge');
              setSubmitError(null);
              setSubmitMessage(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              paymentMode === 'recharge'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>Recharge Carte Abonnement</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Shared Customer Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nom du client / porteur
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Téléphone mobile DZ
                </label>
                {paymentMode === 'sms' && (
                  <div className="flex items-center gap-1.5 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => setPhone('0661 45 77 12')}
                      className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Mobilis
                    </button>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setPhone('0770 91 34 05')}
                      className="text-[#E95420] hover:underline cursor-pointer"
                    >
                      Djezzy
                    </button>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setPhone('0550 12 34 56')}
                      className="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Ooredoo
                    </button>
                  </div>
                )}
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05 / 06 / 07 XX XX XX XX"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Projet concerné
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Secteur
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              >
                {MCLDZ_CONFIG.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Wilaya
              </label>
              <select
                aria-label="Sélectionner la wilaya de facturation"
                value={wilaya}
                onChange={(e) => setWilaya(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              >
                {WILAYAS_58.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.code} — {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mode 1: CIB / Edahabia Card Fields */}
          {paymentMode === 'card' && (
            <>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Remplissage rapide carte test
                </span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setCardNumber(TEST_CIB_NUMBER)}
                    className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Carte test CIB
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardNumber(TEST_EDAHABIA_NUMBER)}
                    className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Carte test Edahabia
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Numéro de carte (16 chiffres)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Expiration
                  </label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/AA"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    CVV2
                  </label>
                  <input
                    type="password"
                    maxLength={3}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Montant à encaisser (DZD)
                </label>
                <input
                  type="number"
                  min={100}
                  max={2000000}
                  value={amountDzd}
                  onChange={(e) => setAmountDzd(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                />
              </div>
            </>
          )}

          {/* Mode 2: Paiement SMS Crédit */}
          {paymentMode === 'sms' && (
            <div className="space-y-4 pt-1">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Montant crédit SMS à débiter (DZD)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SMS_CREDIT_TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setSmsAmountDzd(tier)}
                        className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded-md border cursor-pointer ${
                          smsAmountDzd === tier
                            ? 'border-[#E95420] bg-[#E95420]/10 text-[#E95420] font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {tier.toLocaleString('fr-FR')} DZD
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min={100}
                  max={25000}
                  step={50}
                  value={smsAmountDzd}
                  onChange={(e) => setSmsAmountDzd(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Code OTP reçu par SMS (4 à 6 chiffres)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={smsOtpCode}
                    onChange={(e) => setSmsOtpCode(e.target.value)}
                    placeholder="4829"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>
                <div className="sm:col-span-5">
                  <button
                    type="button"
                    onClick={handleGenerateOtp}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    Envoyer OTP ({smsValidation.shortCode})
                  </button>
                </div>
              </div>

              {smsSentNotice && (
                <div className="px-3 py-2 rounded-lg border border-violet-500/30 bg-violet-500/10 text-xs font-mono text-violet-700 dark:text-violet-300">
                  {smsSentNotice}
                </div>
              )}
            </div>
          )}

          {/* Mode 3: Recharge Carte Abonnement */}
          {paymentMode === 'recharge' && (
            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Formule d’abonnement à activer
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        selectedPlanId === plan.id
                          ? 'border-[#E95420] bg-[#E95420]/10'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {plan.durationDays} jours
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {plan.label}
                      </div>
                      <div className="font-mono text-xs font-bold tabular-nums text-[#E95420] mt-1.5">
                        {plan.priceDzd.toLocaleString('fr-FR')} DZD
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-8">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Code PIN carte de recharge (14 à 16 chiffres)
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateVoucher}
                      className="text-xs font-medium text-[#E95420] hover:underline cursor-pointer"
                    >
                      Générer code PIN test
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={22}
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="4490 8821 3304 1920"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Valeur recharge (DZD)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={2000000}
                    step={100}
                    value={rechargeAmountDzd}
                    onChange={(e) => setRechargeAmountDzd(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                  />
                </div>
              </div>
            </div>
          )}

          {submitError && (
            <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {submitMessage && (
            <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{submitMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {isSubmitting
              ? 'Validation en cours...'
              : paymentMode === 'card'
                ? `Valider le règlement (${amountDzd.toLocaleString('fr-FR')} DZD)`
                : paymentMode === 'sms'
                  ? `Débiter par SMS Crédit (${smsValidation.totalDebitedDzd.toLocaleString('fr-FR')} DZD)`
                  : `Activer la recharge abonnement (${rechargeAmountDzd.toLocaleString('fr-FR')} DZD)`}
          </button>
        </form>
      </section>

      {/* Right Preview & Security Audit */}
      <aside className="lg:col-span-5 space-y-5">
        {paymentMode === 'card' && (
          <div
            className={`rounded-xl p-6 text-white border ${
              detectedNetwork === 'Edahabia'
                ? 'bg-gradient-to-br from-amber-600 to-slate-900 border-amber-500/30'
                : 'bg-gradient-to-br from-slate-800 to-slate-950 border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-xs opacity-80 mb-8">
              <span>Réseau détecté : {detectedNetwork}</span>
              <span>Algérie · DZD</span>
            </div>
            <div className="font-mono text-lg tracking-widest tabular-nums mb-6">
              {liveValidation.maskedCard}
            </div>
            <div className="flex items-end justify-between text-xs">
              <div>
                <div className="opacity-70">Titulaire</div>
                <div className="font-semibold text-sm mt-0.5">{fullName || 'PORTEUR DZ'}</div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="opacity-70">Expire</div>
                <div className="font-semibold text-sm mt-0.5">{expiry || 'MM/AA'}</div>
              </div>
            </div>
          </div>
        )}

        {paymentMode === 'sms' && (
          <div className="rounded-xl p-6 text-white border bg-gradient-to-br from-violet-700 to-slate-950 border-violet-500/30">
            <div className="flex items-center justify-between text-xs opacity-80 mb-6">
              <span>Opérateur : {smsValidation.operator}</span>
              <span className="font-mono">Code court {smsValidation.shortCode}</span>
            </div>
            <div className="font-mono text-lg tracking-wide tabular-nums mb-2">
              {smsValidation.normalizedPhone || 'Numéro +213 requis'}
            </div>
            <div className="text-xs opacity-75 font-mono mb-6">
              Commande SMS : MCL PAY {smsAmountDzd} → {smsValidation.shortCode}
            </div>
            <div className="flex items-end justify-between text-xs pt-3 border-t border-white/15">
              <div>
                <div className="opacity-70">Frais opérateur (2%)</div>
                <div className="font-mono font-semibold text-sm mt-0.5 tabular-nums">
                  {smsValidation.smsFeeDzd.toLocaleString('fr-FR')} DZD
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="opacity-70">Total débité</div>
                <div className="font-semibold text-sm mt-0.5">
                  {smsValidation.totalDebitedDzd.toLocaleString('fr-FR')} DZD
                </div>
              </div>
            </div>
          </div>
        )}

        {paymentMode === 'recharge' && (
          <div className="rounded-xl p-6 text-white border bg-gradient-to-br from-amber-700 to-slate-950 border-amber-500/30">
            <div className="flex items-center justify-between text-xs opacity-80 mb-6">
              <span>Carte Recharge Abonnement</span>
              <span className="font-mono">{rechargeValidation.durationDays} jours</span>
            </div>
            <div className="font-mono text-lg tracking-widest tabular-nums mb-2">
              {rechargeValidation.maskedVoucher}
            </div>
            <div className="text-xs opacity-80 mb-6">
              {rechargeValidation.planLabel}
            </div>
            <div className="flex items-end justify-between text-xs pt-3 border-t border-white/15">
              <div>
                <div className="opacity-70">Abonné</div>
                <div className="font-semibold text-sm mt-0.5">{fullName || 'ABONNÉ DZ'}</div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="opacity-70">Crédit activé</div>
                <div className="font-semibold text-sm mt-0.5">
                  {rechargeAmountDzd.toLocaleString('fr-FR')} DZD
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Contrôles en temps réel (security.ts + cib.ts)
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Statut global</span>
              <span
                className={
                  activeValid
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'font-semibold text-amber-600 dark:text-amber-400'
                }
              >
                {activeValid ? 'Formulaire valide' : `${activeErrors.length} erreur(s)`}
              </span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Téléphone normalisé</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {(paymentMode === 'card'
                  ? liveValidation.normalizedPhone
                  : paymentMode === 'sms'
                    ? smsValidation.normalizedPhone
                    : rechargeValidation.normalizedPhone) || 'Invalide'}
              </span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                {paymentMode === 'card'
                  ? 'Masquage PCI / Logs'
                  : paymentMode === 'sms'
                    ? 'Canal opérateur'
                    : 'Code PIN masqué'}
              </span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {paymentMode === 'card'
                  ? liveValidation.maskedCard
                  : paymentMode === 'sms'
                    ? `${smsValidation.operator} · ${smsValidation.shortCode}`
                    : rechargeValidation.maskedVoucher}
              </span>
            </div>
          </div>
          {activeErrors.length > 0 && (
            <ul className="pt-2 space-y-1 text-xs text-red-600 dark:text-red-400 list-disc pl-4">
              {activeErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      </aside>
      </div>
    </div>
  );
}
