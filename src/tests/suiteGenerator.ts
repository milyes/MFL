import { runForgePipeline } from '../mcldz/forge';
import { buildBinArchive, generateTemplateHtml } from '../mcldz/generator';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const generatorSuite: TestSuiteDefinition = {
  id: 'generator',
  fileName: 'tests/test_generator.py',
  title: 'Générateur HTML5, pipeline Forge & export .BIN',
  tests: [
    {
      id: 'gen-01',
      name: 'Produit un document HTML5 complet avec DOCTYPE',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Atlas Craft',
          headline: 'Artisanat Moderne',
          description: 'Poteries et créations d’Algérie.',
          category: 'E-Commerce',
          priceDzd: 4500,
        });
        assert(html.startsWith('<!DOCTYPE html>'), 'DOCTYPE HTML5 requis.');
        assert(html.includes('</html>'), 'Balise fermante requise.');
      },
    },
    {
      id: 'gen-02',
      name: 'Inclut la balise viewport responsive',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Fatora Cloud',
          headline: 'Facturation SaaS',
          description: 'Gestion conforme.',
          category: 'Tech & SaaS',
          priceDzd: 7900,
        });
        assert(html.includes('name="viewport"'), 'Meta viewport requis.');
      },
    },
    {
      id: 'gen-03',
      name: 'Échappe toute injection XSS dans le titre et la description',
      run: () => {
        const html = generateTemplateHtml({
          brandName: '<img src=x onerror=alert(9)>',
          headline: '<script>evil()</script>',
          description: 'Test',
          category: 'Services',
          priceDzd: 3000,
        });
        assert(!html.includes('<script>evil()</script>'), 'Script injecté interdit.');
        assert(!html.includes('<img src=x onerror=alert(9)>'), 'Balise brute interdite.');
      },
    },
    {
      id: 'gen-04',
      name: 'Intègre le widget CIB/Edahabia par défaut',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Mida Fit',
          headline: 'Repas équilibrés',
          description: 'Livraison midi.',
          category: 'Restauration',
          priceDzd: 2400,
        });
        assert(html.includes('id="cib-checkout"'), 'Section CIB attendue.');
      },
    },
    {
      id: 'gen-05',
      name: 'Omet le widget CIB lorsque includeCib = false',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Najah Academy',
          headline: 'Cours BAC',
          description: 'Révisions.',
          category: 'Éducation',
          priceDzd: 4500,
          includeCib: false,
        });
        assert(!html.includes('id="cib-checkout"'), 'Section CIB ne doit pas être incluse.');
      },
    },
    {
      id: 'gen-06',
      name: 'Intègre le logo SVG généré directement dans le header',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Qahwa Studio',
          headline: 'Café torréfié',
          description: 'Spécialité.',
          category: 'Restauration',
          priceDzd: 2900,
        });
        assert(html.includes('<svg xmlns="http://www.w3.org/2000/svg"'), 'SVG embarqué attendu.');
      },
    },
    {
      id: 'gen-07',
      name: 'Affiche le tarif formaté en DZD',
      run: () => {
        const html = generateTemplateHtml({
          brandName: 'Test DZD',
          headline: 'Offre',
          description: 'Desc',
          category: 'Services',
          priceDzd: 6500,
        });
        assert(html.includes('DZD'), 'Devise DZD attendue.');
      },
    },
    {
      id: 'gen-08',
      name: 'runForgePipeline exécute les 4 étapes et journalise',
      run: () => {
        const out = runForgePipeline({
          brandName: 'Casbah Host',
          prompt: 'Hébergement cloud haute disponibilité et noms de domaine .dz',
        });
        assertEqual(out.steps.length, 4);
        assertEqual(out.effectiveCategory, 'Tech & SaaS');
        assert(out.logs.length >= 4, 'Journaux attendus.');
      },
    },
    {
      id: 'gen-09',
      name: 'Respecte categoryOverride dans runForgePipeline',
      run: () => {
        const out = runForgePipeline({
          brandName: 'Studio Polyvalent',
          prompt: 'Accompagnement global',
          categoryOverride: 'Éducation',
        });
        assertEqual(out.effectiveCategory, 'Éducation');
      },
    },
    {
      id: 'gen-10',
      name: 'buildBinArchive préfixe le binaire avec la signature AI23N',
      run: () => {
        const bin = buildBinArchive('<html></html>');
        assertEqual(bin[0], 0x41); // A
        assertEqual(bin[1], 0x49); // I
        assertEqual(bin[2], 0x32); // 2
        assertEqual(bin[3], 0x33); // 3
        assertEqual(bin[4], 0x4e); // N
        assert(bin.length > 8, 'Payload HTML requis.');
      },
    },
  ],
};
