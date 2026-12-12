import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { detectCategory } from '../mcldz/analyzer';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import { BUSINESS_IDEAS, type BusinessIdea } from '../mcldz/ideas';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface IdeasAnalyzerViewProps {
  onUseIdea: (idea: BusinessIdea) => void;
}

export function IdeasAnalyzerView({ onUseIdea }: IdeasAnalyzerViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Toutes' | BusinessCategory>('Toutes');
  const [selectedWilaya, setSelectedWilaya] = useState<string>('Toutes');
  const [searchQuery, setSearchQuery] = useState('');
  const [analyzerInput, setAnalyzerInput] = useState(
    'Plateforme SaaS de facturation algérienne avec suivi des paiements CIB, API transporteurs et tableau de bord trésorerie.',
  );

  const analysis = useMemo(() => detectCategory(analyzerInput), [analyzerInput]);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BUSINESS_IDEAS.filter((idea) => {
      if (selectedCategory !== 'Toutes' && idea.category !== selectedCategory) {
        return false;
      }
      if (
        selectedWilaya !== 'Toutes' &&
        idea.wilaya.toLowerCase() !== selectedWilaya.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.brandSuggestion.toLowerCase().includes(q) ||
        idea.pitch.toLowerCase().includes(q) ||
        idea.wilaya.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, selectedWilaya, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Live Lexical Analyzer Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Analyseur sectoriel en direct
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Évaluez n’importe quelle idée commerciale pour identifier la catégorie dominante, les mots-clés détectés et le tarif de lancement conseillé en DZD.
            </p>
            <textarea
              rows={4}
              value={analyzerInput}
              onChange={(e) => setAnalyzerInput(e.target.value)}
              placeholder="Saisissez un pitch commercial en français..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Mots-clés extraits :{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {analysis.extractedTokens.slice(0, 8).join(', ') || 'aucun'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-baseline justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Catégorie détectée
                </div>
                <div className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {analysis.category}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tarif suggéré
                </div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#E95420]">
                  {analysis.recommendedPriceDzd.toLocaleString('fr-FR')} DZD
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {analysis.breakdown.map((row) => {
                const maxScore = Math.max(1, analysis.breakdown[0].score);
                const pct = row.score === 0 ? 0 : Math.round((row.score / maxScore) * 100);
                return (
                  <div key={row.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {row.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Score {row.score}
                        {row.matchedKeywords.length > 0
                          ? ` · ${row.matchedKeywords.slice(0, 3).join(', ')}`
                          : ''}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-[#E95420] transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 20 Ideas Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              02. Catalogue des 20 opportunités DZ
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {filteredIdeas.length} idées affichées sur {BUSINESS_IDEAS.length} · 5 secteurs
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Filtrer par wilaya"
              value={selectedWilaya}
              onChange={(e) => setSelectedWilaya(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420] cursor-pointer"
            >
              <option value="Toutes">Toutes les wilayas (58)</option>
              {WILAYAS_58.map((w) => (
                <option key={w.code} value={w.name}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrer par mot-clé, wilaya..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
          {(['Toutes', ...MCLDZ_CONFIG.categories] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredIdeas.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Aucune idée ne correspond à votre recherche.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Toutes');
                setSelectedWilaya('Toutes');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#E95420] hover:underline cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredIdeas.map((idea) => (
              <article
                key={idea.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {idea.category} · {idea.wilaya} ·{' '}
                    <span className="font-mono tabular-nums">
                      {idea.priceDzd.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {idea.brandSuggestion} — {idea.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {idea.pitch}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                    {idea.keywords.slice(0, 3).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUseIdea(idea)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E95420] hover:text-[#d24717] whitespace-nowrap cursor-pointer"
                  >
                    <span>Ouvrir dans la Forge</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
