import React, { useEffect, useMemo, useState } from 'react';
import { AiInnovationView } from './components/AiInnovationView';
import { BatchDeployView } from './components/BatchDeployView';
import { CibCheckoutView } from './components/CibCheckoutView';
import { DocsView } from './components/DocsView';
import { ExportManagerModal, type ExportManagerTab } from './components/ExportManagerModal';
import { ForgeView } from './components/ForgeView';
import { IdeasAnalyzerView } from './components/IdeasAnalyzerView';
import { LayoutShell, type NavSection } from './components/LayoutShell';
import { LeadsLoggerView } from './components/LeadsLoggerView';
import { LogoStudioView } from './components/LogoStudioView';
import { SmsCreditsModal } from './components/SmsCreditsModal';
import { StudioEditorView } from './components/StudioEditorView';
import { SubscriptionRedeemModal } from './components/SubscriptionRedeemModal';
import { SuperPromptsView } from './components/SuperPromptsView';
import { TestsRunnerView } from './components/TestsRunnerView';
import { UserManualView } from './components/UserManualView';
import type { BusinessCategory, PersistedBuildMeta } from './mcldz/config';
import { runForgePipeline, type ForgeOutput } from './mcldz/forge';
import { buildBinArchive } from './mcldz/generator';
import { BUSINESS_IDEAS, type BusinessIdea } from './mcldz/ideas';
import type { LeadRecord, LogEntry, PaymentMethod } from './mcldz/logger';
import type { LogoShape } from './mcldz/logo';
import {
  computeRemainingDays,
  createInitialSmsWalletState,
  createInitialSubscriptionState,
  type ForgeSubscriptionState,
  type SmsWalletState,
} from './mcldz/subscriptionSms';
import { runAllSuites } from './tests/runner';
import type { TestSuiteResult } from './tests/types';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('forge');
  const [isDark, setIsDark] = useState(true);
  const [exportManagerOpen, setExportManagerOpen] = useState(false);
  const [exportInitialTab, setExportInitialTab] = useState<ExportManagerTab>('exec');
  const [htmlOverride, setHtmlOverride] = useState<string | null>(null);
  const [studioSeed, setStudioSeed] = useState<{ nonce: number; html: string } | null>(null);

  // Forge shared state
  const [brandName, setBrandName] = useState(BUSINESS_IDEAS[8].brandSuggestion);
  const [prompt, setPrompt] = useState(BUSINESS_IDEAS[8].pitch);
  const [categoryOverride, setCategoryOverride] = useState<BusinessCategory | undefined>(
    undefined,
  );
  const [priceDzd, setPriceDzd] = useState(BUSINESS_IDEAS[8].priceDzd);
  const [wilaya, setWilaya] = useState(BUSINESS_IDEAS[8].wilaya);
  const [includeCib, setIncludeCib] = useState(true);
  const [logoShape, setLogoShape] = useState<LogoShape>('hex-forge');

  // Leads, Logs, Builds & Tests state
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [persistedBuilds, setPersistedBuilds] = useState<PersistedBuildMeta[]>([]);
  const [subscription, setSubscription] = useState<ForgeSubscriptionState>(() =>
    createInitialSubscriptionState(),
  );
  const [smsWallet, setSmsWallet] = useState<SmsWalletState>(() =>
    createInitialSmsWalletState(),
  );
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [smsModalLeadId, setSmsModalLeadId] = useState<string | null>(null);
  const [smsModalTab, setSmsModalTab] = useState<'send' | 'buy' | 'history'>('send');
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [testResults, setTestResults] = useState<TestSuiteResult[]>(() => runAllSuites());

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [healthRes, leadsRes, logsRes, buildsRes, subRes, smsRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/leads'),
          fetch('/api/logs'),
          fetch('/api/builds'),
          fetch('/api/subscription'),
          fetch('/api/sms-wallet'),
        ]);
        if (!active) return;
        if (healthRes.ok) {
          const data = (await healthRes.json()) as { geminiConfigured?: boolean };
          setGeminiConfigured(Boolean(data.geminiConfigured));
        }
        if (leadsRes.ok) {
          const data = (await leadsRes.json()) as { leads?: LeadRecord[] };
          setLeads(data.leads ?? []);
        }
        if (logsRes.ok) {
          const data = (await logsRes.json()) as { logs?: LogEntry[] };
          setLogs(data.logs ?? []);
        }
        if (buildsRes.ok) {
          const data = (await buildsRes.json()) as { builds?: PersistedBuildMeta[] };
          setPersistedBuilds(data.builds ?? []);
        }
        if (subRes.ok) {
          const data = (await subRes.json()) as { subscription?: ForgeSubscriptionState };
          if (data.subscription) setSubscription(data.subscription);
        }
        if (smsRes.ok) {
          const data = (await smsRes.json()) as { smsWallet?: SmsWalletState };
          if (data.smsWallet) setSmsWallet(data.smsWallet);
        }
      } catch {
        // Ignore initial fetch errors; UI remains operational
      } finally {
        if (active) setIsLoadingData(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const currentForgeSnapshot = useMemo(
    () =>
      runForgePipeline({
        brandName,
        prompt,
        categoryOverride,
        priceDzd,
        wilaya,
        includeCib,
        logoShape,
      }),
    [brandName, prompt, categoryOverride, priceDzd, wilaya, includeCib, logoShape],
  );

  const testSummaryLabel = useMemo(() => {
    const total = testResults.reduce((s, r) => s + r.total, 0);
    const passed = testResults.reduce((s, r) => s + r.passed, 0);
    return `${passed}/${total}`;
  }, [testResults]);

  const activeForgeHtml = htmlOverride ?? currentForgeSnapshot.html;

  const handleExportBin = (customHtml?: string) => {
    const htmlPayload = customHtml ?? activeForgeHtml;
    const bin = buildBinArchive(htmlPayload);
    const safeBytes = new Uint8Array(bin);
    const blob = new Blob([safeBytes.buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai23n-${(brandName || 'mcldz').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.bin`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleForgeComplete = async (output: ForgeOutput) => {
    setLogs((prev) => [...output.logs, ...prev].slice(0, 100));
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'forge',
          level: 'OK',
          message: `Build ${brandName} (${output.effectiveCategory}) généré`,
        }),
      });
    } catch {
      // Non-blocking telemetry log
    }
  };

  const handleUseIdea = (idea: BusinessIdea) => {
    setHtmlOverride(null);
    setBrandName(idea.brandSuggestion);
    setPrompt(idea.pitch);
    setCategoryOverride(idea.category);
    setPriceDzd(idea.priceDzd);
    setWilaya(idea.wilaya);
    setActiveSection('forge');
  };

  const handleAddLead = async (payload: {
    fullName: string;
    phone: string;
    wilaya: string;
    category: BusinessCategory;
    projectTitle: string;
    amountDzd: number;
    paymentMethod: PaymentMethod;
  }) => {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      lead?: LeadRecord;
      smsWallet?: SmsWalletState;
      error?: string;
    };
    if (!res.ok || !data.lead) {
      throw new Error(data.error || 'Erreur serveur.');
    }
    setLeads((prev) => [data.lead!, ...prev]);
    if (data.smsWallet) {
      setSmsWallet(data.smsWallet);
    }
  };

  const handleDeleteLead = async (id: string) => {
    const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handlePublishBuild = async (html: string): Promise<PersistedBuildMeta | null> => {
    const res = await fetch('/api/builds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandName,
        category: currentForgeSnapshot.effectiveCategory,
        wilaya,
        priceDzd,
        html,
      }),
    });
    const data = (await res.json()) as { build?: PersistedBuildMeta; error?: string };
    if (!res.ok || !data.build) {
      throw new Error(data.error || 'Échec de publication sur le serveur.');
    }
    setPersistedBuilds((prev) => [
      data.build!,
      ...prev.filter((b) => b.slug !== data.build!.slug),
    ]);
    return data.build;
  };

  const handleDeleteBuild = async (slug: string) => {
    const res = await fetch(`/api/builds/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setPersistedBuilds((prev) => prev.filter((b) => b.slug !== slug));
    }
  };

  const subscriptionDays = useMemo(
    () => computeRemainingDays(subscription.expiresAt),
    [subscription.expiresAt],
  );

  const openSmsModal = (tab: 'send' | 'buy' | 'history' = 'send', leadId: string | null = null) => {
    setSmsModalTab(tab);
    setSmsModalLeadId(leadId);
    setSmsModalOpen(true);
  };

  return (
    <LayoutShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      isDark={isDark}
      onToggleTheme={() => setIsDark((d) => !d)}
      onExportBin={() => {
        setExportInitialTab('binary');
        setExportManagerOpen(true);
      }}
      onOpenExportEditor={() => {
        setExportInitialTab('editor');
        setExportManagerOpen(true);
      }}
      onOpenSubscriptionRedeem={() => setSubscriptionModalOpen(true)}
      onOpenSmsCredits={() => openSmsModal('send', null)}
      subscriptionDays={subscriptionDays}
      smsBalance={smsWallet.balance}
      testSummaryLabel={testSummaryLabel}
    >
      {activeSection === 'forge' && (
        <ForgeView
          brandName={brandName}
          prompt={prompt}
          categoryOverride={categoryOverride}
          priceDzd={priceDzd}
          wilaya={wilaya}
          includeCib={includeCib}
          logoShape={logoShape}
          onChangeField={(patch) => {
            if (patch.brandName !== undefined) setBrandName(patch.brandName);
            if (patch.prompt !== undefined) setPrompt(patch.prompt);
            if ('categoryOverride' in patch) setCategoryOverride(patch.categoryOverride);
            if (patch.priceDzd !== undefined) setPriceDzd(patch.priceDzd);
            if (patch.wilaya !== undefined) setWilaya(patch.wilaya);
            if (patch.includeCib !== undefined) setIncludeCib(patch.includeCib);
            if (patch.logoShape !== undefined) setLogoShape(patch.logoShape);
          }}
          onForgeComplete={handleForgeComplete}
          onExportBin={(html) => handleExportBin(html)}
          onLaunchAi23nExec={() => {
            setExportInitialTab('exec');
            setExportManagerOpen(true);
          }}
          onLaunchPromptPkg={() => {
            setExportInitialTab('pkg');
            setExportManagerOpen(true);
          }}
          onOpenExportEditor={() => {
            setExportInitialTab('editor');
            setExportManagerOpen(true);
          }}
          htmlOverride={htmlOverride}
          onHtmlOverrideChange={setHtmlOverride}
          geminiConfigured={geminiConfigured}
          persistedBuilds={persistedBuilds}
          onPublishBuild={handlePublishBuild}
          onDeleteBuild={handleDeleteBuild}
        />
      )}

      {activeSection === 'studio' && (
        <StudioEditorView
          brandName={brandName}
          category={currentForgeSnapshot.effectiveCategory}
          priceDzd={priceDzd}
          wilaya={wilaya}
          promptText={prompt}
          forgeHtml={activeForgeHtml}
          externalSeed={studioSeed}
          onApplyToForge={(html) => setHtmlOverride(html)}
          onExportBin={(html) => handleExportBin(html)}
          onPublishBuild={handlePublishBuild}
        />
      )}

      {activeSection === 'innovation' && (
        <AiInnovationView
          brandName={brandName}
          category={currentForgeSnapshot.effectiveCategory}
          priceDzd={priceDzd}
          wilaya={wilaya}
          promptText={prompt}
          forgeHtml={activeForgeHtml}
          geminiConfigured={geminiConfigured}
          onApplyToForge={(html) => setHtmlOverride(html)}
          onSendToStudio={(html) => {
            setStudioSeed({ nonce: Date.now(), html });
            setActiveSection('studio');
          }}
          onExportBin={(html) => handleExportBin(html)}
          onPublishBuild={handlePublishBuild}
        />
      )}

      {activeSection === 'super-prompts' && (
        <SuperPromptsView
          brandName={brandName}
          category={currentForgeSnapshot.effectiveCategory}
          priceDzd={priceDzd}
          wilaya={wilaya}
          geminiConfigured={geminiConfigured}
          onApplyToForge={(payload) => {
            setHtmlOverride(null);
            setBrandName(payload.brandName);
            setPrompt(payload.prompt);
            setCategoryOverride(payload.category);
            setPriceDzd(payload.priceDzd);
            setWilaya(payload.wilaya);
            setActiveSection('forge');
          }}
          onSendToInnovation={(payload) => {
            setHtmlOverride(null);
            setBrandName(payload.brandName);
            setPrompt(payload.prompt);
            setCategoryOverride(payload.category);
            setPriceDzd(payload.priceDzd);
            setWilaya(payload.wilaya);
            setActiveSection('innovation');
          }}
        />
      )}

      {activeSection === 'batch' && (
        <BatchDeployView
          defaultIncludeCib={includeCib}
          defaultLogoShape={logoShape}
          onOpenInForge={handleUseIdea}
          onExportBin={(html) => handleExportBin(html)}
          onServerBatchSuccess={(builds) => {
            setPersistedBuilds((prev) => {
              const map = new Map(prev.map((b) => [b.slug, b]));
              for (const b of builds) map.set(b.slug, b);
              return Array.from(map.values()).sort((a, b) =>
                b.updatedAt.localeCompare(a.updatedAt),
              );
            });
          }}
        />
      )}

      {activeSection === 'ideas' && <IdeasAnalyzerView onUseIdea={handleUseIdea} />}

      {activeSection === 'cib' && (
        <CibCheckoutView
          defaultProjectTitle={brandName}
          defaultCategory={currentForgeSnapshot.effectiveCategory}
          defaultAmountDzd={priceDzd}
          subscriptionPlanName={subscription.planName}
          subscriptionDays={subscriptionDays}
          smsBalance={smsWallet.balance}
          onOpenSubscriptionRedeem={() => setSubscriptionModalOpen(true)}
          onOpenSmsCredits={() => openSmsModal('buy', null)}
          onPaymentSuccess={(lead) => {
            setLeads((prev) => [lead, ...prev]);
          }}
        />
      )}

      {activeSection === 'logo' && (
        <LogoStudioView
          defaultBrand={brandName}
          defaultShape={logoShape}
          onApplyToForge={(newBrand, newShape) => {
            setBrandName(newBrand);
            setLogoShape(newShape);
            setActiveSection('forge');
          }}
        />
      )}

      {activeSection === 'logger' && (
        <LeadsLoggerView
          leads={leads}
          logs={logs}
          isLoading={isLoadingData}
          smsBalance={smsWallet.balance}
          onOpenSmsCredits={() => openSmsModal('send', null)}
          onQuickNotifyLead={(lead) => openSmsModal('send', lead.id)}
          onAddLead={handleAddLead}
          onDeleteLead={handleDeleteLead}
        />
      )}

      {activeSection === 'tests' && (
        <TestsRunnerView
          results={testResults}
          onResultsUpdate={setTestResults}
        />
      )}

      {activeSection === 'manual' && (
        <UserManualView
          onNavigateToSection={setActiveSection}
          onOpenSubscriptionModal={() => setSubscriptionModalOpen(true)}
          onOpenSmsModal={() => openSmsModal('send', null)}
        />
      )}

      {activeSection === 'docs' && <DocsView />}

      <SubscriptionRedeemModal
        isOpen={subscriptionModalOpen}
        onClose={() => setSubscriptionModalOpen(false)}
        subscription={subscription}
        onRedeemed={(payload) => {
          setSubscription(payload.subscription);
          if (payload.smsWallet) setSmsWallet(payload.smsWallet);
          if (payload.lead) setLeads((prev) => [payload.lead!, ...prev]);
        }}
      />

      <SmsCreditsModal
        isOpen={smsModalOpen}
        onClose={() => setSmsModalOpen(false)}
        wallet={smsWallet}
        leads={leads}
        initialLeadId={smsModalLeadId}
        initialTab={smsModalTab}
        onWalletUpdated={(nextWallet, newLead) => {
          setSmsWallet(nextWallet);
          if (newLead) setLeads((prev) => [newLead, ...prev]);
        }}
      />

      <ExportManagerModal
        isOpen={exportManagerOpen}
        initialTab={exportInitialTab}
        onClose={() => setExportManagerOpen(false)}
        brandName={brandName}
        category={currentForgeSnapshot.effectiveCategory}
        priceDzd={priceDzd}
        wilaya={wilaya}
        promptText={prompt}
        forgeHtml={activeForgeHtml}
        onApplyForgeHtml={(editedHtml) => setHtmlOverride(editedHtml)}
        onApplyPromptBuild={(patch) => {
          setBrandName(patch.brandName);
          setPrompt(patch.prompt);
          setCategoryOverride(patch.category);
          setPriceDzd(patch.priceDzd);
          setWilaya(patch.wilaya);
          setHtmlOverride(patch.html);
        }}
      />
    </LayoutShell>
  );
}
