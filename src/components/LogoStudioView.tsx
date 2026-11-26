import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { generateSvgLogo, type LogoShape } from '../mcldz/logo';

interface LogoStudioViewProps {
  defaultBrand: string;
  defaultShape: LogoShape;
  onApplyToForge: (brand: string, shape: LogoShape) => void;
}

const PALETTES = [
  { name: 'Ubuntu Ember', primary: '#E95420', secondary: '#0F172A' },
  { name: 'Émeraude DZ', primary: '#16A34A', secondary: '#0F172A' },
  { name: 'Cobalt Studio', primary: '#2563EB', secondary: '#090D16' },
  { name: 'Ambre Sahara', primary: '#D97706', secondary: '#1C1917' },
  { name: 'Violet Tech', primary: '#7C3AED', secondary: '#18181B' },
];

const SHAPES: Array<{ id: LogoShape; label: string }> = [
  { id: 'hex-forge', label: 'Hexagone Forge' },
  { id: 'crescent-spark', label: 'Croissant Éclat' },
  { id: 'orbit-grid', label: 'Grille Orbitale' },
  { id: 'monogram-shield', label: 'Bouclier Monogramme' },
];

export function LogoStudioView({
  defaultBrand,
  defaultShape,
  onApplyToForge,
}: LogoStudioViewProps) {
  const [brandName, setBrandName] = useState(defaultBrand);
  const [tagline, setTagline] = useState('Édition Algérie');
  const [shape, setShape] = useState<LogoShape>(defaultShape);
  const [primaryColor, setPrimaryColor] = useState('#E95420');
  const [secondaryColor, setSecondaryColor] = useState('#0F172A');
  const [copied, setCopied] = useState(false);

  const svgMarkup = useMemo(
    () =>
      generateSvgLogo({
        brandName,
        tagline,
        shape,
        primaryColor,
        secondaryColor,
      }),
    [brandName, tagline, shape, primaryColor, secondaryColor],
  );

  const svgDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(svgMarkup);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(brandName || 'logo-mcldz').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            01. Générateur vectoriel SVG
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Module logo.ts · Synthèse déterministe échappée contre les injections
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Nom de la marque
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Sous-titre / Devise (<code className="font-mono">&lt;title&gt;</code>)
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Géométrie de l’emblème
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SHAPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setShape(item.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    shape === item.id
                      ? 'border-[#E95420] bg-[#E95420]/10 text-[#E95420] dark:text-[#FF7A4D]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Palette prédéfinie
            </label>
            <div className="flex flex-wrap gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setPrimaryColor(p.primary);
                    setSecondaryColor(p.secondary);
                  }}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: p.primary }}
                  />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Accent hex
              </label>
              <input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Fond hex
              </label>
              <input
                type="text"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onApplyToForge(brandName, shape)}
            className="w-full py-2.5 px-4 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Appliquer ce logo à la Forge
          </button>
        </div>
      </section>

      <section className="lg:col-span-7 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center gap-3">
            <img
              src={svgDataUri}
              alt={`Aperçu sombre du logo ${brandName}`}
              className="w-28 h-28"
            />
            <span className="text-xs text-slate-400">Rendu sur fond sombre</span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center gap-3">
            <img
              src={svgDataUri}
              alt={`Aperçu clair du logo ${brandName}`}
              className="w-28 h-28"
            />
            <span className="text-xs text-slate-500">Rendu sur fond clair</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Source SVG ({svgMarkup.length} octets)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copié' : 'Copier SVG'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger .SVG</span>
              </button>
            </div>
          </div>
          <pre className="p-4 bg-slate-950 text-slate-200 font-mono text-xs overflow-auto max-h-72 whitespace-pre-wrap break-all">
            {svgMarkup}
          </pre>
        </div>
      </section>
    </div>
  );
}
