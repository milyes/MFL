import {
  AI23N_INNOVATION_MODULES,
  buildLocalCustomModule,
  compileInnovationBundle,
} from '../mcldz/aiInnovationModules';
import { buildAi23nExecHtml, generateTemplateHtml } from '../mcldz/generator';
import type { TestSuiteDefinition } from './types';

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

export const aiInnovationSuite: TestSuiteDefinition = {
  id: 'ai-innovation',
  fileName: 'tests/test_ai_innovation.py',
  title: 'Modules IA Innovation AI23N',
  tests: [
    {
      id: 'ai-mod-1',
      name: 'Catalogue expose 6 modules IA innovation AI23N distincts',
      run: () => {
        assert(AI23N_INNOVATION_MODULES.length === 6, 'Attendu 6 modules IA innovation');
        const ids = new Set(AI23N_INNOVATION_MODULES.map((m) => m.id));
        assert(ids.size === 6, 'IDs de modules dupliqués');
      },
    },
    {
      id: 'ai-mod-2',
      name: 'compileInnovationBundle injecte CSS, HTML et JS avant </body>',
      run: () => {
        const base = generateTemplateHtml({
          brandName: 'Atlas IA',
          headline: 'Atlas IA',
          description: 'Plateforme test',
          category: 'Tech & SaaS',
          priceDzd: 6500,
        });
        const res = compileInnovationBundle({
          baseHtml: base,
          selectedModuleIds: ['darija-nlp', 'cib-fraud-shield'],
          context: {
            brandName: 'Atlas IA',
            category: 'Tech & SaaS',
            wilaya: 'Alger',
            priceDzd: 6500,
          },
        });
        assert(res.activeModules.length === 2, '2 modules actifs attendus');
        assert(
          res.compiledHtml.includes('data-ai23n-mod="darija-nlp"'),
          'Module darija-nlp manquant',
        );
        assert(
          res.compiledHtml.includes('data-ai23n-mod="cib-fraud-shield"'),
          'Module cib-fraud-shield manquant',
        );
        assert(res.compiledHtml.endsWith('</html>'), 'Structure HTML5 cassée');
      },
    },
    {
      id: 'ai-mod-3',
      name: 'buildLocalCustomModule assainit les balises XSS dans le prompt',
      run: () => {
        const mod = buildLocalCustomModule({
          promptText: '<script>alert(1)</script>Calculateur marge DZ',
          brandName: 'SafeBrand',
          category: 'E-Commerce',
          wilaya: 'Oran',
          priceDzd: 4200,
        });
        assert(!mod.htmlSection.includes('<script>alert(1)'), 'Script XSS non neutralisé');
        assert(mod.htmlSection.includes('SafeBrand'), 'Nom de marque manquant');
      },
    },
    {
      id: 'ai-mod-4',
      name: 'buildAi23nExecHtml embarque les modules IA innovation dans le snapshot',
      run: () => {
        const exec = buildAi23nExecHtml({
          appName: 'AI23N Innovation Runtime',
          version: 'AI23N-v2.3',
          activeBrand: 'Atlas IA',
          activeCategory: 'Tech & SaaS',
          activePriceDzd: 8500,
          innovationModules: [
            { id: 'darija-nlp', title: 'IA Darija NLP (ai23n_darija.mod)', isOpen: true },
          ],
        });
        assert(exec.includes('ai23n_darija.mod'), 'Module innovation absent du snapshot exec');
      },
    },
  ],
};
