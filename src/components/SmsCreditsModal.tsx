import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  History,
  MessageSquare,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { LeadRecord, PaymentMethod } from '../mcldz/logger';
import {
  renderLeadSmsTemplate,
  SMS_CREDIT_PACKS,
  type SmsWalletState,
} from '../mcldz/subscriptionSms';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface SmsCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: SmsWalletState;
  leads: LeadRecord[];
  initialLeadId?: string | null;
  initialTab?: 'send' | 'buy' | 'history';
  onWalletUpdated: (wallet: SmsWalletState, newLead?: LeadRecord) => void;
}

type ModalTab = 'send' | 'buy' | 'history';

const SMS_TEMPLATES = [
  {
    id: 'confirm',
    label: 'Confirmation commande',
    text: 'Bonjour {nom}, votre commande {projet} ({montant}) est confirmée pour {wilaya}. Merci — Forge Studio DZ.',
  },
  {
    id: 'delivery',
    label: 'Expédition 58 Wilayas',
    text: 'Salam {nom}, votre colis {projet} est en route vers {wilaya}. Montant à régler : {montant}.',
  },
  {
    id: 'followup',
    label: 'Relance commerciale',
    text: 'Bonjour {nom}, suite à votre demande {projet} ({wilaya}), notre équipe est disponible pour finaliser votre accès.',
  },
];

export function SmsCreditsModal({
  isOpen,
  onClose,
  wallet,
  leads,
  initialLeadId,
  initialTab = 'send',
  onWalletUpdated,
}: SmsCreditsModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [leadSearch, setLeadSearch] = useState('');
  const [messageTemplate, setMessageTemplate] = useState(SMS_TEMPLATES[0].text);

  // Purchase state
  const [selectedPackId, setSelectedPackId] = useState(SMS_CREDIT_PACKS[1].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CIB');
  const [buyerName, setBuyerName] = useState('Équipe Forge Studio DZ');
  const [buyerPhone, setBuyerPhone] = useState('0550 12 34 56');
  const [buyerWilaya, setBuyerWilaya] = useState('Alger');

  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setNotice(null);
    setError(null);
    if (initialLeadId) {
      setSelectedLeadIds([initialLeadId]);
    } else if (leads.length > 0) {
      setSelectedLeadIds([leads[0].id]);
    }
  }, [isOpen, initialLeadId, initialTab, leads]);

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

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.fullName.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.wilaya.toLowerCase().includes(q) ||
        l.projectTitle.toLowerCase().includes(q),
    );
  }, [leads, leadSearch]);

  const previewLead = useMemo(
    () => leads.find((l) => selectedLeadIds.includes(l.id)) ?? leads[0] ?? null,
    [leads, selectedLeadIds],
  );

  const previewSmsText = useMemo(() => {
    if (!previewLead) return messageTemplate;
    return renderLeadSmsTemplate(messageTemplate, previewLead);
  }, [messageTemplate, previewLead]);

  if (!isOpen) return null;

  const toggleLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleToggleAutoNotify = async () => {
    setError(null);
    try {
      const res = await fetch('/api/sms-wallet/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoNotifyNewLeads: !wallet.autoNotifyNewLeads }),
      });
      const data = (await res.json()) as { smsWallet?: SmsWalletState };
      if (res.ok && data.smsWallet) {
        onWalletUpdated(data.smsWallet);
      }
    } catch {
      setError('Impossible de mettre à jour le réglage auto-SMS.');
    }
  };

  const handleSendSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    if (selectedLeadIds.length === 0) {
      setError('Sélectionnez au moins un lead DZ à notifier.');
      return;
    }

    setIsBusy(true);
    try {
      const res = await fetch('/api/sms-wallet/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadIds: selectedLeadIds,
          messageTemplate,
        }),
      });
      const data = (await res.json()) as {
        smsWallet?: SmsWalletState;
        sentCount?: number;
        error?: string;
      };
      if (!res.ok || !data.smsWallet) {
        throw new Error(data.error || 'Échec d’envoi des notifications SMS.');
      }
      onWalletUpdated(data.smsWallet);
      setNotice(
        `${data.sentCount ?? selectedLeadIds.length} notification(s) SMS envoyée(s). Solde restant : ${data.smsWallet.balance} SMS.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePurchasePack = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    setIsBusy(true);
    try {
      const res = await fetch('/api/sms-wallet/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packId: selectedPackId,
          paymentMethod,
          buyerName,
          phone: buyerPhone,
          wilaya: buyerWilaya,
        }),
      });
      const data = (await res.json()) as {
        smsWallet?: SmsWalletState;
        lead?: LeadRecord;
        error?: string;
      };
      if (!res.ok || !data.smsWallet) {
        throw new Error(data.error || 'Achat pack SMS refusé.');
      }
      onWalletUpdated(data.smsWallet, data.lead);
      setNotice(
        `Crédits SMS ajoutés avec succès. Nouveau solde : ${data.smsWallet.balance} SMS.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Gestionnaire et achat de crédits SMS"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Crédits SMS & Notifications Instantanées Leads DZ
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Solde actif :{' '}
              <span className="font-mono font-semibold text-[#E95420]">
                {wallet.balance} SMS
              </span>{' '}
              · {wallet.totalSent} envoyés · {wallet.totalPurchased} achetés
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={wallet.autoNotifyNewLeads}
                onChange={handleToggleAutoNotify}
                className="rounded border-slate-300 dark:border-slate-700 accent-[#E95420]"
              />
              <span>Auto-SMS nouveaux leads</span>
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le gestionnaire SMS"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('send');
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'send'
                ? 'border-[#E95420] text-[#E95420]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            <span>Notifier Leads DZ ({selectedLeadIds.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('buy');
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'buy'
                ? 'border-[#E95420] text-[#E95420]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Acheter Crédits SMS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('history');
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'history'
                ? 'border-[#E95420] text-[#E95420]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Historique ({wallet.dispatches.length + wallet.purchases.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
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

          {activeTab === 'send' && (
            <form onSubmit={handleSendSms} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Lead Multi-Select */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Destinataires Leads DZ ({filteredLeads.length})
                  </label>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedLeadIds(filteredLeads.map((l) => l.id))}
                      className="text-[#E95420] hover:underline font-medium cursor-pointer"
                    >
                      Tout cocher
                    </button>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadIds([])}
                      className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      Effacer
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Filtrer par nom, wilaya ou +213..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />

                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {filteredLeads.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Aucun lead DZ trouvé.
                    </div>
                  ) : (
                    filteredLeads.map((lead) => (
                      <label
                        key={lead.id}
                        className="px-3 py-2.5 flex items-start gap-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.includes(lead.id)}
                          onChange={() => toggleLead(lead.id)}
                          className="mt-0.5 rounded border-slate-300 dark:border-slate-700 accent-[#E95420]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                              {lead.fullName}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                              {lead.wilaya}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {lead.phone} · {lead.projectTitle}
                          </div>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* Message Composer */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Modèles SMS rapides
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SMS_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setMessageTemplate(tpl.text)}
                        className="px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                />
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Variables dynamiques : <code className="font-mono">{'{nom}'}</code> ·{' '}
                  <code className="font-mono">{'{projet}'}</code> ·{' '}
                  <code className="font-mono">{'{wilaya}'}</code> ·{' '}
                  <code className="font-mono">{'{montant}'}</code>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Aperçu rendu (1er lead sélectionné)
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    {previewSmsText}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Coût : {selectedLeadIds.length} crédit(s) SMS
                  </span>
                  <button
                    type="submit"
                    disabled={isBusy || selectedLeadIds.length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>
                      {isBusy
                        ? 'Envoi en cours...'
                        : `Envoyer SMS (${selectedLeadIds.length})`}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'buy' && (
            <form onSubmit={handlePurchasePack} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SMS_CREDIT_PACKS.map((pack) => {
                  const selected = selectedPackId === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setSelectedPackId(pack.id)}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#E95420] bg-[#E95420]/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {pack.name}
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-[#E95420] mt-1">
                        +{pack.credits.toLocaleString('fr-FR')} SMS
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {pack.description}
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-mono tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {pack.priceDzd.toLocaleString('fr-FR')} DZD
                        </span>
                        <span className="text-slate-500">{pack.perSmsDzd} DZD/SMS</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Titulaire / Entreprise
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Téléphone DZ
                  </label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Wilaya
                  </label>
                  <select
                    value={buyerWilaya}
                    onChange={(e) => setBuyerWilaya(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {WILAYAS_58.map((w) => (
                      <option key={w.code} value={w.name}>
                        {w.code} — {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Moyen de paiement
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="CIB">Carte CIB SATIM</option>
                    <option value="Edahabia">Carte Edahabia Poste DZ</option>
                    <option value="SMS Crédit">Paiement SMS Crédit</option>
                    <option value="Carte Abonnement">Carte Abonnement</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>
                    {isBusy
                      ? 'Traitement...'
                      : `Créditer mon compte (${(SMS_CREDIT_PACKS.find((p) => p.id === selectedPackId)?.priceDzd ?? 0).toLocaleString('fr-FR')} DZD)`}
                  </span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'history' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notifications SMS envoyées ({wallet.dispatches.length})
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg max-h-64 overflow-y-auto">
                  {wallet.dispatches.map((d) => (
                    <div key={d.id} className="p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.recipientName}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          {d.status} · {d.operator}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {d.phone} · {d.wilaya}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{d.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Achats de packs SMS ({wallet.purchases.length})
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg max-h-64 overflow-y-auto">
                  {wallet.purchases.map((p) => (
                    <div key={p.id} className="p-3 text-xs flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {p.packName} (+{p.creditsAdded} SMS)
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {p.paymentMethod} · {p.buyerName}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {p.amountDzd.toLocaleString('fr-FR')} DZD
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {p.purchasedAt.slice(0, 10)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
