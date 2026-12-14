import {
  exportProductExplanationMarkdown,
  exportUserManualMarkdown,
  FAQ_ITEMS,
  KEYBOARD_SHORTCUTS,
  PRODUCT_EXPLANATION,
  USER_MANUAL_STEPS,
} from '../mcldz/productGuideData';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const manualSuite: TestSuiteDefinition = {
  id: 'manual',
  fileName: 'tests/test_manual.py',
  title: 'Manuel d’Utilisateur & Explication du Produit',
  tests: [
    {
      id: 'man-01',
      name: 'L’explication du produit définit 7 piliers clés et 4 segments d’audience',
      run: () => {
        assertEqual(PRODUCT_EXPLANATION.corePillars.length, 7);
        assertEqual(PRODUCT_EXPLANATION.targetAudience.length, 4);
        assert(PRODUCT_EXPLANATION.name.includes('MCL_MILYES'), 'Nom de produit attendu.');
        assert(PRODUCT_EXPLANATION.summary.length > 100, 'Résumé détaillé attendu.');
        assertEqual(PRODUCT_EXPLANATION.algeriaOptimizations.length, 4);
      },
    },
    {
      id: 'man-02',
      name: 'Le manuel utilisateur contient exactement 8 étapes ordonnées avec objectifs et consignes',
      run: () => {
        assertEqual(USER_MANUAL_STEPS.length, 8);
        for (let i = 0; i < USER_MANUAL_STEPS.length; i++) {
          assertEqual(USER_MANUAL_STEPS[i].stepNumber, i + 1);
          assert(USER_MANUAL_STEPS[i].title.length > 5, 'Titre d’étape requis.');
          assert(USER_MANUAL_STEPS[i].instructions.length >= 3, 'Au moins 3 consignes requises.');
          assert(USER_MANUAL_STEPS[i].objective.length > 10, 'Objectif requis.');
        }
      },
    },
    {
      id: 'man-03',
      name: 'Les générateurs Markdown exportent des documents complets avec titres et sommaire',
      run: () => {
        const productMd = exportProductExplanationMarkdown();
        assert(productMd.includes('# MCL_MILYES · Forge Studio DZ'), 'Titre produit attendu.');
        assert(productMd.includes('Piliers et Fonctionnalités Clés'), 'Section piliers attendue.');

        const manualMd = exportUserManualMarkdown();
        assert(manualMd.includes('# Manuel d\'Utilisateur'), 'Titre manuel attendu.');
        assert(manualMd.includes('Étape 1 :'), 'Étape 1 attendue.');
        assert(manualMd.includes('Étape 8 :'), 'Étape 8 attendue.');
      },
    },
    {
      id: 'man-04',
      name: 'La FAQ et les raccourcis clavier couvrent CIB, 58 wilayas, SMS et Ctrl+Entrée',
      run: () => {
        assert(FAQ_ITEMS.length >= 5, 'Au moins 5 questions fréquentes attendues.');
        const cibFaq = FAQ_ITEMS.find((f) => f.question.includes('CIB'));
        assert(Boolean(cibFaq), 'FAQ sur les cartes CIB/Edahabia requise.');
        const wilayaFaq = FAQ_ITEMS.find((f) => f.question.includes('58 wilayas'));
        assert(Boolean(wilayaFaq), 'FAQ sur les 58 wilayas requise.');

        const enterShortcut = KEYBOARD_SHORTCUTS.find((k) => k.keyCombo.includes('Entrée'));
        assert(Boolean(enterShortcut), 'Raccourci Ctrl+Entrée documenté requis.');
        const escShortcut = KEYBOARD_SHORTCUTS.find((k) => k.keyCombo.includes('Échap'));
        assert(Boolean(escShortcut), 'Raccourci Échap documenté requis.');
      },
    },
  ],
};
