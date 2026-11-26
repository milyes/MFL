import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { detectCardNetwork, validateCibForm } from '../mcldz/cib';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import type { LeadRecord } from '../mcldz/logger';

interface CibCheckoutViewProps {
  defaultProjectTitle: string;
  defaultCategory: BusinessCategory;
  defaultAmountDzd: number;
  onPaymentSuccess: (lead: LeadRecord) => void;
}

const TEST_CIB_NUMBER = '6280 0000 0000 0008';
const TEST_EDAHABIA_NUMBER = '6280 5800 0000 0008';

export function CibCheckoutView({
  defaultProjectTitle,
  defaultCategory,
  defaultAmountDzd,
  onPaymentSuccess,
}: CibCheckoutViewProps) {
  const [fullName, setFullName] = useState('Riad Mansouri');
  const [phone, setPhone] = useState('0550 12 34 56');
  const [wilaya, setWilaya] = useState('Alger');
  const [projectTitle, setProjectTitle] = useState(defaultProjectTitle);
  const [category, setCategory] = useState<BusinessCategory>(defaultCategory);
  const [amountDzd, setAmountDzd] = useState(defaultAmountDzd);
  const [cardNumber, setCardNumber] = useState(TEST_CIB_NUMBER);
  const [expiry, setExpiry] = useState('11/28');
  const [cvv, setCvv] = useState('412');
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

  const detectedNetwork = detectCardNetwork(cardNumber);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    setSubmitError(null);

    if (!liveValidation.valid) {
      setSubmitError(liveValidation.errors[0]);
      return;
    }

    setIsSubmitting(true);
    try {
      const method = detectedNetwork === 'Edahabia' ? 'Edahabia' : 'CIB';
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          wilaya,
          category,
          projectTitle,
          amountDzd,
          paymentMethod: method,
          status: 'Validé',
        }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        throw new Error(data.error || 'Erreur lors de l’enregistrement.');
      }
      onPaymentSuccess(data.lead);
      setSubmitMessage(
        `Transaction ${method} simulée et enregistrée (${liveValidation.maskedCard} · ${amountDzd.toLocaleString('fr-FR')} DZD).`,
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Simulateur de formulaire CIB / Edahabia
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Validation Luhn, détection BIN et normalisation mobile +213
            </p>
          </div>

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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nom du porteur
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Téléphone mobile DZ
              </label>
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
              <input
                type="text"
                value={wilaya}
                onChange={(e) => setWilaya(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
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
              : `Valider le règlement (${amountDzd.toLocaleString('fr-FR')} DZD)`}
          </button>
        </form>
      </section>

      {/* Right Preview & Security Audit */}
      <aside className="lg:col-span-5 space-y-5">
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
              <div className="font-semibold text-sm mt-0.5">{fullName || 'PORTATEUR DZ'}</div>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="opacity-70">Expire</div>
              <div className="font-semibold text-sm mt-0.5">{expiry || 'MM/AA'}</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Contrôles en temps réel (security.ts + cib.ts)
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Statut global</span>
              <span
                className={
                  liveValidation.valid
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'font-semibold text-amber-600 dark:text-amber-400'
                }
              >
                {liveValidation.valid ? 'Formulaire valide' : `${liveValidation.errors.length} erreur(s)`}
              </span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Téléphone normalisé</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {liveValidation.normalizedPhone || 'Invalide'}
              </span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Masquage PCI / Logs</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {liveValidation.maskedCard}
              </span>
            </div>
          </div>
          {liveValidation.errors.length > 0 && (
            <ul className="pt-2 space-y-1 text-xs text-red-600 dark:text-red-400 list-disc pl-4">
              {liveValidation.errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
