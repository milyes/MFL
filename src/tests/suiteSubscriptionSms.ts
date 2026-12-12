import {
  applySmsPackPurchase,
  applySubscriptionRedemption,
  computeRemainingDays,
  createInitialSmsWalletState,
  createInitialSubscriptionState,
  dispatchSmsNotifications,
  parseRedemptionCode,
  renderLeadSmsTemplate,
} from '../mcldz/subscriptionSms';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const subscriptionSmsSuite: TestSuiteDefinition = {
  id: 'subscription-sms',
  fileName: 'tests/test_subscription_sms.py',
  title: 'Abonnement Forge Studio DZ, Vouchers & Crédits SMS Leads',
  tests: [
    {
      id: 'sub-01',
      name: 'Valide un code voucher promo Forge Studio DZ et un code PIN 16 chiffres',
      run: () => {
        const voucherRes = parseRedemptionCode('FORGE-PRO-30');
        assertEqual(voucherRes.valid, true);
        assertEqual(voucherRes.kind, 'Voucher Promo');
        assertEqual(voucherRes.daysToAdd, 30);
        assertEqual(voucherRes.bonusSmsCredits, 25);

        const pinRes = parseRedemptionCode('4490 8821 3304 1920', 'trimestriel-90');
        assertEqual(pinRes.valid, true);
        assertEqual(pinRes.kind, 'Carte Recharge');
        assertEqual(pinRes.daysToAdd, 90);
        assert(pinRes.maskedCode.includes('****'), 'Code PIN doit être masqué.');
      },
    },
    {
      id: 'sub-02',
      name: 'Refuse un code de recharge vide ou invalide',
      run: () => {
        const invalid = parseRedemptionCode('1111 1111 1111 1111');
        assertEqual(invalid.valid, false);
        assertEqual(invalid.kind, 'Invalide');
      },
    },
    {
      id: 'sub-03',
      name: 'applySubscriptionRedemption prolonge la date d’expiration et journalise le renouvellement',
      run: () => {
        const now = new Date('2026-12-12T10:00:00Z');
        const initial = createInitialSubscriptionState(now);
        const beforeDays = computeRemainingDays(initial.expiresAt, now.getTime());
        const redeemed = applySubscriptionRedemption(initial, {
          code: 'DZ58-PACK-90',
          subscriberName: 'Sarl Atlas',
          now,
        });
        assertEqual(redeemed.ok, true);
        const afterDays = computeRemainingDays(redeemed.nextState.expiresAt, now.getTime());
        assertEqual(afterDays, beforeDays + 90);
        assertEqual(redeemed.nextState.redemptions.length, initial.redemptions.length + 1);
      },
    },
    {
      id: 'sub-04',
      name: 'applySmsPackPurchase crédite le portefeuille SMS et dispatchSmsNotifications débite 1 SMS par lead valide',
      run: () => {
        const wallet = createInitialSmsWalletState();
        const purchased = applySmsPackPurchase(wallet, {
          packId: 'sms-500',
          paymentMethod: 'Edahabia',
          buyerName: 'Studio DZ',
        });
        assertEqual(purchased.ok, true);
        assertEqual(purchased.nextWallet.balance, wallet.balance + 500);

        const tpl = renderLeadSmsTemplate('Bonjour {nom}, {projet} ({montant}) à {wilaya}', {
          fullName: 'Karim',
          projectTitle: 'Fatora',
          wilaya: 'Oran',
          amountDzd: 4500,
        });
        assert(tpl.includes('Karim') && tpl.includes('Oran'), 'Interpolation template attendue.');

        const sent = dispatchSmsNotifications(purchased.nextWallet, {
          recipients: [
            {
              id: 'l-1',
              fullName: 'Karim',
              phone: '0550 12 34 56',
              wilaya: 'Oran',
              projectTitle: 'Fatora',
              amountDzd: 4500,
            },
          ],
          messageTemplate: 'Bonjour {nom}, commande confirmée pour {wilaya}.',
        });
        assertEqual(sent.ok, true);
        assertEqual(sent.nextWallet.balance, purchased.nextWallet.balance - 1);
        assertEqual(sent.sentRecords[0].operator, 'Ooredoo');
      },
    },
  ],
};
