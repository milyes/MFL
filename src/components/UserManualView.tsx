import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  HelpCircle,
  Keyboard,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  exportProductExplanationMarkdown,
  exportUserManualMarkdown,
  FAQ_ITEMS,
  KEYBOARD_SHORTCUTS,
  PRODUCT_EXPLANATION,
  USER_MANUAL_STEPS,
} from '../mcldz/productGuideData';
import type { NavSection } from './LayoutShell';

interface UserManualViewProps {
  onNavigateToSection: (section: NavSection) => void;
  onOpenSubscriptionModal: () => void;
  onOpenSmsModal: () => void;
}

type GuideTab = 'explication' | 'manuel' | 'faq' | 'raccourcis';

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function UserManualView({
  onNavigateToSection,
  onOpenSubscriptionModal,
  onOpenSmsModal,
}: UserManualViewProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('explication');
  const [activeStepNumber, setActiveStepNumber] = useState<number>(1);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<string>('Tous');
  const [copied, setCopied] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const currentStep =
    USER_MANUAL_STEPS.find((s) => s.stepNumber === activeStepNumber) ?? USER_MANUAL_STEPS[0];

  const filteredFaqs =
    faqCategoryFilter === 'Tous'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((f) => f.category === faqCategoryFilter);

  const handleCopyCurrent = async () => {
    try {
      const textToCopy =
        activeTab === 'explication'
          ? exportProductExplanationMarkdown()
          : exportUserManualMarkdown();
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadActive = () => {
    if (activeTab === 'explication') {
      downloadMarkdown('EXPLICATION_PRODUIT_MCL_MILYES.md', exportProductExplanationMarkdown());
      setActionNotice('Présentation du produit téléchargée (Markdown).');
    } else {
      downloadMarkdown('MANUEL_UTILISATEUR_FORGE_STUDIO_DZ.md', exportUserManualMarkdown());
      setActionNotice('Manuel d\'utilisateur complet téléchargé (Markdown).');
    }
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleJumpToSection = (sectionName: string) => {
    const s = sectionName.toLowerCase();
    if (s.includes('forge')) onNavigateToSection('forge');
    else if (s.includes('studio')) onNavigateToSection('studio');
    else if (s.includes('ia') || s.includes('innovation')) onNavigateToSection('innovation');
    else if (s.includes('super')) onNavigateToSection('super-prompts');
    else if (s.includes('cib') || s.includes('paiement')) onNavigateToSection('cib');
    else if (s.includes('leads') || s.includes('journaux')) onNavigateToSection('logger');
    else if (s.includes('batch')) onNavigateToSection('batch');
    else if (s.includes('abonnement')) onOpenSubscriptionModal();
    else onNavigateToSection('forge');
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#E95420] font-semibold">
              <BookOpen className="h-4 w-4" />
              <span>CENTRE D'AIDE & DOCUMENTATION OFFICIELLE</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              Manuel d'Utilisateur & Présentation Produit
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {PRODUCT_EXPLANATION.tagline} · Version {PRODUCT_EXPLANATION.version}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCurrent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copié en presse-papier' : 'Copier texte Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadActive}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {activeTab === 'explication' ? 'Télécharger Présentation (.MD)' : 'Télécharger Manuel (.MD)'}
              </span>
            </button>
          </div>
        </div>

        {actionNotice && (
          <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <Check className="h-3.5 w-3.5" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Tab switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('explication')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'explication'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E95420]" />
            <span>01. Expliquer ce Produit</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manuel')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'manuel'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#E95420]" />
            <span>02. Manuel d'Utilisateur Pas-à-Pas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'faq'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#E95420]" />
            <span>03. Foire Aux Questions (FAQ)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('raccourcis')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'raccourcis'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5 text-[#E95420]" />
            <span>04. Raccourcis & Commandes</span>
          </button>
        </div>
      </section>

      {/* TAB 1: Expliquer ce Produit */}
      {activeTab === 'explication' && (
        <div className="space-y-6">
          {/* Executive Overview */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="max-w-4xl space-y-3">
              <span className="text-xs font-semibold text-[#E95420]">PROPOSITION DE VALEUR GLOBALE</span>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                Une forge logicielle de nouvelle génération taillée sur mesure pour le commerce et la tech en Algérie
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {PRODUCT_EXPLANATION.summary}
              </p>
            </div>

            {/* Target Audience Grid */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                À QUI S'ADRESSE CE PRODUIT ?
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {PRODUCT_EXPLANATION.targetAudience.map((audience) => (
                  <div
                    key={audience.title}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {audience.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {audience.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Core Pillars */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <span className="text-xs font-semibold text-[#E95420]">ARCHITECTURE & FONCTIONNALITÉS</span>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Les 7 Piliers Fondamentaux de MCL_MILYES
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {PRODUCT_EXPLANATION.corePillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-[#E95420] font-semibold">
                      {pillar.category.toUpperCase()}
                    </span>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {pillar.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {pillar.summary}
                    </p>
                    <ul className="pt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                      {pillar.details.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection(pillar.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E95420] hover:underline pt-2 cursor-pointer self-start"
                  >
                    <span>Explorer ce module</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Algeria Specific Optimizations */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#E95420]">OPTIMISATIONS NATIONALES</span>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Spécificités et Intégrations 100% Algérie
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PRODUCT_EXPLANATION.algeriaOptimizations.map((opt) => (
                <div
                  key={opt.title}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Manuel d'Utilisateur Pas-à-Pas */}
      {activeTab === 'manuel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Step Selector Column (Left) */}
          <section className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="px-2 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Sommaire des 8 Étapes
              </span>
              <span className="text-[11px] font-mono text-slate-400">Guide officiel</span>
            </div>

            <div className="space-y-1">
              {USER_MANUAL_STEPS.map((s) => {
                const isActive = s.stepNumber === activeStepNumber;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStepNumber(s.stepNumber)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#E95420]/10 border border-[#E95420]/30 text-slate-900 dark:text-slate-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 mt-0.5 ${
                        isActive ? 'text-[#E95420]' : 'text-slate-400'
                      }`}
                    >
                      0{s.stepNumber}.
                    </span>
                    <div className="min-w-0">
                      <div className={`font-semibold truncate ${isActive ? 'text-[#E95420]' : ''}`}>
                        {s.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        Section : {s.section}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Step Content (Right) */}
          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#E95420]">
                  <span>ÉTAPE 0{currentStep.stepNumber} SUR 08</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentStep.section.toUpperCase()}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {currentStep.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => handleJumpToSection(currentStep.section)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Accéder à {currentStep.section}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Objective */}
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
              <Lightbulb className="h-4 w-4 text-[#E95420] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold">Objectif : </span>
                {currentStep.objective}
              </div>
            </div>

            {/* Step-by-step instructions */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Instructions détaillées
              </h4>
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {currentStep.instructions.map((inst, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="font-mono text-[#E95420] font-bold tabular-nums shrink-0">
                      {i + 1}.
                    </span>
                    <span className="leading-relaxed">{inst}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips & best practices */}
            {currentStep.tips.length > 0 && (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Conseils d'experts & Bonnes pratiques</span>
                </div>
                <div className="space-y-1 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {currentStep.tips.map((t, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span>•</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Keyboard shortcuts if any */}
            {currentStep.shortcuts && currentStep.shortcuts.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">Raccourcis :</span>
                {currentStep.shortcuts.map((sc, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                  >
                    {sc}
                  </span>
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={activeStepNumber <= 1}
                onClick={() => setActiveStepNumber((n) => Math.max(1, n - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-medium cursor-pointer"
              >
                ← Étape précédente
              </button>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {activeStepNumber} / {USER_MANUAL_STEPS.length}
              </span>
              <button
                type="button"
                disabled={activeStepNumber >= USER_MANUAL_STEPS.length}
                onClick={() => setActiveStepNumber((n) => Math.min(USER_MANUAL_STEPS.length, n + 1))}
                className="px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
              >
                Étape suivante →
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: FAQ */}
      {activeTab === 'faq' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#E95420]">AIDE ET SUPPORT</span>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Foire Aux Questions & Réponses Directes
              </h3>
            </div>

            {/* Category filter */}
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {['Tous', 'Général', 'Paiements & DZ', 'Exports & Code', 'Abonnement & SMS'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFaqCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      faqCategoryFilter === cat
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {cat}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                    {faq.question}
                  </h4>
                  <span className="text-[11px] font-mono text-[#E95420] shrink-0">
                    {faq.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Raccourcis & Commandes */}
      {activeTab === 'raccourcis' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Keyboard Shortcuts */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#E95420]">PRODUCTIVITÉ</span>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Raccourcis Clavier Globaux
              </h3>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {KEYBOARD_SHORTCUTS.map((sc) => (
                <div key={sc.keyCombo} className="py-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#E95420]">{sc.keyCombo}</span>
                    <span className="text-[11px] text-slate-500">{sc.context}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{sc.action}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CLI Commands */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#E95420]">CONSOLE & CLI</span>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Commandes Console Intégrée (Forge CLI)
              </h3>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">help</code>
                <p className="text-slate-600 dark:text-slate-400">
                  Affiche la liste complète des commandes interactives disponibles.
                </p>
              </div>
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">status</code>
                <p className="text-slate-600 dark:text-slate-400">
                  Retourne la version du noyau MCLDZ, la catégorie active et l'état des modules.
                </p>
              </div>
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">ideas</code>
                <p className="text-slate-600 dark:text-slate-400">
                  Liste un aperçu des 20 idées de business algériens prédéfinies.
                </p>
              </div>
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  forge &lt;description&gt;
                </code>
                <p className="text-slate-600 dark:text-slate-400">
                  Actualise le prompt et déclenche immédiatement la compilation du pipeline.
                </p>
              </div>
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">bin</code>
                <p className="text-slate-600 dark:text-slate-400">
                  Compile et déclenche le téléchargement de l'archive binaire `ai23n-runtime.bin`.
                </p>
              </div>
              <div className="py-2.5 space-y-1">
                <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">clear</code>
                <p className="text-slate-600 dark:text-slate-400">Efface l'historique du terminal.</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
