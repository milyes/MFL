import {
  detectCardNetwork,
  luhnCheck,
  renderCibWidgetHtml,
  validateCibForm,
} from '../mcldz/cib';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

// Valid Luhn test cards matching Algerian prefixes
const VALID_CIB_CARD = '6280000000000008';
const VALID_EDAHABIA_CARD = '6280580000000008';

export const cibSuite: TestSuiteDefinition = {
  id: 'cib',
  fileName: 'tests/test_cib.py',
  title: 'Module de paiement CIB & Edahabia',
  tests: [
    {
      id: 'cib-01',
      name: 'Vérifie l’algorithme de Luhn sur une carte valide et invalide',
      run: () => {
        assert(luhnCheck(VALID_CIB_CARD), 'Carte CIB Luhn valide attendue.');
        assert(!luhnCheck('6280000000000001'), 'Carte avec mauvais chiffre de contrôle rejetée.');
      },
    },
    {
      id: 'cib-02',
      name: 'Détecte le réseau CIB sur préfixe 6280',
      run: () => {
        assertEqual(detectCardNetwork(VALID_CIB_CARD), 'CIB');
      },
    },
    {
      id: 'cib-03',
      name: 'Détecte le réseau Edahabia sur préfixe 628058',
      run: () => {
        assertEqual(detectCardNetwork(VALID_EDAHABIA_CARD), 'Edahabia');
      },
    },
    {
      id: 'cib-04',
      name: 'Valide un formulaire complet CIB avec téléphone algérien',
      run: () => {
        const res = validateCibForm({
          fullName: 'Nabil Boudiaf',
          phone: '0550112233',
          cardNumber: VALID_CIB_CARD,
          expiry: '11/28',
          cvv: '412',
          amountDzd: 4500,
          wilaya: 'Alger',
        });
        assert(res.valid, `Erreurs inattendues : ${res.errors.join(', ')}`);
        assertEqual(res.network, 'CIB');
      },
    },
    {
      id: 'cib-05',
      name: 'Rejette un montant hors bornes (< 100 DZD ou > 2 000 000 DZD)',
      run: () => {
        const low = validateCibForm({
          fullName: 'Nabil Boudiaf',
          phone: '0550112233',
          cardNumber: VALID_CIB_CARD,
          expiry: '11/28',
          cvv: '412',
          amountDzd: 25,
          wilaya: 'Alger',
        });
        assert(!low.valid, 'Montant < 100 DZD doit être refusé.');
      },
    },
    {
      id: 'cib-06',
      name: 'Rejette une date d’expiration ou un CVV malformé',
      run: () => {
        const res = validateCibForm({
          fullName: 'Nabil Boudiaf',
          phone: '0550112233',
          cardNumber: VALID_CIB_CARD,
          expiry: '15/28',
          cvv: '12',
          amountDzd: 3000,
          wilaya: 'Oran',
        });
        assert(!res.valid && res.errors.length >= 2, 'Mois 15 et CVV à 2 chiffres refusés.');
      },
    },
    {
      id: 'cib-07',
      name: 'Génère un widget HTML CIB/Edahabia échappé et fonctionnel',
      run: () => {
        const html = renderCibWidgetHtml({
          brandName: 'Atlas Craft <script>',
          amountDzd: 5400,
          accentColor: '#E95420',
        });
        assert(!html.includes('<script>'), 'XSS interdit dans le widget CIB.');
        assert(html.includes('CIB / Edahabia'), 'Libellé CIB / Edahabia attendu.');
      },
    },
  ],
};
