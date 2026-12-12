import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Package,
  Play,
  Plus,
  Search,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { detectCategory } from '../mcldz/analyzer';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import { buildAi23nExecHtml, buildPkgArchive, generateTemplateHtml } from '../mcldz/generator';
import {
  SUPER_PRODUCT_PROMPTS,
  buildCustomSuperCommand,
  buildMasterPromptWithContext,
  formatSuperListMarkdown,
  type PromptTier,
  type SuperPromptCommand,
} from '../mcldz/superPromptCatalog';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface SuperPromptsViewProps {
  brandName: string;
  category: BusinessCategory;
  priceDzd: number;
  wilaya: string;
  geminiConfigured: boolean;
  onApplyToForge: (payload: {
    brandName: string;
    prompt: string;
    category: BusinessCategory;
    priceDzd: number;
    wilaya: string;
  }) => void;
  onSendToInnovation: (payload: {
    brandName: string;
    prompt: string;
    category: BusinessCategory;
    priceDzd: number;
    wilaya: string;
  }) => void;
}

type TierFilter = 'Tous' | PromptTier;

const STORAGE_KEY = 'mcl_milyes_custom_super_prompts_v1';

function downloadTextOrBytes(content: string | Uint8Array, filename: string, mime: string) {
  const blob =
    typeof content === 'string'
      ? new Blob([content], { type: mime })
      : new Blob([new Uint8Array(content).buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function SuperPromptsView({
  brandName,
  category,
  priceDzd,
  wilaya,
  geminiConfigured,
  onApplyToForge,
  onSendToInnovation,
}: SuperPromptsViewProps) {
  const [customCommands, setCustomCommands] = useState<SuperPromptCommand[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as SuperPromptCommand[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const allCommands = useMemo(
    () => [...customCommands, ...SUPER_PRODUCT_PROMPTS],
    [customCommands],
  );

  const [selectedId, setSelectedId] = useState<string>(SUPER_PRODUCT_PROMPTS[0].id);
  const [checkedIds, setCheckedIds] = useState<string[]>([
    SUPER_PRODUCT_PROMPTS[0].id,
    SUPER_PRODUCT_PROMPTS[1].id,
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilter>('Tous');
  const [categoryFilter, setCategoryFilter] = useState<BusinessCategory | 'Toutes'>('Toutes');

  // Context overrides in inspector
  const [overrideBrand, setOverrideBrand] = useState(brandName || '');
  const [overrideWilaya, setOverrideWilaya] = useState(wilaya || 'Alger · 58 Wilayas');
  const [overridePrice, setOverridePrice] = useState<number>(priceDzd || 9500);
  const [extraDirective, setExtraDirective] = useState('');
  const [editedPromptBody, setEditedPromptBody] = useState('');

  // Synthesizer state
  const [synthMode, setSynthMode] = useState<'local' | 'gemini'>(
    geminiConfigured ? 'gemini' : 'local',
  );
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newTier, setNewTier] = useState<PromptTier>('Exécutif');
  const [newCategory, setNewCategory] = useState<BusinessCategory>(category);
  const [newWilaya, setNewWilaya] = useState(wilaya || 'Alger · 58 Wilayas');
  const [newPrice, setNewPrice] = useState<number>(priceDzd || 9500);
  const [newBrief, setNewBrief] = useState(
    'Suite SaaS multi-wilayas avec catalogue B2B, paiement CIB / Edahabia / SMS Crédit et journal leads temps réel.',
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'cmd' | 'prompt' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customCommands));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [customCommands]);

  useEffect(() => {
    if (!statusMsg) return;
    const timer = setTimeout(() => setStatusMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [statusMsg]);

  const activeCommand = useMemo(
    () => allCommands.find((c) => c.id === selectedId) ?? allCommands[0],
    [allCommands, selectedId],
  );

  const contextualized = useMemo(
    () =>
      buildMasterPromptWithContext(activeCommand, {
        brandName: overrideBrand || activeCommand.brandSuggestion,
        wilaya: overrideWilaya || activeCommand.defaultWilaya,
        priceDzd: overridePrice || activeCommand.priceDzd,
        extraInstruction: extraDirective,
      }),
    [activeCommand, overrideBrand, overrideWilaya, overridePrice, extraDirective],
  );

  useEffect(() => {
    setEditedPromptBody(contextualized.masterPrompt);
  }, [contextualized.masterPrompt]);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCommands.filter((item) => {
      if (tierFilter !== 'Tous' && item.tier !== tierFilter) return false;
      if (categoryFilter !== 'Toutes' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.brandSuggestion.toLowerCase().includes(q) ||
        item.masterPrompt.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allCommands, tierFilter, categoryFilter, searchQuery]);

  const handleSelectCommand = (cmd: SuperPromptCommand) => {
    setSelectedId(cmd.id);
    setOverrideBrand(cmd.brandSuggestion);
    setOverrideWilaya(cmd.defaultWilaya);
    setOverridePrice(cmd.priceDzd);
    setExtraDirective('');
  };

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSynthesize = async () => {
    setErrorMsg(null);
    const trimmedBrief = newBrief.trim();
    if (!trimmedBrief) {
      setErrorMsg('Saisissez un brief produit ou commande à générer.');
      return;
    }

    if (synthMode === 'local') {
      const detected = detectCategory(trimmedBrief);
      const effectiveCat = newCategory || detected.category;
      const created = buildCustomSuperCommand({
        title: newTitle.trim() || `${effectiveCat} Haut Niveau · ${newBrand.trim() || 'MCL_MILYES'}`,
        masterPrompt: trimmedBrief,
        brandSuggestion: newBrand.trim() || brandName || 'MCL_MILYES Pro',
        category: effectiveCat,
        tier: newTier,
        wilaya: newWilaya || 'Alger · 58 Wilayas',
        priceDzd: newPrice || detected.recommendedPriceDzd,
        existingCount: customCommands.length,
      });
      setCustomCommands((prev) => [created, ...prev]);
      handleSelectCommand(created);
      setCheckedIds((prev) => [created.id, ...prev]);
      setNewTitle('');
      setStatusMsg(`Commande « ${created.code} — ${created.title} » ajoutée à la Super Liste.`);
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/super-prompts/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief: trimmedBrief,
          brandName: newBrand.trim() || brandName,
          category: newCategory,
          wilaya: newWilaya,
          priceDzd: newPrice,
        }),
      });
      const data = (await res.json()) as { command?: SuperPromptCommand; error?: string };
      if (!res.ok || !data.command) {
        throw new Error(data.error || 'Échec de synthèse Gemini.');
      }
      const nextIndex = customCommands.length + 1;
      const stamped: SuperPromptCommand = {
        ...data.command,
        code: `CMD-IA${String(nextIndex).padStart(2, '0')}`,
      };
      setCustomCommands((prev) => [stamped, ...prev]);
      handleSelectCommand(stamped);
      setCheckedIds((prev) => [stamped.id, ...prev]);
      setNewTitle('');
      setStatusMsg(`Super Prompt Gemini « ${stamped.title} » synthétisé et indexé.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la synthèse Gemini.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBriefKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setErrorMsg(null);
      e.currentTarget.blur();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isGenerating) {
        void handleSynthesize();
      }
    }
  };

  const handleCopy = async (kind: 'cmd' | 'prompt', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const exportTargetItems = useMemo(() => {
    const selected = allCommands.filter((c) => checkedIds.includes(c.id));
    return selected.length > 0 ? selected : filteredCommands;
  }, [allCommands, checkedIds, filteredCommands]);

  const handleExportMarkdown = () => {
    const md = formatSuperListMarkdown(exportTargetItems);
    downloadTextOrBytes(md, 'mcl-milyes-super-prompts.md', 'text/markdown;charset=utf-8');
    setStatusMsg(`${exportTargetItems.length} commande(s) exportée(s) en Markdown (.md).`);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        product: MCLDZ_CONFIG.product,
        version: MCLDZ_CONFIG.runtimeTag,
        exportedAt: new Date().toISOString(),
        total: exportTargetItems.length,
        commands: exportTargetItems,
      },
      null,
      2,
    );
    downloadTextOrBytes(payload, 'mcl-milyes-super-prompts.json', 'application/json;charset=utf-8');
    setStatusMsg(`${exportTargetItems.length} commande(s) exportée(s) en JSON.`);
  };

  const handleExportMultiPkg = () => {
    const combinedPrompt = exportTargetItems
      .map((item) => `[${item.code}] ${item.title}: ${item.masterPrompt}`)
      .join(' | ');
    const leadItem = activeCommand;
    const effectiveBrand = contextualized.brandName;
    const effectivePrice = contextualized.priceDzd;
    const effectiveWilaya = contextualized.wilaya;

    const forgeHtml = generateTemplateHtml({
      brandName: effectiveBrand,
      headline: `${effectiveBrand} — Suite Multi-Commandes MCL_MILYES`,
      description: editedPromptBody || contextualized.masterPrompt,
      category: leadItem.category,
      priceDzd: effectivePrice,
      wilaya: effectiveWilaya,
      includeCib: true,
      logoShape: 'hex-forge',
      features: leadItem.deliverables,
    });

    const execHtml = buildAi23nExecHtml({
      appName: 'MCL_MILYES · Super Prompts Produit',
      version: MCLDZ_CONFIG.runtimeTag,
      activeBrand: effectiveBrand,
      activeCategory: leadItem.category,
      activePriceDzd: effectivePrice,
      promptText: combinedPrompt,
      innovationModules: exportTargetItems.slice(0, 6).map((c) => ({
        id: c.id,
        title: `${c.code} · ${c.title}`,
        isOpen: true,
      })),
    });

    const pkg = buildPkgArchive({
      brandName: effectiveBrand,
      category: leadItem.category,
      wilaya: effectiveWilaya,
      priceDzd: effectivePrice,
      prompt: combinedPrompt,
      execHtml,
      forgeHtml,
      version: MCLDZ_CONFIG.runtimeTag,
    });

    const slug = effectiveBrand.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'super-prompt';
    downloadTextOrBytes(pkg.bytes, `mcl-super-pack-${slug}.pkg`, 'application/octet-stream');
    setStatusMsg(
      `Pack .PKG compilé (${exportTargetItems.length} commandes · ${pkg.bytes.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  return (
    <div className="space-y-6">
      {/* 01. High-Level Product & Command Synthesizer */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 text-balance">
              01. Super Liste Commandes & Prompts Produits Haut Niveau · MCL_MILYES
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {allCommands.length} commandes disponibles · {checkedIds.length} sélectionnée(s) ·{' '}
              <span className="font-mono">Ctrl+Entrée</span> synthétiser
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => {
                setSynthMode('local');
                setErrorMsg(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                synthMode === 'local'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Générateur Local MCL
            </button>
            <button
              type="button"
              onClick={() => setSynthMode('gemini')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                synthMode === 'gemini'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E95420]" />
              <span>IA Gemini Haut Niveau</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Titre commande produit
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex: Plateforme B2B Grossistes 58W"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Marque cible
            </label>
            <input
              type="text"
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              placeholder={brandName || 'MCL_MILYES Pro'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Niveau stratégique
            </label>
            <select
              value={newTier}
              onChange={(e) => setNewTier(e.target.value as PromptTier)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="Exécutif">Exécutif</option>
              <option value="Architecture">Architecture</option>
              <option value="Commerce DZ">Commerce DZ</option>
              <option value="Croissance">Croissance</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Secteur & Tarif DZD
            </label>
            <div className="flex gap-1.5">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as BusinessCategory)}
                className="flex-1 min-w-0 px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {MCLDZ_CONFIG.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={500}
                step={500}
                value={newPrice}
                onChange={(e) => setNewPrice(Math.max(500, Number(e.target.value) || 0))}
                aria-label="Tarif DZD"
                className="w-24 px-2.5 py-2 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Wilaya / Couverture
            </label>
            <select
              value={newWilaya}
              onChange={(e) => setNewWilaya(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="Alger · 58 Wilayas">Alger · 58 Wilayas</option>
              {WILAYAS_58.map((w) => (
                <option key={w.code} value={w.name}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-9">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Brief produit haut niveau à transformer en commande & prompt MCL_MILYES
            </label>
            <textarea
              rows={2}
              value={newBrief}
              onChange={(e) => setNewBrief(e.target.value)}
              onKeyDown={handleBriefKeyDown}
              placeholder="Décrivez l'objectif business, les paiements (CIB/Edahabia/SMS), les wilayas et livrables attendus..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
          </div>
          <div className="lg:col-span-3">
            <button
              type="button"
              onClick={handleSynthesize}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {synthMode === 'gemini' ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>
                {isGenerating
                  ? 'Synthèse Gemini...'
                  : synthMode === 'gemini'
                    ? 'Synthétiser via Gemini'
                    : 'Ajouter à la Super Liste'}
              </span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="px-4 py-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Main Split: Super List (Left) + Command & Prompt Inspector (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 02. Super List */}
        <section className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              02. Super Liste Commandes ({filteredCommands.length}/{allCommands.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setCheckedIds(filteredCommands.map((c) => c.id))}
                className="text-[#E95420] hover:underline font-medium whitespace-nowrap cursor-pointer"
              >
                Tout cocher
              </button>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap cursor-pointer"
              >
                Vider sélection
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-7 relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher code, produit, CIB, 58 wilayas..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-5">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as BusinessCategory | 'Toutes')
                }
                aria-label="Filtrer par secteur"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Toutes">Tous les secteurs</option>
                {MCLDZ_CONFIG.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['Tous', 'Exécutif', 'Architecture', 'Commerce DZ', 'Croissance'] as TierFilter[]).map(
              (tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tier}
                </button>
              ),
            )}
          </div>

          {/* Commands List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto pr-1">
            {filteredCommands.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucune commande ne correspond à ces critères.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTierFilter('Tous');
                    setCategoryFilter('Toutes');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              filteredCommands.map((item) => {
                const isSelected = activeCommand.id === item.id;
                const isChecked = checkedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`py-3 px-2.5 rounded-lg flex items-start gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#E95420]/10 dark:bg-[#E95420]/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleChecked(item.id)}
                      aria-label={`Inclure ${item.code} dans l'export pack`}
                      className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-[#E95420] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => handleSelectCommand(item)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="font-mono font-semibold text-[#E95420]">
                          {item.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.tier}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {item.priceDzd.toLocaleString('fr-FR')} DZD
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {item.masterPrompt}
                      </div>
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomCommands((prev) => prev.filter((c) => c.id !== item.id));
                          setCheckedIds((prev) => prev.filter((id) => id !== item.id));
                        }}
                        aria-label={`Supprimer ${item.title}`}
                        className="p-1 text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Batch Export Bar */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Lot actif : {exportTargetItems.length} commande(s)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Exporter .MD</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Exporter .JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportMultiPkg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Package className="h-3.5 w-3.5" />
                <span>Pack .PKG</span>
              </button>
            </div>
          </div>
        </section>

        {/* 03. Command & Prompt Inspector */}
        <section className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-[#E95420] tabular-nums">
                {activeCommand.code} · {activeCommand.tier} · {activeCommand.category}
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5 text-balance">
                03. {activeCommand.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('cmd', contextualized.commandLine)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === 'cmd' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'cmd' ? 'Commande copiée' : 'Copier Commande'}</span>
            </button>
          </div>

          {/* CLI Command Line */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 px-3.5 py-2.5 flex items-center gap-2.5 overflow-x-auto">
            <Terminal className="h-4 w-4 text-[#FF9C78] shrink-0" />
            <code className="text-xs font-mono text-emerald-300 whitespace-nowrap">
              {contextualized.commandLine}
            </code>
          </div>

          {/* Parameter Overrides */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Marque appliquée
              </label>
              <input
                type="text"
                value={overrideBrand}
                onChange={(e) => setOverrideBrand(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Wilaya / Zone
              </label>
              <select
                value={overrideWilaya}
                onChange={(e) => setOverrideWilaya(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Alger · 58 Wilayas">Alger · 58 Wilayas</option>
                {WILAYAS_58.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.code} — {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tarif DZD
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={overridePrice}
                onChange={(e) => setOverridePrice(Math.max(500, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Directive complémentaire (optionnelle)
            </label>
            <input
              type="text"
              value={extraDirective}
              onChange={(e) => setExtraDirective(e.target.value)}
              placeholder="Ex: Prioriser paiement Edahabia + livraison Stop-Desk 24h..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Master Prompt Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Prompt Produit Haut Niveau (prêt pour exécution Forge / IA)
              </label>
              <button
                type="button"
                onClick={() => handleCopy('prompt', editedPromptBody)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#E95420] hover:underline cursor-pointer"
              >
                {copiedKey === 'prompt' ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedKey === 'prompt' ? 'Copié' : 'Copier le prompt'}</span>
              </button>
            </div>
            <textarea
              rows={6}
              value={editedPromptBody}
              onChange={(e) => setEditedPromptBody(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
          </div>

          {/* Deliverables */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Livrables architecturaux inclus
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {activeCommand.deliverables.map((del, idx) => (
                <li key={del} className="flex items-start gap-2">
                  <span className="font-mono text-[#E95420] tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{del}</span>
                </li>
              ))}
            </ul>
            <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Mots-clés : {activeCommand.keywords.join(' · ')}
            </div>
          </div>

          {/* Execution Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onApplyToForge({
                  brandName: contextualized.brandName,
                  prompt: editedPromptBody || contextualized.masterPrompt,
                  category: activeCommand.category,
                  priceDzd: contextualized.priceDzd,
                  wilaya: contextualized.wilaya,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Lancer dans la Forge</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onSendToInnovation({
                  brandName: contextualized.brandName,
                  prompt: editedPromptBody || contextualized.masterPrompt,
                  category: activeCommand.category,
                  priceDzd: contextualized.priceDzd,
                  wilaya: contextualized.wilaya,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E95420]" />
              <span>Ouvrir Modules IA</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
