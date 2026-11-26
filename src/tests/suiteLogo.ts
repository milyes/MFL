import { generateSvgLogo } from '../mcldz/logo';
import { assert, type TestSuiteDefinition } from './types';

export const logoSuite: TestSuiteDefinition = {
  id: 'logo',
  fileName: 'tests/test_logo.py',
  title: 'Générateur de logos vectoriels SVG',
  tests: [
    {
      id: 'lgo-01',
      name: 'Génère un SVG valide avec viewBox 0 0 120 120',
      run: () => {
        const svg = generateSvgLogo({ brandName: 'Atlas Craft' });
        assert(svg.startsWith('<svg '), 'Doit commencer par <svg.');
        assert(svg.includes('viewBox="0 0 120 120"'), 'viewBox 120x120 requis.');
      },
    },
    {
      id: 'lgo-02',
      name: 'Calcule les initiales à deux lettres pour les marques composées',
      run: () => {
        const svg = generateSvgLogo({ brandName: 'Nectar Saharien' });
        assert(svg.includes('>NS</text>'), 'Initiales NS attendues.');
      },
    },
    {
      id: 'lgo-03',
      name: 'Supporte les 4 formes géométriques distinctes',
      run: () => {
        const hex = generateSvgLogo({ brandName: 'A', shape: 'hex-forge' });
        const crescent = generateSvgLogo({ brandName: 'A', shape: 'crescent-spark' });
        const orbit = generateSvgLogo({ brandName: 'A', shape: 'orbit-grid' });
        const shield = generateSvgLogo({ brandName: 'A', shape: 'monogram-shield' });
        assert(hex.includes('<polygon'), 'Hexagone attendu.');
        assert(crescent.includes('A30 30'), 'Croissant attendu.');
        assert(orbit.includes('<ellipse'), 'Orbite attendue.');
        assert(shield.includes('M60 10 L102 26'), 'Bouclier attendu.');
      },
    },
    {
      id: 'lgo-04',
      name: 'Rejette les couleurs hexadécimales invalides (injection CSS)',
      run: () => {
        const svg = generateSvgLogo({
          brandName: 'Test',
          primaryColor: 'red" onload="alert(1)',
        });
        assert(!svg.includes('onload='), 'Injection attribut interdite.');
        assert(svg.includes('#E95420'), 'Couleur par défaut attendue en fallback.');
      },
    },
    {
      id: 'lgo-05',
      name: 'Échappe les balises dans le nom de marque et la devise',
      run: () => {
        const svg = generateSvgLogo({
          brandName: '<script>x</script>',
          tagline: '<b>tag</b>',
        });
        assert(!svg.includes('<script>'), 'Script interdit dans le SVG.');
        assert(!svg.includes('<b>'), 'HTML brut interdit dans <title>.');
      },
    },
  ],
};
