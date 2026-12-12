import { MCLDZ_CONFIG } from './config';
import { maskCardNumber, sanitize, validatePhone } from './security';

export type PaymentNetwork = 'CIB' | 'Edahabia' | 'Inconnu';
export type TelecomOperator = 'Mobilis' | 'Djezzy' | 'Ooredoo';

export interface CibPaymentInput {
  fullName: string;
  phone: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amountDzd: number;
  wilaya: string;
}

export interface CibValidationResult {
  valid: boolean;
  network: PaymentNetwork;
  maskedCard: string;
  normalizedPhone: string;
  errors: string[];
}

export interface SmsCreditInput {
  fullName: string;
  phone: string;
  otpCode: string;
  amountDzd: number;
  wilaya: string;
}

export interface SmsCreditValidationResult {
  valid: boolean;
  operator: TelecomOperator | 'Inconnu';
  shortCode: string;
  normalizedPhone: string;
  smsFeeDzd: number;
  totalDebitedDzd: number;
  errors: string[];
}

export interface SubscriptionPlanOption {
  id: string;
  label: string;
  durationDays: number;
  priceDzd: number;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanOption[] = [
  { id: 'mensuel-30', label: 'Abonnement Mensuel (30 jours)', durationDays: 30, priceDzd: 2500 },
  { id: 'trimestriel-90', label: 'Abonnement Trimestriel (90 jours)', durationDays: 90, priceDzd: 6900 },
  { id: 'annuel-365', label: 'Abonnement Pro Annuel (365 jours)', durationDays: 365, priceDzd: 24000 },
];

export interface SubscriptionRechargeInput {
  fullName: string;
  phone: string;
  voucherCode: string;
  planId: string;
  amountDzd: number;
  wilaya: string;
}

export interface SubscriptionRechargeValidationResult {
  valid: boolean;
  maskedVoucher: string;
  normalizedPhone: string;
  operator: TelecomOperator | 'Inconnu';
  planLabel: string;
  durationDays: number;
  errors: string[];
}

export interface CibWidgetConfig {
  brandName: string;
  amountDzd: number;
  accentColor: string;
}

export function luhnCheck(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function detectCardNetwork(cardNumber: string): PaymentNetwork {
  const digits = cardNumber.replace(/\D/g, '');
  if (MCLDZ_CONFIG.edahabiaPrefixes.some((p) => digits.startsWith(p))) {
    return 'Edahabia';
  }
  if (MCLDZ_CONFIG.cibPrefixes.some((p) => digits.startsWith(p))) {
    return 'CIB';
  }
  return 'Inconnu';
}

export function getSmsShortCode(operator?: TelecomOperator): string {
  if (operator === 'Mobilis') return '6600';
  if (operator === 'Djezzy') return '7700';
  if (operator === 'Ooredoo') return '5500';
  return '6600';
}

export function validateCibForm(input: CibPaymentInput): CibValidationResult {
  const errors: string[] = [];
  const cleanName = sanitize(input.fullName, 80);
  if (cleanName.length < 3) {
    errors.push('Le nom du titulaire doit contenir au moins 3 caractères.');
  }

  const phoneCheck = validatePhone(input.phone);
  if (!phoneCheck.valid) {
    errors.push(phoneCheck.error || 'Numéro de téléphone algérien invalide.');
  }

  const digits = (input.cardNumber || '').replace(/\D/g, '');
  const network = detectCardNetwork(digits);
  if (digits.length !== 16) {
    errors.push('Le numéro de carte CIB / Edahabia doit comporter 16 chiffres.');
  } else if (!luhnCheck(digits)) {
    errors.push('Numéro de carte invalide (échec du contrôle Luhn).');
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((input.expiry || '').trim())) {
    errors.push('Date d’expiration invalide (format MM/AA).');
  }

  if (!/^\d{3}$/.test((input.cvv || '').trim())) {
    errors.push('Code CVV2/CVC2 à 3 chiffres requis.');
  }

  if (
    typeof input.amountDzd !== 'number' ||
    Number.isNaN(input.amountDzd) ||
    input.amountDzd < MCLDZ_CONFIG.minAmountDzd ||
    input.amountDzd > MCLDZ_CONFIG.maxAmountDzd
  ) {
    errors.push(
      `Montant autorisé entre ${MCLDZ_CONFIG.minAmountDzd} et ${MCLDZ_CONFIG.maxAmountDzd} DZD.`,
    );
  }

  return {
    valid: errors.length === 0,
    network,
    maskedCard: maskCardNumber(digits),
    normalizedPhone: phoneCheck.normalized,
    errors,
  };
}

export function validateSmsCreditForm(input: SmsCreditInput): SmsCreditValidationResult {
  const errors: string[] = [];
  const cleanName = sanitize(input.fullName, 80);
  if (cleanName.length < 3) {
    errors.push('Le nom du titulaire de la ligne doit contenir au moins 3 caractères.');
  }

  const phoneCheck = validatePhone(input.phone);
  if (!phoneCheck.valid) {
    errors.push(phoneCheck.error || 'Numéro mobile algérien (05/06/07) requis.');
  }

  const otp = (input.otpCode || '').trim();
  if (!/^\d{4,6}$/.test(otp)) {
    errors.push('Code de confirmation SMS à 4 ou 6 chiffres requis.');
  }

  const maxSmsAmount = 25000;
  if (
    typeof input.amountDzd !== 'number' ||
    Number.isNaN(input.amountDzd) ||
    input.amountDzd < MCLDZ_CONFIG.minAmountDzd ||
    input.amountDzd > maxSmsAmount
  ) {
    errors.push(
      `Le paiement par crédit SMS est plafonné entre ${MCLDZ_CONFIG.minAmountDzd} et ${maxSmsAmount.toLocaleString('fr-FR')} DZD.`,
    );
  }

  const operator: TelecomOperator | 'Inconnu' = phoneCheck.operator ?? 'Inconnu';
  const shortCode = getSmsShortCode(phoneCheck.operator);
  const cleanAmount = Math.max(0, Math.round(Number(input.amountDzd) || 0));
  const smsFeeDzd = cleanAmount > 0 ? Math.max(10, Math.round(cleanAmount * 0.02)) : 0;

  return {
    valid: errors.length === 0,
    operator,
    shortCode,
    normalizedPhone: phoneCheck.normalized,
    smsFeeDzd,
    totalDebitedDzd: cleanAmount + smsFeeDzd,
    errors,
  };
}

export function validateSubscriptionRechargeForm(
  input: SubscriptionRechargeInput,
): SubscriptionRechargeValidationResult {
  const errors: string[] = [];
  const cleanName = sanitize(input.fullName, 80);
  if (cleanName.length < 3) {
    errors.push('Le nom de l’abonné doit contenir au moins 3 caractères.');
  }

  const phoneCheck = validatePhone(input.phone);
  if (!phoneCheck.valid) {
    errors.push(phoneCheck.error || 'Numéro mobile algérien invalide.');
  }

  const voucherDigits = (input.voucherCode || '').replace(/\D/g, '');
  if (voucherDigits.length < 14 || voucherDigits.length > 16) {
    errors.push('Le code de carte de recharge / abonnement doit comporter 14 à 16 chiffres.');
  } else if (/^(\d)\1+$/.test(voucherDigits)) {
    errors.push('Code PIN de carte de recharge non reconnu.');
  }

  if (
    typeof input.amountDzd !== 'number' ||
    Number.isNaN(input.amountDzd) ||
    input.amountDzd < MCLDZ_CONFIG.minAmountDzd ||
    input.amountDzd > MCLDZ_CONFIG.maxAmountDzd
  ) {
    errors.push(
      `Montant de recharge autorisé entre ${MCLDZ_CONFIG.minAmountDzd} et ${MCLDZ_CONFIG.maxAmountDzd} DZD.`,
    );
  }

  const matchedPlan = SUBSCRIPTION_PLANS.find((p) => p.id === input.planId);

  return {
    valid: errors.length === 0,
    maskedVoucher: maskCardNumber(voucherDigits),
    normalizedPhone: phoneCheck.normalized,
    operator: phoneCheck.operator ?? 'Inconnu',
    planLabel: matchedPlan ? matchedPlan.label : 'Recharge Carte Abonnement Libre',
    durationDays: matchedPlan ? matchedPlan.durationDays : 30,
    errors,
  };
}

export function renderCibWidgetHtml(config: CibWidgetConfig): string {
  const brand = sanitize(config.brandName || 'Boutique DZ', 60);
  const amount = Math.max(
    MCLDZ_CONFIG.minAmountDzd,
    Math.min(MCLDZ_CONFIG.maxAmountDzd, Math.round(config.amountDzd || 4500)),
  );
  const accent = /^#[0-9a-fA-F]{6}$/.test(config.accentColor)
    ? config.accentColor
    : '#E95420';

  return `<section id="cib-checkout" style="margin-top:40px;padding:28px;border-radius:14px;background:#0f172a;border:1px solid rgba(255,255,255,0.12);color:#f8fafc;">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px;">
    <div>
      <h2 style="margin:0;font-size:20px;font-weight:700;">Paiement CIB / Edahabia · SMS Crédit · Recharge</h2>
      <p style="margin:4px 0 0;font-size:13px;color:#94a3b8;">Règlement instantané pour ${brand} · SATIM / Algérie Poste / Opérateurs DZ</p>
    </div>
    <div style="font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;">${amount.toLocaleString('fr-FR')} DZD</div>
  </div>
  <form onsubmit="event.preventDefault(); const msg = document.getElementById('cib-status'); const sel = this.querySelector('select'); if(msg){ msg.textContent = 'Demande (' + (sel ? sel.value : 'CIB') + ') enregistrée pour ${brand} (${amount} DZD).'; }" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
    <input required type="text" placeholder="Nom complet" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;" />
    <input required type="tel" placeholder="05 / 06 / 07 XX XX XX XX" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;" />
    <select style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;">
      <option value="CIB">Carte CIB Interbancaire</option>
      <option value="Edahabia">Carte Edahabia Algérie Poste</option>
      <option value="SMS Crédit">Paiement SMS Crédit (Mobilis / Djezzy / Ooredoo)</option>
      <option value="Carte Abonnement">Recharge Carte Abonnement (PIN 14-16)</option>
    </select>
    <button type="submit" style="padding:10px 16px;border-radius:8px;border:none;background:${accent};color:#fff;font-weight:700;cursor:pointer;">Payer ${amount.toLocaleString('fr-FR')} DZD</button>
  </form>
  <p id="cib-status" style="margin:12px 0 0;font-size:13px;color:#86efac;"></p>
</section>`;
}
