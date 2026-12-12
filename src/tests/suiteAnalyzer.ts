import { detectCategory, extractKeywords } from '../mcldz/analyzer';
import { BUSINESS_IDEAS } from '../mcldz/ideas';
import { MCLDZ_CONFIG } from '../mcldz/config';
import { WILAYAS_58, findWilayaByName } from '../mcldz/wilayas';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const analyzerSuite: TestSuiteDefinition = {
  id: 'analyzer',
  fileName: 'tests/test_analyzer.py',
  title: 'Analyseur lexical & détection des 5 catégories',
  tests: [
    {
      id: 'ana-01',
      name: 'Détecte E-Commerce sur un prompt boutique & livraison',
      run: () => {
        const res = detectCategory('Boutique en ligne de vente cosmétique avec livraison colis');
        assertEqual(res.category, 'E-Commerce');
      },
    },
    {
      id: 'ana-02',
      name: 'Détecte Services sur un prompt plomberie & dépannage',
      run: () => {
        const res = detectCategory('Dépannage plomberie et intervention artisan à domicile');
        assertEqual(res.category, 'Services');
      },
    },
    {
      id: 'ana-03',
      name: 'Détecte Tech & SaaS sur un prompt logiciel cloud & API',
      run: () => {
        const res = detectCategory('Logiciel SaaS de facturation cloud avec API et tableau de bord');
        assertEqual(res.category, 'Tech & SaaS');
      },
    },
    {
      id: 'ana-04',
      name: 'Détecte Restauration sur un prompt traiteur & menu',
      run: () => {
        const res = detectCategory('Service traiteur, pâtisserie et box repas pour restaurant');
        assertEqual(res.category, 'Restauration');
      },
    },
    {
      id: 'ana-05',
      name: 'Détecte Éducation sur un prompt formation & bootcamp',
      run: () => {
        const res = detectCategory('Bootcamp formation certifiante et cours en ligne BAC');
        assertEqual(res.category, 'Éducation');
      },
    },
    {
      id: 'ana-06',
      name: 'Gère un texte vide sans exception avec fallback cohérent',
      run: () => {
        const res = detectCategory('');
        assert(MCLDZ_CONFIG.categories.includes(res.category), 'Catégorie valide attendue.');
        assert(res.confidence >= 30, 'Confiance minimale attendue.');
      },
    },
    {
      id: 'ana-07',
      name: 'Extrait des mots-clés pertinents sans mots vides',
      run: () => {
        const tokens = extractKeywords('Plateforme pour la livraison rapide dans votre wilaya');
        assert(tokens.includes('plateforme') && tokens.includes('livraison'), 'Tokens attendus.');
        assert(!tokens.includes('pour') && !tokens.includes('dans'), 'Mots vides exclus.');
      },
    },
    {
      id: 'ana-08',
      name: 'Retourne un prix recommandé positif en DZD',
      run: () => {
        const res = detectCategory('SaaS facturation cloud');
        assert(res.recommendedPriceDzd >= 1000, 'Prix DZD recommandé attendu.');
      },
    },
    {
      id: 'ana-09',
      name: 'Le catalogue ideas.ts contient exactement 20 idées sur 5 catégories',
      run: () => {
        assertEqual(BUSINESS_IDEAS.length, 20);
        const uniqueCats = new Set(BUSINESS_IDEAS.map((i) => i.category));
        assertEqual(uniqueCats.size, 5);
      },
    },
    {
      id: 'ana-10',
      name: 'Les scores de répartition couvrent toutes les catégories',
      run: () => {
        const res = detectCategory('Boutique produit livraison');
        assertEqual(res.breakdown.length, 5);
      },
    },
    {
      id: 'ana-11',
      name: 'La liste officielle contient exactement 58 wilayas algériennes (01 à 58)',
      run: () => {
        assertEqual(WILAYAS_58.length, 58);
        const codes = new Set(WILAYAS_58.map((w) => w.code));
        assertEqual(codes.size, 58);
        assertEqual(WILAYAS_58[0].code, '01');
        assertEqual(WILAYAS_58[0].name, 'Adrar');
        assertEqual(WILAYAS_58[57].code, '58');
        assertEqual(WILAYAS_58[57].name, 'El Meniaa');
      },
    },
    {
      id: 'ana-12',
      name: 'findWilayaByName résout par nom, code ou libellé formaté',
      run: () => {
        assertEqual(findWilayaByName('Alger')?.code, '16');
        assertEqual(findWilayaByName('31')?.name, 'Oran');
        assertEqual(findWilayaByName('58 — El Meniaa')?.region, 'Sud');
        assertEqual(findWilayaByName(''), undefined);
      },
    },
  ],
};
