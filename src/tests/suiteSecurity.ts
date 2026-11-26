import {
  maskCardNumber,
  sanitize,
  sanitizeUrl,
  stripTagsAndScripts,
  validatePhone,
} from '../mcldz/security';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const securitySuite: TestSuiteDefinition = {
  id: 'security',
  fileName: 'tests/test_security.py',
  title: 'Sécurité, échappement XSS & validation DZ',
  tests: [
    {
      id: 'sec-01',
      name: 'Échappe les balises <script> via sanitize()',
      run: () => {
        const out = sanitize('<script>alert(1)</script>');
        assert(!out.includes('<script>'), 'Les balises script ne doivent pas subsister.');
        assert(out.includes('&lt;script&gt;'), 'Les chevrons doivent être échappés.');
      },
    },
    {
      id: 'sec-02',
      name: 'Échappe les guillemets doubles et simples',
      run: () => {
        const out = sanitize(`"test" & 'ok'`);
        assert(out.includes('&quot;') && out.includes('&#x27;'), 'Guillemets non échappés.');
      },
    },
    {
      id: 'sec-03',
      name: 'Tronque les chaînes dépassant maxLength',
      run: () => {
        const out = sanitize('A'.repeat(200), 50);
        assertEqual(out.length, 50);
      },
    },
    {
      id: 'sec-04',
      name: 'Gère les entrées non textuelles en retournant vide',
      run: () => {
        assertEqual(sanitize(null), '');
        assertEqual(sanitize(12345), '');
      },
    },
    {
      id: 'sec-05',
      name: 'Supprime les scripts et gestionnaires inline via stripTagsAndScripts()',
      run: () => {
        const out = stripTagsAndScripts('<img src=x onerror=alert(1)>Bonjour');
        assert(!out.includes('onerror='), 'Le gestionnaire inline doit être supprimé.');
        assert(out.includes('Bonjour'), 'Le texte légitime doit être conservé.');
      },
    },
    {
      id: 'sec-06',
      name: 'Bloque les URLs javascript: et data:',
      run: () => {
        assertEqual(sanitizeUrl('javascript:alert(1)'), '#');
        assertEqual(sanitizeUrl('data:text/html,<svg onload=alert(1)>'), '#');
      },
    },
    {
      id: 'sec-07',
      name: 'Autorise les URLs https:// et chemins relatifs',
      run: () => {
        assertEqual(sanitizeUrl('https://mcldz.dz/offre'), 'https://mcldz.dz/offre');
        assertEqual(sanitizeUrl('/checkout'), '/checkout');
      },
    },
    {
      id: 'sec-08',
      name: 'Valide un numéro Mobilis local (06)',
      run: () => {
        const res = validatePhone('06 61 23 45 67');
        assert(res.valid, 'Numéro 06 valide attendu.');
        assertEqual(res.operator, 'Mobilis');
      },
    },
    {
      id: 'sec-09',
      name: 'Valide et normalise un numéro Djezzy international (+213 7...)',
      run: () => {
        const res = validatePhone('+213 770 11 22 33');
        assert(res.valid, 'Numéro +213 7 valide attendu.');
        assertEqual(res.operator, 'Djezzy');
        assert(res.normalized.startsWith('+213 7'), 'Normalisation +213 attendue.');
      },
    },
    {
      id: 'sec-10',
      name: 'Rejette un numéro fixe ou hors gabarit algérien',
      run: () => {
        const res = validatePhone('021 45 67 89');
        assert(!res.valid, 'Un indicatif 021 ne doit pas passer comme mobile 05/06/07.');
      },
    },
    {
      id: 'sec-11',
      name: 'Masque correctement un numéro de carte bancaire',
      run: () => {
        assertEqual(maskCardNumber('6280 5812 3456 7890'), '6280 **** **** 7890');
      },
    },
  ],
};
