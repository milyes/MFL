import type { PaymentMethod } from './logger';
import { maskCardNumber, sanitize, validatePhone } from './security';
import type { TelecomOperator } from './cib';

export interface ForgeSubscriptionPlan {
  id: string;
  name: string;
  durationDays: number;
  priceDzd: number;
  includedSmsBonus: number;
  highlights: string[];
}

export const FORGE_SUBSCRIPTION_PLANS: ForgeSubscriptionPlan[] = [
  {
    id: 'mensuel-30',
    name: 'Forge Studio Mensuel',
    durationDays: 30,
    priceDzd: 2500,
    includedSmsBonus: 25,
    highlights: ['Génération illimitée HTML5 / .PKG', '25 SMS leads offerts'],
  },
  {
    id: 'trimestriel-90',
    name: 'Forge Studio Trimestriel',
    durationDays: 90,
    priceDzd: 6900,
    includedSmsBonus: 100,
    highlights: ['Déploiement Batch 20 sites', '100 SMS leads offerts'],
  },
  {
    id: 'annuel-365',
    name: 'Forge Studio Pro Annuel',
    durationDays: 365,
    priceDzd: 24000,
    includedSmsBonus: 500,
    highlights: ['Priorité Gemini IA + 58 Wilayas', '500 SMS leads offerts'],
  },
];

export interface VoucherDefinition {
  code: string;
  label: string;
  planId: string;
  durationDays: number;
  valueDzd: number;
  bonusSmsCredits: number;
}

export const FORGE_VOUCHERS: VoucherDefinition[] = [
  {
    code: 'FORGE-PRO-30',
    label: 'Pass Mensuel Forge Studio DZ',
    planId: 'mensuel-30',
    durationDays: 30,
    valueDzd: 2500,
    bonusSmsCredits: 25,
  },
  {
    code: 'DZ58-PACK-90',
    label: 'Pass Trimestriel 58 Wilayas',
    planId: 'trimestriel-90',
    durationDays: 90,
    valueDzd: 6900,
    bonusSmsCredits: 100,
  },
  {
    code: 'MILYES-VIP-365',
    label: 'Licence Annuelle Exécutive MCL_MILYES',
    planId: 'annuel-365',
    durationDays: 365,
    valueDzd: 24000,
    bonusSmsCredits: 500,
  },
  {
    code: 'FORGE-SMS-BOOST',
    label: 'Extension +15 jours & 60 SMS Leads',
    planId: 'mensuel-30',
    durationDays: 15,
    valueDzd: 1500,
    bonusSmsCredits: 60,
  },
];

export interface RedemptionRecord {
  id: string;
  codeMasked: string;
  kind: 'Carte Recharge' | 'Voucher Promo';
  planName: string;
  daysAdded: number;
  valueDzd: number;
  bonusSmsCredits: number;
  subscriberName: string;
  redeemedAt: string;
}

export interface ForgeSubscriptionState {
  subscriberName: string;
  subscriberEmail: string;
  planId: string;
  planName: string;
  status: 'Actif' | 'Expiré';
  startedAt: string;
  expiresAt: string;
  redemptions: RedemptionRecord[];
}

export interface SmsPackOption {
  id: string;
  name: string;
  credits: number;
  priceDzd: number;
  perSmsDzd: number;
  description: string;
}

export const SMS_CREDIT_PACKS: SmsPackOption[] = [
  {
    id: 'sms-100',
    name: 'Pack Démarrage',
    credits: 100,
    priceDzd: 1200,
    perSmsDzd: 12,
    description: 'Idéal pour alertes commandes & confirmations OTP.',
  },
  {
    id: 'sms-500',
    name: 'Pack Croissance 58W',
    credits: 500,
    priceDzd: 4900,
    perSmsDzd: 9.8,
    description: 'Notifications leads instantanées multi-wilayas.',
  },
  {
    id: 'sms-2000',
    name: 'Pack Agence Illimité',
    credits: 2000,
    priceDzd: 16500,
    perSmsDzd: 8.25,
    description: 'Volume intensif pour campagnes & relances clients.',
  },
];

export interface SmsPurchaseRecord {
  id: string;
  packId: string;
  packName: string;
  creditsAdded: number;
  amountDzd: number;
  paymentMethod: PaymentMethod;
  buyerName: string;
  purchasedAt: string;
}

export interface SmsDispatchRecord {
  id: string;
  leadId: string;
  recipientName: string;
  phone: string;
  operator: TelecomOperator | 'Inconnu';
  wilaya: string;
  message: string;
  creditsUsed: number;
  status: 'Envoyé' | 'Échoué';
  sentAt: string;
}

export interface SmsWalletState {
  balance: number;
  totalPurchased: number;
  totalSent: number;
  autoNotifyNewLeads: boolean;
  purchases: SmsPurchaseRecord[];
  dispatches: SmsDispatchRecord[];
}

export interface CodeParseResult {
  valid: boolean;
  kind: 'Carte Recharge' | 'Voucher Promo' | 'Invalide';
  normalizedCode: string;
  maskedCode: string;
  matchedVoucher?: VoucherDefinition;
  matchedPlan?: ForgeSubscriptionPlan;
  daysToAdd: number;
  valueDzd: number;
  bonusSmsCredits: number;
  error?: string;
}

export function computeRemainingDays(expiresAtIso: string, nowMs = Date.now()): number {
  const exp = new Date(expiresAtIso).getTime();
  if (!Number.isFinite(exp)) return 0;
  const diff = exp - nowMs;
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function createInitialSubscriptionState(now = new Date()): ForgeSubscriptionState {
  const started = new Date(now);
  started.setUTCDate(started.getUTCDate() - 12);
  const expires = new Date(now);
  expires.setUTCDate(expires.getUTCDate() + 18);

  return {
    subscriberName: 'Équipe Forge Studio DZ',
    subscriberEmail: 'contact@mcl-milyes.dz',
    planId: 'mensuel-30',
    planName: 'Forge Studio Mensuel',
    status: 'Actif',
    startedAt: started.toISOString(),
    expiresAt: expires.toISOString(),
    redemptions: [
      {
        id: 'rdm-init-01',
        codeMasked: '4490 **** **** 1920',
        kind: 'Carte Recharge',
        planName: 'Forge Studio Mensuel',
        daysAdded: 30,
        valueDzd: 2500,
        bonusSmsCredits: 25,
        subscriberName: 'Équipe Forge Studio DZ',
        redeemedAt: started.toISOString(),
      },
    ],
  };
}

export function createInitialSmsWalletState(now = new Date()): SmsWalletState {
  const t1 = new Date(now);
  t1.setUTCHours(t1.getUTCHours() - 6);
  const t2 = new Date(now);
  t2.setUTCDate(t2.getUTCDate() - 2);

  return {
    balance: 78,
    totalPurchased: 100,
    totalSent: 22,
    autoNotifyNewLeads: true,
    purchases: [
      {
        id: 'smsp-init-01',
        packId: 'sms-100',
        packName: 'Pack Démarrage',
        creditsAdded: 100,
        amountDzd: 1200,
        paymentMethod: 'CIB',
        buyerName: 'Équipe Forge Studio DZ',
        purchasedAt: t2.toISOString(),
      },
    ],
    dispatches: [
      {
        id: 'smsd-init-01',
        leadId: 'lead-demo-1',
        recipientName: 'Yacine Benali',
        phone: '+213 554 12 88 90',
        operator: 'Ooredoo',
        wilaya: 'Alger',
        message: 'Bonjour Yacine Benali, votre commande Fatora Cloud (7 900 DZD) est confirmée.',
        creditsUsed: 1,
        status: 'Envoyé',
        sentAt: t1.toISOString(),
      },
    ],
  };
}

export function parseRedemptionCode(
  rawCode: string,
  selectedPlanId = 'mensuel-30',
): CodeParseResult {
  const trimmed = sanitize(rawCode || '', 40).toUpperCase();
  if (!trimmed) {
    return {
      valid: false,
      kind: 'Invalide',
      normalizedCode: '',
      maskedCode: '****',
      daysToAdd: 0,
      valueDzd: 0,
      bonusSmsCredits: 0,
      error: 'Saisissez un code carte recharge (14-16 chiffres) ou un voucher promo.',
    };
  }

  const matchedVoucher = FORGE_VOUCHERS.find(
    (v) => v.code.toUpperCase() === trimmed.replace(/\s+/g, ''),
  );
  if (matchedVoucher) {
    const matchedPlan = FORGE_SUBSCRIPTION_PLANS.find((p) => p.id === matchedVoucher.planId);
    return {
      valid: true,
      kind: 'Voucher Promo',
      normalizedCode: matchedVoucher.code,
      maskedCode: matchedVoucher.code,
      matchedVoucher,
      matchedPlan,
      daysToAdd: matchedVoucher.durationDays,
      valueDzd: matchedVoucher.valueDzd,
      bonusSmsCredits: matchedVoucher.bonusSmsCredits,
    };
  }

  // Generic voucher pattern FORGE-XXXX-XXXX or DZ-XXXX-XXXX
  if (/^(FORGE|MCL|DZ58)-[A-Z0-9]{3,6}-[A-Z0-9]{2,6}$/.test(trimmed)) {
    const matchedPlan =
      FORGE_SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? FORGE_SUBSCRIPTION_PLANS[0];
    return {
      valid: true,
      kind: 'Voucher Promo',
      normalizedCode: trimmed,
      maskedCode: trimmed,
      matchedPlan,
      daysToAdd: matchedPlan.durationDays,
      valueDzd: matchedPlan.priceDzd,
      bonusSmsCredits: matchedPlan.includedSmsBonus,
    };
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 14 && digits.length <= 16 && !/^(\d)\1+$/.test(digits)) {
    const matchedPlan =
      FORGE_SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? FORGE_SUBSCRIPTION_PLANS[0];
    return {
      valid: true,
      kind: 'Carte Recharge',
      normalizedCode: digits,
      maskedCode: maskCardNumber(digits),
      matchedPlan,
      daysToAdd: matchedPlan.durationDays,
      valueDzd: matchedPlan.priceDzd,
      bonusSmsCredits: matchedPlan.includedSmsBonus,
    };
  }

  return {
    valid: false,
    kind: 'Invalide',
    normalizedCode: trimmed,
    maskedCode: trimmed,
    daysToAdd: 0,
    valueDzd: 0,
    bonusSmsCredits: 0,
    error:
      'Code non reconnu. Utilisez une carte PIN 14-16 chiffres ou un voucher (ex: FORGE-PRO-30, DZ58-PACK-90).',
  };
}

export function applySubscriptionRedemption(
  current: ForgeSubscriptionState,
  params: {
    code: string;
    planId?: string;
    subscriberName?: string;
    subscriberEmail?: string;
    now?: Date;
  },
): {
  ok: boolean;
  nextState: ForgeSubscriptionState;
  record?: RedemptionRecord;
  error?: string;
} {
  const parsed = parseRedemptionCode(params.code, params.planId || current.planId);
  if (!parsed.valid) {
    return { ok: false, nextState: current, error: parsed.error };
  }

  const now = params.now ?? new Date();
  const baseMs = Math.max(now.getTime(), new Date(current.expiresAt).getTime() || now.getTime());
  const nextExpiry = new Date(baseMs + parsed.daysToAdd * 24 * 60 * 60 * 1000);
  const resolvedName = sanitize(params.subscriberName || current.subscriberName, 80) || current.subscriberName;
  const resolvedEmail = sanitize(params.subscriberEmail || current.subscriberEmail, 100) || current.subscriberEmail;
  const resolvedPlanName = parsed.matchedPlan?.name || current.planName;

  const record: RedemptionRecord = {
    id: `rdm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    codeMasked: parsed.maskedCode,
    kind: parsed.kind === 'Voucher Promo' ? 'Voucher Promo' : 'Carte Recharge',
    planName: resolvedPlanName,
    daysAdded: parsed.daysToAdd,
    valueDzd: parsed.valueDzd,
    bonusSmsCredits: parsed.bonusSmsCredits,
    subscriberName: resolvedName,
    redeemedAt: now.toISOString(),
  };

  const nextState: ForgeSubscriptionState = {
    subscriberName: resolvedName,
    subscriberEmail: resolvedEmail,
    planId: parsed.matchedPlan?.id || current.planId,
    planName: resolvedPlanName,
    status: 'Actif',
    startedAt: current.startedAt,
    expiresAt: nextExpiry.toISOString(),
    redemptions: [record, ...current.redemptions].slice(0, 50),
  };

  return { ok: true, nextState, record };
}

export function applySmsPackPurchase(
  wallet: SmsWalletState,
  params: {
    packId: string;
    paymentMethod: PaymentMethod;
    buyerName: string;
    now?: Date;
  },
): {
  ok: boolean;
  nextWallet: SmsWalletState;
  purchase?: SmsPurchaseRecord;
  pack?: SmsPackOption;
  error?: string;
} {
  const pack = SMS_CREDIT_PACKS.find((p) => p.id === params.packId);
  if (!pack) {
    return { ok: false, nextWallet: wallet, error: 'Pack SMS introuvable.' };
  }
  const now = params.now ?? new Date();
  const purchase: SmsPurchaseRecord = {
    id: `smsp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    packId: pack.id,
    packName: pack.name,
    creditsAdded: pack.credits,
    amountDzd: pack.priceDzd,
    paymentMethod: params.paymentMethod,
    buyerName: sanitize(params.buyerName || 'Forge Studio DZ', 80),
    purchasedAt: now.toISOString(),
  };

  return {
    ok: true,
    pack,
    purchase,
    nextWallet: {
      ...wallet,
      balance: wallet.balance + pack.credits,
      totalPurchased: wallet.totalPurchased + pack.credits,
      purchases: [purchase, ...wallet.purchases].slice(0, 50),
    },
  };
}

export function renderLeadSmsTemplate(
  template: string,
  lead: {
    fullName: string;
    projectTitle: string;
    wilaya: string;
    amountDzd: number;
  },
): string {
  const base = sanitize(template, 320);
  return base
    .replace(/\{nom\}/gi, sanitize(lead.fullName, 60))
    .replace(/\{projet\}/gi, sanitize(lead.projectTitle, 60))
    .replace(/\{wilaya\}/gi, sanitize(lead.wilaya, 40))
    .replace(/\{montant\}/gi, `${Math.round(lead.amountDzd || 0).toLocaleString('fr-FR')} DZD`);
}

export function dispatchSmsNotifications(
  wallet: SmsWalletState,
  params: {
    recipients: Array<{
      id: string;
      fullName: string;
      phone: string;
      wilaya: string;
      projectTitle: string;
      amountDzd: number;
    }>;
    messageTemplate: string;
    now?: Date;
  },
): {
  ok: boolean;
  nextWallet: SmsWalletState;
  sentRecords: SmsDispatchRecord[];
  error?: string;
} {
  if (params.recipients.length === 0) {
    return { ok: false, nextWallet: wallet, sentRecords: [], error: 'Sélectionnez au moins un lead DZ.' };
  }
  if (!params.messageTemplate.trim()) {
    return { ok: false, nextWallet: wallet, sentRecords: [], error: 'Le message SMS ne peut pas être vide.' };
  }
  if (wallet.balance < params.recipients.length) {
    return {
      ok: false,
      nextWallet: wallet,
      sentRecords: [],
      error: `Solde SMS insuffisant (${wallet.balance} disponible(s), ${params.recipients.length} requis). Achetez un pack SMS.`,
    };
  }

  const now = params.now ?? new Date();
  const sentRecords: SmsDispatchRecord[] = [];
  let creditsUsedTotal = 0;

  for (const recipient of params.recipients) {
    const phoneCheck = validatePhone(recipient.phone);
    const renderedMsg = renderLeadSmsTemplate(params.messageTemplate, recipient);
    const valid = phoneCheck.valid;
    if (valid) {
      creditsUsedTotal += 1;
    }
    sentRecords.push({
      id: `smsd-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      leadId: recipient.id,
      recipientName: sanitize(recipient.fullName, 80),
      phone: phoneCheck.normalized || sanitize(recipient.phone, 24),
      operator: phoneCheck.operator ?? 'Inconnu',
      wilaya: sanitize(recipient.wilaya, 48) || 'Alger',
      message: renderedMsg,
      creditsUsed: valid ? 1 : 0,
      status: valid ? 'Envoyé' : 'Échoué',
      sentAt: now.toISOString(),
    });
  }

  if (creditsUsedTotal === 0) {
    return {
      ok: false,
      nextWallet: wallet,
      sentRecords,
      error: 'Aucun numéro algérien valide (+213 / 05-06-07) parmi les destinataires.',
    };
  }

  return {
    ok: true,
    sentRecords,
    nextWallet: {
      ...wallet,
      balance: Math.max(0, wallet.balance - creditsUsedTotal),
      totalSent: wallet.totalSent + creditsUsedTotal,
      dispatches: [...sentRecords, ...wallet.dispatches].slice(0, 80),
    },
  };
}
