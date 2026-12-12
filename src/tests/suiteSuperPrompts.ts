import {
  SUPER_PRODUCT_PROMPTS,
  buildCustomSuperCommand,
  buildMasterPromptWithContext,
  formatSuperListMarkdown,
} from '../mcldz/superPromptCatalog';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const superPromptsSuite: TestSuiteDefinition = {
  id: 'super-prompts',
  fileName: 'tests/test_super_prompts.py',
  title: 'Super Liste Commandes & Prompts Produits Haut Niveau',
  tests: [
    {
      id: 'sup-01',
      name: 'Contient au moins 12 commandes produits haut niveau avec codes uniques',
      run: () => {
        assert(SUPER_PRODUCT_PROMPTS.length >= 12, 'Minimum 12 commandes attendues.');
        const ids = new Set(SUPER_PRODUCT_PROMPTS.map((c) => c.id));
        const codes = new Set(SUPER_PRODUCT_PROMPTS.map((c) => c.code));
        assertEqual(ids.size, SUPER_PRODUCT_PROMPTS.length);
        assertEqual(codes.size, SUPER_PRODUCT_PROMPTS.length);
      },
    },
    {
      id: 'sup-02',
      name: 'Chaque commande inclut 3 livrables et un tarif DZD valide',
      run: () => {
        for (const cmd of SUPER_PRODUCT_PROMPTS) {
          assertEqual(cmd.deliverables.length, 3);
          assert(cmd.priceDzd >= 1000, `Tarif DZD invalide sur ${cmd.code}`);
          assert(cmd.commandLine.startsWith('/prompt '), `CLI invalide sur ${cmd.code}`);
        }
      },
    },
    {
      id: 'sup-03',
      name: 'buildMasterPromptWithContext injecte la marque, wilaya et assainit XSS',
      run: () => {
        const res = buildMasterPromptWithContext(SUPER_PRODUCT_PROMPTS[0], {
          brandName: 'Atlas<script>alert(1)</script> Pro',
          wilaya: 'Oran',
          priceDzd: 19500,
          extraInstruction: 'Priorité CIB SATIM',
        });
        assert(!res.brandName.includes('<script>'), 'XSS doit être neutralisé.');
        assert(res.commandLine.includes('--wilaya="Oran"'), 'Wilaya attendue dans CLI.');
        assert(res.masterPrompt.includes('Priorité CIB SATIM'), 'Directive attendue.');
      },
    },
    {
      id: 'sup-04',
      name: 'buildCustomSuperCommand et formatSuperListMarkdown produisent un lot valide',
      run: () => {
        const custom = buildCustomSuperCommand({
          title: 'Centrale Logistique 58W',
          masterPrompt: 'Gestion flotte livraison inter-wilayas avec CIB.',
          brandSuggestion: 'TransDZ',
          category: 'Services',
          tier: 'Architecture',
          wilaya: 'Sétif',
          priceDzd: 8400,
          existingCount: 2,
        });
        assertEqual(custom.code, 'CMD-P03');
        assertEqual(custom.isCustom, true);
        const md = formatSuperListMarkdown([custom, SUPER_PRODUCT_PROMPTS[0]]);
        assert(md.includes('CMD-P03 — Centrale Logistique 58W'), 'Titre custom attendu.');
        assert(md.includes('CMD-01'), 'Commande catalogue attendue.');
      },
    },
  ],
};
