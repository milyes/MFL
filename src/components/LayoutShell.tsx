import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  CreditCard,
  Database,
  Download,
  FileCode2,
  FlaskConical,
  Hammer,
  Laptop,
  Layers,
  Lightbulb,
  Menu,
  MessageSquare,
  Moon,
  PenTool,
  Sparkles,
  Sun,
  Terminal,
  Ticket,
  X,
} from 'lucide-react';

export type NavSection =
  | 'forge'
  | 'studio'
  | 'innovation'
  | 'super-prompts'
  | 'batch'
  | 'ideas'
  | 'cib'
  | 'logo'
  | 'logger'
  | 'tests'
  | 'manual'
  | 'docs';

interface LayoutShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onExportBin: () => void;
  onOpenExportEditor: () => void;
  onOpenSubscriptionRedeem: () => void;
  onOpenSmsCredits: () => void;
  subscriptionDays: number;
  smsBalance: number;
  testSummaryLabel: string;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'forge', label: 'Forge Principale', icon: Hammer },
  { id: 'studio', label: 'Studio Éditor Webapp', icon: Laptop },
  { id: 'innovation', label: 'Modules IA Innovation', icon: Sparkles },
  { id: 'super-prompts', label: 'Super Liste Prompts IA', icon: Terminal },
  { id: 'batch', label: 'Déploiement Batch', icon: Layers },
  { id: 'ideas', label: 'Idées & Analyseur', icon: Lightbulb },
  { id: 'cib', label: 'Paiements CIB · SMS · Recharge', icon: CreditCard },
  { id: 'logo', label: 'Studio Logo SVG', icon: PenTool },
  { id: 'logger', label: 'Leads & Journaux', icon: Database },
  { id: 'tests', label: 'Suite de Tests', icon: FlaskConical },
  { id: 'manual', label: 'Manuel & Guide Produit', icon: BookOpen },
  { id: 'docs', label: 'Architecture & Docs', icon: FileCode2 },
];

const SECTION_LABELS: Record<NavSection, string> = {
  forge: 'Forge Principale',
  studio: 'Studio Éditor Webapp (HTML5 / CSS / JS)',
  innovation: 'Modules IA Innovation · AI23N BUILD HTML',
  'super-prompts': 'Super Liste Commandes & Prompts Produits MCL_MILYES',
  batch: 'Déploiement Batch (mcl_batch_deploy)',
  ideas: 'Idées & Analyseur Sectoriel',
  cib: 'Passerelle CIB · SMS Crédit · Recharge Abonnement',
  logo: 'Studio Logo Vectoriel SVG',
  logger: 'Leads & Journaux JSON',
  tests: 'Suite de Tests Automatisés',
  manual: 'Manuel d’Utilisateur & Explication du Produit',
  docs: 'Architecture & Documentation',
};

export function LayoutShell({
  activeSection,
  onNavigate,
  isDark,
  onToggleTheme,
  onExportBin,
  onOpenExportEditor,
  onOpenSubscriptionRedeem,
  onOpenSmsCredits,
  subscriptionDays,
  smsBalance,
  testSummaryLabel,
  children,
}: LayoutShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div>
        <div className="flex h-14 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            MCL_MILYES
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E95420]/10 text-[#E95420] dark:bg-[#E95420]/15 dark:text-[#FF7A4D]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'tests' && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {testSummaryLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
        <button
          type="button"
          onClick={onOpenSubscriptionRedeem}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Ticket className="h-3.5 w-3.5 text-[#E95420] shrink-0" />
            <span className="truncate">Abonnement Forge</span>
          </span>
          <span className="font-mono tabular-nums text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            {subscriptionDays}j
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenSmsCredits}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <MessageSquare className="h-3.5 w-3.5 text-[#E95420] shrink-0" />
            <span className="truncate">Crédits SMS Leads</span>
          </span>
          <span className="font-mono tabular-nums text-[11px] font-semibold text-[#E95420]">
            {smsBalance} SMS
          </span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}</span>
          </span>
        </button>
        <div className="px-3 py-1 text-xs text-slate-500 dark:text-slate-400">
          Noyau mcldz · Édition Algérie
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between gap-8 px-4 sm:px-6 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                MCL_MILYES
              </span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                {SECTION_LABELS[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenExportEditor}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="h-3.5 w-3.5 text-[#E95420]" />
              <span>Export Manager Editor</span>
            </button>
            <button
              type="button"
              onClick={onExportBin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Manager BIN</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
