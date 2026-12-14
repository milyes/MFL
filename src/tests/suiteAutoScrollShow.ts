import { getAutoScrollShowScript, injectAutoScrollShowScript } from '../mcldz/autoScrollShow';
import { buildAi23nExecHtml, generateTemplateHtml } from '../mcldz/generator';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const autoScrollShowSuite: TestSuiteDefinition = {
  id: 'autoscroll-show',
  fileName: 'tests/test_autoscroll_show.py',
  title: 'Moteur AutoScroll Show & Défilement Cinématique DZ',
  tests: [
    {
      id: 'scroll-01',
      name: 'Le script AutoScroll Show contient le protocole postMessage et les contrôles',
      run: () => {
        const script = getAutoScrollShowScript({
          speed: 1.5,
          enableFloatingButton: true,
          accentColor: '#E95420',
        });
        assert(script.includes('id="mcl-autoscroll-show-engine"'), 'ID de script requis.');
        assert(script.includes('AUTOSCROLL_SHOW_CMD'), 'Écouteur de commandes parent requis.');
        assert(script.includes('AUTOSCROLL_SHOW_STATE'), 'Émetteur d’état requis.');
        assert(script.includes('mcl-autoscroll-btn'), 'Bouton flottant requis.');
        assert(script.includes('window.__MCL_AUTOSCROLL_SHOW__'), 'API programmable requise.');
      },
    },
    {
      id: 'scroll-02',
      name: 'injectAutoScrollShowScript injecte proprement le script avant </body> sans duplication',
      run: () => {
        const raw = '<html><head><title>Test</title></head><body><h1>Hello</h1></body></html>';
        const injected = injectAutoScrollShowScript(raw);
        assert(injected.includes('id="mcl-autoscroll-show-engine"'), 'Script injecté attendu.');
        assert(injected.includes('</body>'), 'Balise </body> conservée.');

        // Test d’idempotence : ne doit pas réinjecter si déjà présent
        const twice = injectAutoScrollShowScript(injected);
        const matches = (twice.match(/mcl-autoscroll-show-engine/g) || []).length;
        assertEqual(matches, 1);
      },
    },
    {
      id: 'scroll-03',
      name: 'generateTemplateHtml intègre automatiquement le moteur AutoScroll Show',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Boutique Oran',
          headline: 'Mode & Style',
          description: 'Prêt-à-porter.',
          category: 'E-Commerce',
          priceDzd: 3500,
        });
        assert(html.includes('id="mcl-autoscroll-show-engine"'), 'Script AutoScroll Show requis.');
        assert(html.includes('AutoScroll Show'), 'Bouton ou label AutoScroll Show attendu.');
      },
    },
    {
      id: 'scroll-04',
      name: 'buildAi23nExecHtml prend en charge la commande autoscrollshow dans le terminal',
      run: () => {
        const html = buildAi23nExecHtml({
          appName: 'AI23N Exec',
          version: 'v2.3',
          activeBrand: 'SaaS Alger',
          activeCategory: 'Tech & SaaS',
          activePriceDzd: 4900,
        });
        assert(html.includes('autoscrollshow'), 'Commande autoscrollshow documentée requise.');
        assert(
          html.includes('[AUTOSCROLL SHOW]'),
          'Réponse d’exécution de la commande autoscrollshow requise.',
        );
      },
    },
  ],
};
