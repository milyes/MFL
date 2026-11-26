import { MCLDZ_CONFIG } from './config';
import { maskCardNumber, sanitize, validatePhone } from './security';

export type PaymentNetwork = 'CIB' | 'Edahabia' | 'Inconnu';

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
      <h2 style="margin:0;font-size:20px;font-weight:700;">Paiement Sécurisé CIB / Edahabia</h2>
      <p style="margin:4px 0 0;font-size:13px;color:#94a3b8;">Règlement instantané pour ${brand} · SATIM / Algérie Poste</p>
    </div>
    <div style="font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;">${amount.toLocaleString('fr-FR')} DZD</div>
  </div>
  <form onsubmit="event.preventDefault(); const msg = document.getElementById('cib-status'); if(msg){ msg.textContent = 'Demande de paiement enregistrée pour ${brand} (${amount} DZD).'; }" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
    <input required type="text" placeholder="Nom complet" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;" />
    <input required type="tel" placeholder="05 / 06 / 07 XX XX XX XX" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;" />
    <select style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#fff;">
      <option value="CIB">Carte CIB Interbancaire</option>
      <option value="Edahabia">Carte Edahabia Algérie Poste</option>
    </select>
    <button type="submit" style="padding:10px 16px;border-radius:8px;border:none;background:${accent};color:#fff;font-weight:700;cursor:pointer;">Payer ${amount.toLocaleString('fr-FR')} DZD</button>
  </form>
  <p id="cib-status" style="margin:12px 0 0;font-size:13px;color:#86efac;"></p>
</section>`;
}
