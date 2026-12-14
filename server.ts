import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { runBatchDeploy } from './src/mcldz/batchDeploy.ts';
import { detectCategory } from './src/mcldz/analyzer.ts';
import { CATEGORY_PROFILES, MCLDZ_CONFIG, type BusinessCategory } from './src/mcldz/config.ts';
import {
  applyExportPresetToHtml,
  getExportFilenames,
  normalizeExportPresetId,
} from './src/mcldz/exportPresets.ts';
import {
  buildAi23nExecHtml,
  buildBinArchive,
  buildPkgArchive,
  generateTemplateHtml,
} from './src/mcldz/generator.ts';
import { BUSINESS_IDEAS } from './src/mcldz/ideas.ts';
import { createLead, createLogEntry, type LeadRecord, type LogEntry } from './src/mcldz/logger.ts';
import type { LogoShape } from './src/mcldz/logo.ts';
import { stripTagsAndScripts } from './src/mcldz/security.ts';
import {
  applySmsPackPurchase,
  applySubscriptionRedemption,
  createInitialSmsWalletState,
  createInitialSubscriptionState,
  dispatchSmsNotifications,
  type ForgeSubscriptionState,
  type SmsWalletState,
} from './src/mcldz/subscriptionSms.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || MCLDZ_CONFIG.defaultPort;

const DATA_DIR = path.resolve(__dirname, 'data');
const BUILDS_DIR = path.resolve(DATA_DIR, 'builds');
const BATCHES_DIR = path.resolve(DATA_DIR, 'batches');
const LEADS_FILE = path.resolve(DATA_DIR, 'leads.json');
const LOGS_FILE = path.resolve(DATA_DIR, 'logs.json');
const SUBSCRIPTION_FILE = path.resolve(DATA_DIR, 'subscription.json');
const SMS_WALLET_FILE = path.resolve(DATA_DIR, 'sms-wallet.json');

function ensureDataDirs() {
  fs.mkdirSync(BUILDS_DIR, { recursive: true });
  fs.mkdirSync(BATCHES_DIR, { recursive: true });
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown) {
  ensureDataDirs();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function safeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || `site-${Date.now()}`;
}

function resolveInside(baseDir: string, filename: string): string | null {
  const cleanName = path.basename(filename);
  const resolved = path.resolve(baseDir, cleanName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

ensureDataDirs();

const daysAgoIso = (days: number, hourOffset = 10) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hourOffset, 15, 0, 0);
  return d.toISOString();
};

const DEFAULT_LEADS: LeadRecord[] = [
  createLead({
    fullName: 'Yacine Benali',
    phone: '0554 12 88 90',
    wilaya: 'Alger',
    category: 'Tech & SaaS',
    projectTitle: 'Fatora Cloud',
    amountDzd: 7900,
    paymentMethod: 'CIB',
    status: 'Validé',
    createdAt: daysAgoIso(0, 14),
  }),
  createLead({
    fullName: 'Meriem Kaci',
    phone: '0661 45 77 12',
    wilaya: 'Tizi Ouzou',
    category: 'E-Commerce',
    projectTitle: 'Atlas Craft DZ',
    amountDzd: 5400,
    paymentMethod: 'Edahabia',
    status: 'Validé',
    createdAt: daysAgoIso(0, 11),
  }),
  createLead({
    fullName: 'Sofiane Rahmani',
    phone: '0770 91 34 05',
    wilaya: 'Oran',
    category: 'Éducation',
    projectTitle: 'SpeakDZ',
    amountDzd: 7200,
    paymentMethod: 'Lead Web',
    status: 'En attente',
    createdAt: daysAgoIso(1, 16),
  }),
  createLead({
    fullName: 'Nadia Belkacem',
    phone: '0551 82 19 40',
    wilaya: 'Constantine',
    category: 'Éducation',
    projectTitle: 'Najah Academy',
    amountDzd: 4500,
    paymentMethod: 'CIB',
    status: 'Validé',
    createdAt: daysAgoIso(1, 10),
  }),
  createLead({
    fullName: 'Walid Toumi',
    phone: '0662 33 44 55',
    wilaya: 'Sétif',
    category: 'E-Commerce',
    projectTitle: 'MecaDirect DZ',
    amountDzd: 12500,
    paymentMethod: 'CIB',
    status: 'Validé',
    createdAt: daysAgoIso(2, 15),
  }),
  createLead({
    fullName: 'Lina Haddad',
    phone: '0771 60 72 81',
    wilaya: 'Béjaïa',
    category: 'Restauration',
    projectTitle: 'Qahwa Studio',
    amountDzd: 2900,
    paymentMethod: 'Edahabia',
    status: 'Validé',
    createdAt: daysAgoIso(3, 12),
  }),
  createLead({
    fullName: 'Mehdi Bouzid',
    phone: '0558 40 21 09',
    wilaya: 'Blida',
    category: 'Services',
    projectTitle: 'Clinique Mobile DZ',
    amountDzd: 4900,
    paymentMethod: 'Lead Web',
    status: 'Validé',
    createdAt: daysAgoIso(4, 17),
  }),
  createLead({
    fullName: 'Amel Ferhat',
    phone: '0665 18 92 30',
    wilaya: 'Alger',
    category: 'Restauration',
    projectTitle: 'Mida Fit',
    amountDzd: 4800,
    paymentMethod: 'Edahabia',
    status: 'Validé',
    createdAt: daysAgoIso(5, 13),
  }),
  createLead({
    fullName: 'Riad Cherif',
    phone: '0774 29 50 11',
    wilaya: 'Annaba',
    category: 'Tech & SaaS',
    projectTitle: 'Shifa Desk',
    amountDzd: 8500,
    paymentMethod: 'CIB',
    status: 'Validé',
    createdAt: daysAgoIso(8, 11),
  }),
  createLead({
    fullName: 'Samira Djebar',
    phone: '0553 77 14 62',
    wilaya: 'Tlemcen',
    category: 'Restauration',
    projectTitle: 'Maison El Bahdja',
    amountDzd: 5500,
    paymentMethod: 'Edahabia',
    status: 'Validé',
    createdAt: daysAgoIso(11, 15),
  }),
];

const DEFAULT_LOGS: LogEntry[] = [
  createLogEntry('forge', 'OK', 'Noyau MCL_MILYES initialisé (Mode Réel persistant)'),
  createLogEntry('cib', 'OK', 'Passerelle CIB / Edahabia prête (contrôle Luhn actif)'),
  createLogEntry('security', 'INFO', 'Filtres XSS et validation téléphonique +213 chargés'),
];

const leadsStore: LeadRecord[] = readJsonFile<LeadRecord[]>(LEADS_FILE, DEFAULT_LEADS);
if (!fs.existsSync(LEADS_FILE)) {
  writeJsonFile(LEADS_FILE, leadsStore);
}

const logsStore: LogEntry[] = readJsonFile<LogEntry[]>(LOGS_FILE, DEFAULT_LOGS);
if (!fs.existsSync(LOGS_FILE)) {
  writeJsonFile(LOGS_FILE, logsStore);
}

let subscriptionStore: ForgeSubscriptionState = readJsonFile<ForgeSubscriptionState>(
  SUBSCRIPTION_FILE,
  createInitialSubscriptionState(),
);
if (!fs.existsSync(SUBSCRIPTION_FILE)) {
  writeJsonFile(SUBSCRIPTION_FILE, subscriptionStore);
}

let smsWalletStore: SmsWalletState = readJsonFile<SmsWalletState>(
  SMS_WALLET_FILE,
  createInitialSmsWalletState(),
);
if (!fs.existsSync(SMS_WALLET_FILE)) {
  writeJsonFile(SMS_WALLET_FILE, smsWalletStore);
}

function persistLeads() {
  writeJsonFile(LEADS_FILE, leadsStore);
}

function persistSubscription() {
  writeJsonFile(SUBSCRIPTION_FILE, subscriptionStore);
}

function persistSmsWallet() {
  writeJsonFile(SMS_WALLET_FILE, smsWalletStore);
}

function appendLog(entry: LogEntry) {
  logsStore.unshift(entry);
  if (logsStore.length > 200) {
    logsStore.length = 200;
  }
  writeJsonFile(LOGS_FILE, logsStore);
}

interface BuildArtifactMeta {
  slug: string;
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  htmlBytes: number;
  binBytes: number;
  updatedAt: string;
  url: string;
  binUrl: string;
}

function listPersistedBuilds(): BuildArtifactMeta[] {
  ensureDataDirs();
  const files = fs.readdirSync(BUILDS_DIR);
  const metas: BuildArtifactMeta[] = [];
  for (const file of files) {
    if (!file.endsWith('.meta.json')) continue;
    const resolved = resolveInside(BUILDS_DIR, file);
    if (!resolved) continue;
    const parsed = readJsonFile<BuildArtifactMeta | null>(resolved, null);
    if (parsed) metas.push(parsed);
  }
  return metas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function saveBuildArtifact(params: {
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  html: string;
}): BuildArtifactMeta {
  ensureDataDirs();
  const slug = safeSlug(params.brandName);
  const htmlPath = resolveInside(BUILDS_DIR, `${slug}.html`);
  const binPath = resolveInside(BUILDS_DIR, `${slug}.bin`);
  const metaPath = resolveInside(BUILDS_DIR, `${slug}.meta.json`);
  if (!htmlPath || !binPath || !metaPath) {
    throw new Error('Chemin de build non autorisé.');
  }

  const binBytes = buildBinArchive(params.html);
  fs.writeFileSync(htmlPath, params.html, 'utf-8');
  fs.writeFileSync(binPath, binBytes);

  const meta: BuildArtifactMeta = {
    slug,
    brandName: stripTagsAndScripts(params.brandName, 64) || slug,
    category: params.category,
    wilaya: stripTagsAndScripts(params.wilaya, 48) || 'Alger',
    priceDzd: Math.max(100, Math.round(params.priceDzd || 4500)),
    htmlBytes: Buffer.byteLength(params.html, 'utf-8'),
    binBytes: binBytes.length,
    updatedAt: new Date().toISOString(),
    url: `/builds/${slug}.html`,
    binUrl: `/builds/${slug}.bin`,
  };
  writeJsonFile(metaPath, meta);
  return meta;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      mode: 'real',
      product: MCLDZ_CONFIG.product,
      version: MCLDZ_CONFIG.version,
      geminiConfigured: Boolean(getGeminiClient()),
      persistence: {
        leadsCount: leadsStore.length,
        logsCount: logsStore.length,
        buildsCount: listPersistedBuilds().length,
      },
    });
  });

  app.get('/api/leads', (_req, res) => {
    res.json({ leads: leadsStore });
  });

  app.post('/api/leads', (req, res) => {
    const body = req.body ?? {};
    const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(body.category)
      ? body.category
      : 'Services';
    const paymentMethod =
      body.paymentMethod === 'CIB' ||
      body.paymentMethod === 'Edahabia' ||
      body.paymentMethod === 'SMS Crédit' ||
      body.paymentMethod === 'Carte Abonnement' ||
      body.paymentMethod === 'Lead Web'
        ? body.paymentMethod
        : 'Lead Web';

    const fullName = stripTagsAndScripts(body.fullName, 80);
    const phone = stripTagsAndScripts(body.phone, 24);
    if (!fullName || !phone) {
      res.status(400).json({ error: 'Le nom complet et le numéro de téléphone sont requis.' });
      return;
    }

    const record = createLead({
      fullName,
      phone,
      wilaya: stripTagsAndScripts(body.wilaya, 48) || 'Alger',
      category,
      projectTitle: stripTagsAndScripts(body.projectTitle, 100) || 'Projet MCLDZ',
      amountDzd: Number(body.amountDzd) || CATEGORY_PROFILES[category].defaultPriceDzd,
      paymentMethod,
      status: body.status === 'En attente' ? 'En attente' : 'Validé',
    });

    leadsStore.unshift(record);
    persistLeads();
    appendLog(
      createLogEntry(
        paymentMethod === 'Lead Web' ? 'logger' : 'cib',
        'OK',
        `${paymentMethod} persisté : ${record.projectTitle} (${record.amountDzd} DZD)`,
      ),
    );

    if (smsWalletStore.autoNotifyNewLeads && smsWalletStore.balance > 0) {
      const autoDispatch = dispatchSmsNotifications(smsWalletStore, {
        recipients: [record],
        messageTemplate:
          'Bonjour {nom}, demande {projet} ({montant}) enregistrée sur Forge Studio DZ ({wilaya}).',
      });
      if (autoDispatch.ok) {
        smsWalletStore = autoDispatch.nextWallet;
        persistSmsWallet();
      }
    }

    res.status(201).json({ lead: record, smsWallet: smsWalletStore });
  });

  app.get('/api/subscription', (_req, res) => {
    res.json({ subscription: subscriptionStore });
  });

  app.post('/api/subscription/redeem', (req, res) => {
    const body = req.body ?? {};
    const code = String(body.code || '');
    const planId = typeof body.planId === 'string' ? body.planId : subscriptionStore.planId;
    const subscriberName = stripTagsAndScripts(body.subscriberName, 80) || subscriptionStore.subscriberName;
    const subscriberEmail = stripTagsAndScripts(body.subscriberEmail, 100) || subscriptionStore.subscriberEmail;
    const phone = stripTagsAndScripts(body.phone, 24) || '0550 12 34 56';
    const wilaya = stripTagsAndScripts(body.wilaya, 48) || 'Alger';

    const result = applySubscriptionRedemption(subscriptionStore, {
      code,
      planId,
      subscriberName,
      subscriberEmail,
    });

    if (!result.ok || !result.record) {
      res.status(400).json({ error: result.error || 'Code de recharge ou voucher invalide.' });
      return;
    }

    subscriptionStore = result.nextState;
    persistSubscription();

    if (result.record.bonusSmsCredits > 0) {
      smsWalletStore = {
        ...smsWalletStore,
        balance: smsWalletStore.balance + result.record.bonusSmsCredits,
        totalPurchased: smsWalletStore.totalPurchased + result.record.bonusSmsCredits,
      };
      persistSmsWallet();
    }

    const lead = createLead({
      fullName: subscriberName,
      phone,
      wilaya,
      category: 'Tech & SaaS',
      projectTitle: `${result.record.planName} (+${result.record.daysAdded}j)`,
      amountDzd: result.record.valueDzd,
      paymentMethod: 'Carte Abonnement',
      status: 'Validé',
    });
    leadsStore.unshift(lead);
    persistLeads();

    appendLog(
      createLogEntry(
        'cib',
        'OK',
        `Abonnement Forge Studio DZ renouvelé (${result.record.codeMasked}, +${result.record.daysAdded}j, +${result.record.bonusSmsCredits} SMS)`,
      ),
    );

    res.status(201).json({
      subscription: subscriptionStore,
      redemption: result.record,
      smsWallet: smsWalletStore,
      lead,
    });
  });

  app.get('/api/sms-wallet', (_req, res) => {
    res.json({ smsWallet: smsWalletStore });
  });

  app.patch('/api/sms-wallet/settings', (req, res) => {
    const body = req.body ?? {};
    if (typeof body.autoNotifyNewLeads === 'boolean') {
      smsWalletStore = {
        ...smsWalletStore,
        autoNotifyNewLeads: body.autoNotifyNewLeads,
      };
      persistSmsWallet();
    }
    res.json({ smsWallet: smsWalletStore });
  });

  app.post('/api/sms-wallet/purchase', (req, res) => {
    const body = req.body ?? {};
    const packId = String(body.packId || '');
    const buyerName = stripTagsAndScripts(body.buyerName, 80) || 'Équipe Forge Studio DZ';
    const phone = stripTagsAndScripts(body.phone, 24) || '0550 12 34 56';
    const wilaya = stripTagsAndScripts(body.wilaya, 48) || 'Alger';
    const paymentMethod =
      body.paymentMethod === 'Edahabia' ||
      body.paymentMethod === 'SMS Crédit' ||
      body.paymentMethod === 'Carte Abonnement'
        ? body.paymentMethod
        : 'CIB';

    const result = applySmsPackPurchase(smsWalletStore, {
      packId,
      paymentMethod,
      buyerName,
    });

    if (!result.ok || !result.pack || !result.purchase) {
      res.status(400).json({ error: result.error || 'Achat pack SMS impossible.' });
      return;
    }

    smsWalletStore = result.nextWallet;
    persistSmsWallet();

    const lead = createLead({
      fullName: buyerName,
      phone,
      wilaya,
      category: 'Tech & SaaS',
      projectTitle: `${result.pack.name} (${result.pack.credits} SMS)`,
      amountDzd: result.pack.priceDzd,
      paymentMethod,
      status: 'Validé',
    });
    leadsStore.unshift(lead);
    persistLeads();

    appendLog(
      createLogEntry(
        'cib',
        'OK',
        `Achat ${result.pack.credits} crédits SMS (${result.pack.priceDzd} DZD via ${paymentMethod})`,
      ),
    );

    res.status(201).json({
      smsWallet: smsWalletStore,
      purchase: result.purchase,
      lead,
    });
  });

  app.post('/api/sms-wallet/send', (req, res) => {
    const body = req.body ?? {};
    const leadIds = Array.isArray(body.leadIds) ? body.leadIds.map(String) : [];
    const messageTemplate = stripTagsAndScripts(body.messageTemplate, 320);

    const targetLeads =
      leadIds.length > 0
        ? leadsStore.filter((l) => leadIds.includes(l.id))
        : Array.isArray(body.customRecipients)
          ? body.customRecipients.map((r: Record<string, unknown>, idx: number) => ({
              id: `custom-${idx}`,
              fullName: stripTagsAndScripts(r.fullName, 80) || 'Client DZ',
              phone: stripTagsAndScripts(r.phone, 24),
              wilaya: stripTagsAndScripts(r.wilaya, 48) || 'Alger',
              projectTitle: stripTagsAndScripts(r.projectTitle, 80) || 'Forge Studio DZ',
              amountDzd: Number(r.amountDzd) || 4500,
            }))
          : [];

    const result = dispatchSmsNotifications(smsWalletStore, {
      recipients: targetLeads,
      messageTemplate,
    });

    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Échec d’envoi SMS.' });
      return;
    }

    smsWalletStore = result.nextWallet;
    persistSmsWallet();

    const sentCount = result.sentRecords.filter((r) => r.status === 'Envoyé').length;
    appendLog(
      createLogEntry(
        'logger',
        'OK',
        `Notification SMS instantanée envoyée à ${sentCount} lead(s) DZ (solde restant: ${smsWalletStore.balance} SMS)`,
      ),
    );

    res.status(201).json({
      smsWallet: smsWalletStore,
      sentRecords: result.sentRecords,
      sentCount,
    });
  });

  app.delete('/api/leads/:id', (req, res) => {
    const targetId = String(req.params.id || '');
    const index = leadsStore.findIndex((item) => item.id === targetId);
    if (index === -1) {
      res.status(404).json({ error: 'Lead introuvable.' });
      return;
    }
    leadsStore.splice(index, 1);
    persistLeads();
    res.json({ deleted: targetId });
  });

  app.get('/api/logs', (_req, res) => {
    res.json({ logs: logsStore.slice(0, 100) });
  });

  app.post('/api/logs', (req, res) => {
    const body = req.body ?? {};
    const allowedModules = ['forge', 'analyzer', 'security', 'generator', 'cib', 'logo', 'logger'] as const;
    const allowedLevels = ['INFO', 'OK', 'WARN', 'ERROR'] as const;
    const mod = allowedModules.includes(body.module) ? body.module : 'forge';
    const lvl = allowedLevels.includes(body.level) ? body.level : 'INFO';
    const msg = stripTagsAndScripts(body.message, 400);
    if (!msg) {
      res.status(400).json({ error: 'Message de journal requis.' });
      return;
    }
    const entry = createLogEntry(mod, lvl, msg);
    appendLog(entry);
    res.status(201).json({ log: entry });
  });

  app.get('/api/builds', (_req, res) => {
    res.json({ builds: listPersistedBuilds() });
  });

  app.post('/api/builds', (req, res) => {
    const body = req.body ?? {};
    const brandName = stripTagsAndScripts(body.brandName, 64);
    const html = typeof body.html === 'string' ? body.html : '';
    if (!brandName || !html || !html.includes('<html')) {
      res.status(400).json({ error: 'Nom de marque et document HTML5 valides requis.' });
      return;
    }
    if (Buffer.byteLength(html, 'utf-8') > 1_500_000) {
      res.status(413).json({ error: 'Artefact HTML trop volumineux (max 1.5 Mo).' });
      return;
    }
    const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(body.category)
      ? body.category
      : 'Services';

    const meta = saveBuildArtifact({
      brandName,
      category,
      wilaya: stripTagsAndScripts(body.wilaya, 48) || 'Alger',
      priceDzd: Number(body.priceDzd) || 4500,
      html,
    });
    appendLog(
      createLogEntry('forge', 'OK', `Build déployé sur disque : ${meta.url} (${meta.htmlBytes} o)`),
    );
    res.status(201).json({ build: meta });
  });

  app.delete('/api/builds/:slug', (req, res) => {
    const slug = safeSlug(String(req.params.slug || ''));
    const htmlPath = resolveInside(BUILDS_DIR, `${slug}.html`);
    const binPath = resolveInside(BUILDS_DIR, `${slug}.bin`);
    const metaPath = resolveInside(BUILDS_DIR, `${slug}.meta.json`);
    if (htmlPath && fs.existsSync(htmlPath)) fs.unlinkSync(htmlPath);
    if (binPath && fs.existsSync(binPath)) fs.unlinkSync(binPath);
    if (metaPath && fs.existsSync(metaPath)) fs.unlinkSync(metaPath);
    res.json({ deleted: slug });
  });

  app.post('/api/batch-deploy', (req, res) => {
    const body = req.body ?? {};
    const categoryFilter = body.category as BusinessCategory | 'Toutes' | undefined;
    const includeCib = body.includeCib !== false;
    const logoShape: LogoShape =
      body.logoShape === 'crescent-spark' ||
      body.logoShape === 'orbit-grid' ||
      body.logoShape === 'monogram-shield'
        ? body.logoShape
        : 'hex-forge';

    const ideas =
      categoryFilter && categoryFilter !== 'Toutes'
        ? BUSINESS_IDEAS.filter((i) => i.category === categoryFilter)
        : BUSINESS_IDEAS;

    const report = runBatchDeploy({
      ideas,
      includeCib,
      logoShape,
    });

    const deployedMeta: BuildArtifactMeta[] = [];
    for (const item of report.items) {
      if (item.status === 'Déployé' && item.html) {
        deployedMeta.push(
          saveBuildArtifact({
            brandName: item.brandName,
            category: item.category,
            wilaya: item.wilaya,
            priceDzd: item.priceDzd,
            html: item.html,
          }),
        );
      }
    }

    const batchFile = resolveInside(BATCHES_DIR, `${report.batchId}.json`);
    if (batchFile) {
      writeJsonFile(batchFile, {
        batchId: report.batchId,
        completedAt: report.completedAt,
        succeeded: report.succeeded,
        failed: report.failed,
        builds: deployedMeta,
      });
    }

    appendLog(
      createLogEntry(
        'forge',
        'OK',
        `Déploiement batch réel : ${deployedMeta.length} site(s) écrits dans data/builds/`,
      ),
    );
    res.status(201).json({ report, builds: deployedMeta });
  });

  // Serve persisted builds safely with CSP sandbox
  app.get('/builds/:filename', (req, res) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-z0-9-]+\.(html|bin)$/.test(filename)) {
      res.status(400).send('Nom de fichier invalide.');
      return;
    }
    const resolved = resolveInside(BUILDS_DIR, filename);
    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).send('Artefact introuvable.');
      return;
    }
    if (filename.endsWith('.html')) {
      res.setHeader('Content-Security-Policy', "sandbox allow-scripts allow-forms");
      res.type('text/html; charset=utf-8').sendFile(resolved);
    } else {
      res.type('application/octet-stream').download(resolved, filename);
    }
  });

  app.post('/api/forge/ai-html', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Clé GEMINI_API_KEY absente ou non configurée dans Settings > Secrets. Utilisez le mode Modèle Local ou configurez la clé.',
      });
      return;
    }

    const body = req.body ?? {};
    const brandName = stripTagsAndScripts(body.brandName, 64) || 'Projet DZ';
    const prompt = stripTagsAndScripts(body.prompt, 1200);
    const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(body.category)
      ? body.category
      : 'Services';
    const priceDzd = Math.max(100, Math.round(Number(body.priceDzd) || 4500));
    const wilaya = stripTagsAndScripts(body.wilaya, 60) || 'Alger · 58 Wilayas';
    const includeCib = body.includeCib !== false;
    const logoShape: LogoShape =
      body.logoShape === 'crescent-spark' ||
      body.logoShape === 'orbit-grid' ||
      body.logoShape === 'monogram-shield'
        ? body.logoShape
        : 'hex-forge';

    if (!prompt) {
      res.status(400).json({ error: 'Veuillez saisir une description du projet.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Génère le contenu commercial structuré en français pour une entreprise algérienne.
Marque : ${brandName}
Secteur : ${category}
Wilaya / Couverture : ${wilaya}
Tarif de référence : ${priceDzd} DZD
Description fournie : ${prompt}`,
        config: {
          systemInstruction:
            'Tu es un expert en positionnement commercial pour le marché algérien. Produis des textes courts, concrets, professionnels, sans superlatifs vides ni balises HTML.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'Titre principal percutant de 6 à 12 mots.',
              },
              pitch: {
                type: Type.STRING,
                description: 'Paragraphe de présentation clair en 2 phrases.',
              },
              features: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactement 3 avantages concrets et chiffrés ou locaux.',
              },
            },
            required: ['headline', 'pitch', 'features'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        headline?: string;
        pitch?: string;
        features?: string[];
      };

      const html = generateTemplateHtml({
        brandName,
        headline: parsed.headline || brandName,
        description: parsed.pitch || prompt,
        category,
        priceDzd,
        wilaya,
        includeCib,
        logoShape,
        features: Array.isArray(parsed.features) ? parsed.features.slice(0, 3) : undefined,
      });

      let savedBuild: BuildArtifactMeta | undefined;
      if (body.persistToServer === true) {
        savedBuild = saveBuildArtifact({
          brandName,
          category,
          wilaya,
          priceDzd,
          html,
        });
      }

      appendLog(
        createLogEntry(
          'generator',
          'OK',
          `Page générée via Gemini (gemini-4-hydrogen) pour ${brandName}`,
        ),
      );

      res.json({
        html,
        headline: parsed.headline || brandName,
        pitch: parsed.pitch || prompt,
        features: parsed.features || [],
        build: savedBuild,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur serveur Gemini.';
      appendLog(createLogEntry('generator', 'ERROR', `Échec Gemini : ${message}`));
      res.status(502).json({ error: `Erreur API Gemini : ${message}` });
    }
  });

  app.post('/api/ai-innovation/build-html', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Clé GEMINI_API_KEY absente ou non configurée dans Settings > Secrets. Utilisez le mode Local AI23N ou configurez la clé.',
      });
      return;
    }

    const body = req.body ?? {};
    const brandName = stripTagsAndScripts(body.brandName, 64) || 'MCL_MILYES';
    const prompt = stripTagsAndScripts(body.prompt, 1200);
    const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(body.category)
      ? body.category
      : 'Tech & SaaS';
    const priceDzd = Math.max(100, Math.round(Number(body.priceDzd) || 4500));
    const wilaya = stripTagsAndScripts(body.wilaya, 60) || 'Alger · 58 Wilayas';

    if (!prompt) {
      res.status(400).json({ error: 'Veuillez décrire le module IA innovation à construire.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Conçois un module HTML5 autonome interactif (AI23N BUILD HTML) en français pour un site algérien.
Marque : ${brandName}
Secteur : ${category}
Zone / Wilaya : ${wilaya}
Tarif de référence : ${priceDzd} DZD
Besoin innovation IA : ${prompt}`,
        config: {
          systemInstruction:
            'Tu es un ingénieur frontend senior spécialisé en widgets HTML5 autonomes sans dépendances externes. Produis un bloc <section class="ai23n-mod"> propre, accessible, avec des IDs uniques préfixés "ai23nGem", du CSS scoped minimal et du JS vanilla fonctionnel (sans balise <script> ni <style> dans les champs dédiés).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Titre court du module IA innovation (4 à 8 mots).',
              },
              summary: {
                type: Type.STRING,
                description: 'Description fonctionnelle en 1 phrase.',
              },
              innovationScore: {
                type: Type.INTEGER,
                description: 'Score d impact innovation entre 80 et 99.',
              },
              htmlSection: {
                type: Type.STRING,
                description:
                  'Fragment HTML <section class="ai23n-mod">...</section> interactif avec inputs/boutons et zone .ai23n-output.',
              },
              cssSnippet: {
                type: Type.STRING,
                description: 'Règles CSS complémentaires (sans balise <style>).',
              },
              jsSnippet: {
                type: Type.STRING,
                description: 'Script JS vanilla IIFE interactif (sans balise <script>).',
              },
            },
            required: ['title', 'summary', 'innovationScore', 'htmlSection', 'cssSnippet', 'jsSnippet'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        title?: string;
        summary?: string;
        innovationScore?: number;
        htmlSection?: string;
        cssSnippet?: string;
        jsSnippet?: string;
      };

      const cleanSection = String(parsed.htmlSection || '')
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .trim();

      const moduleSpec = {
        id: `custom-gemini-${Date.now()}`,
        code: 'IA-GEMINI-MOD',
        title: stripTagsAndScripts(parsed.title, 80) || `Module IA · ${brandName}`,
        summary: stripTagsAndScripts(parsed.summary, 220) || prompt,
        innovationScore: Math.min(99, Math.max(75, Math.round(Number(parsed.innovationScore) || 94))),
        source: 'gemini' as const,
        htmlSection:
          cleanSection ||
          `<section class="ai23n-mod"><div class="ai23n-mod-head"><span class="ai23n-code">IA-GEMINI-MOD</span><h3>${brandName}</h3></div><p class="ai23n-desc">${prompt}</p></section>`,
        cssSnippet: String(parsed.cssSnippet || '').replace(/<\/?style[^>]*>/gi, ''),
        jsSnippet: String(parsed.jsSnippet || '').replace(/<\/?script[^>]*>/gi, ''),
      };

      appendLog(
        createLogEntry(
          'generator',
          'OK',
          `Module IA Innovation généré via gemini-4-hydrogen : ${moduleSpec.title}`,
        ),
      );

      res.json({ module: moduleSpec });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur serveur Gemini.';
      appendLog(createLogEntry('generator', 'ERROR', `Échec module IA Innovation : ${message}`));
      res.status(502).json({ error: `Erreur API Gemini : ${message}` });
    }
  });

  app.post('/api/super-prompts/enhance', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Clé GEMINI_API_KEY absente ou non configurée dans Settings > Secrets. Utilisez le mode Générateur Local MCL ou configurez la clé.',
      });
      return;
    }

    const body = req.body ?? {};
    const brief = stripTagsAndScripts(body.brief, 1000);
    const brandName = stripTagsAndScripts(body.brandName, 64) || 'MCL_MILYES Pro';
    const wilaya = stripTagsAndScripts(body.wilaya, 60) || 'Alger · 58 Wilayas';
    const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(body.category)
      ? body.category
      : 'Tech & SaaS';
    const priceDzd = Math.max(100, Math.round(Number(body.priceDzd) || 9500));

    if (!brief) {
      res.status(400).json({ error: 'Décrivez le produit ou la commande haut niveau à générer.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Transforme ce besoin en commande et prompt produit haut niveau MCL_MILYES pour le marché algérien :
Marque cible : ${brandName}
Secteur : ${category}
Wilaya / Couverture : ${wilaya}
Tarif cible : ${priceDzd} DZD
Brief : ${brief}`,
        config: {
          systemInstruction:
            'Tu es architecte produit senior MCL_MILYES spécialisé dans les systèmes SaaS, e-commerce 58 wilayas et passerelles CIB/Edahabia. Rédige des prompts produits exécutifs précis, actionnables et chiffrés en français.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Titre exécutif court de la commande produit (4 à 9 mots).',
              },
              brandSuggestion: {
                type: Type.STRING,
                description: 'Nom de marque professionnel suggéré.',
              },
              tier: {
                type: Type.STRING,
                description: 'Un seul parmi : Exécutif, Architecture, Commerce DZ, Croissance.',
              },
              priceDzd: {
                type: Type.INTEGER,
                description: 'Tarif recommandé en DZD (minimum 1500).',
              },
              masterPrompt: {
                type: Type.STRING,
                description:
                  'Prompt produit haut niveau détaillé en 2 à 3 phrases couvrant architecture, valeur client et intégration CIB/58 wilayas.',
              },
              deliverables: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactement 3 livrables techniques ou business concrets.',
              },
            },
            required: ['title', 'brandSuggestion', 'tier', 'priceDzd', 'masterPrompt', 'deliverables'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        title?: string;
        brandSuggestion?: string;
        tier?: string;
        priceDzd?: number;
        masterPrompt?: string;
        deliverables?: string[];
      };

      const allowedTiers = ['Exécutif', 'Architecture', 'Commerce DZ', 'Croissance'] as const;
      const tier = allowedTiers.includes(parsed.tier as (typeof allowedTiers)[number])
        ? (parsed.tier as (typeof allowedTiers)[number])
        : 'Exécutif';
      const resolvedBrand = stripTagsAndScripts(parsed.brandSuggestion, 64) || brandName;
      const resolvedPrice = Math.max(1500, Math.round(Number(parsed.priceDzd) || priceDzd));
      const resolvedTitle = stripTagsAndScripts(parsed.title, 90) || `Module Exécutif · ${resolvedBrand}`;
      const resolvedPrompt = stripTagsAndScripts(parsed.masterPrompt, 900) || brief;
      const rawDel = Array.isArray(parsed.deliverables) ? parsed.deliverables : [];

      const command = {
        id: `cmd-gemini-${Date.now()}`,
        code: 'CMD-IA',
        title: resolvedTitle,
        tier,
        category,
        brandSuggestion: resolvedBrand,
        defaultWilaya: wilaya,
        priceDzd: resolvedPrice,
        commandLine: `/prompt --brand="${resolvedBrand}" --cat="${category}" --wilaya="${wilaya}" --price=${resolvedPrice} --tier=${tier.toLowerCase().replace(/\s+/g, '-')}`,
        masterPrompt: resolvedPrompt,
        deliverables: [
          stripTagsAndScripts(rawDel[0], 140) || `Architecture web autonome ${resolvedBrand}`,
          stripTagsAndScripts(rawDel[1], 140) || 'Paiement CIB / Edahabia / SMS Crédit sécurisé',
          stripTagsAndScripts(rawDel[2], 140) || `Déploiement ciblé (${wilaya}) & export PKG`,
        ] as [string, string, string],
        keywords: [category, tier, 'Gemini IA', 'MCL_MILYES'],
        isCustom: true,
      };

      appendLog(
        createLogEntry(
          'generator',
          'OK',
          `Super Prompt haut niveau généré via gemini-4-hydrogen : ${command.title}`,
        ),
      );

      res.json({ command });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur serveur Gemini.';
      appendLog(createLogEntry('generator', 'ERROR', `Échec Super Prompt IA : ${message}`));
      res.status(502).json({ error: `Erreur API Gemini : ${message}` });
    }
  });

  function compilePromptExecPkg(input: {
    prompt?: unknown;
    brandName?: unknown;
    wilaya?: unknown;
    priceDzd?: unknown;
    category?: unknown;
    includeCib?: unknown;
    logoShape?: unknown;
    exportPreset?: unknown;
  }) {
    const exportPreset = normalizeExportPresetId(input.exportPreset);
    const promptText =
      stripTagsAndScripts(input.prompt, 1200) ||
      'Plateforme SaaS & commerce algérien avec paiement CIB / Edahabia';
    const analysis = detectCategory(promptText);
    const category: BusinessCategory =
      typeof input.category === 'string' &&
      MCLDZ_CONFIG.categories.includes(input.category as BusinessCategory)
        ? (input.category as BusinessCategory)
        : analysis.category;
    const brandName = stripTagsAndScripts(input.brandName, 64) || 'AI23N Exec DZ';
    const wilaya = stripTagsAndScripts(input.wilaya, 60) || 'Alger · 58 Wilayas';
    const priceDzd = Math.max(
      100,
      Math.round(Number(input.priceDzd) || analysis.recommendedPriceDzd),
    );
    const includeCib = input.includeCib !== false;
    const logoShape: LogoShape =
      input.logoShape === 'crescent-spark' ||
      input.logoShape === 'orbit-grid' ||
      input.logoShape === 'monogram-shield'
        ? input.logoShape
        : 'hex-forge';

    const rawForgeHtml = generateTemplateHtml({
      brandName,
      headline: brandName,
      description: promptText,
      category,
      priceDzd,
      wilaya,
      includeCib,
      logoShape,
      features: analysis.matchedKeywords.length
        ? analysis.matchedKeywords.slice(0, 3).map((kw) => `Module optimisé : ${kw}`)
        : undefined,
    });

    const forgeHtml = applyExportPresetToHtml(rawForgeHtml, exportPreset, {
      brandName,
      category,
    });

    const execHtml = buildAi23nExecHtml({
      appName: 'Ubuntu Intelligence · MCL_MILYES',
      version: MCLDZ_CONFIG.runtimeTag,
      activeBrand: brandName,
      activeCategory: category,
      activePriceDzd: priceDzd,
      promptText,
      exportPreset,
    });

    const pkgResult = buildPkgArchive({
      brandName,
      category,
      wilaya,
      priceDzd,
      prompt: promptText,
      execHtml,
      forgeHtml,
      version: MCLDZ_CONFIG.runtimeTag,
      exportPreset,
    });

    const pkgFilename = input.exportPreset
      ? getExportFilenames(safeSlug(brandName), exportPreset).pkgArchive
      : `ai23n-build-html-exec-${safeSlug(brandName)}.pkg`;
    return {
      pkgFilename,
      analysis,
      execHtml,
      forgeHtml,
      pkgBytes: pkgResult.bytes,
      manifest: pkgResult.manifest,
    };
  }

  app.get('/prompt', (req, res) => {
    const compiled = compilePromptExecPkg({
      prompt: req.query.q ?? req.query.prompt,
      brandName: req.query.brandName,
      wilaya: req.query.wilaya,
      priceDzd: req.query.priceDzd,
      category: req.query.category,
      exportPreset: req.query.exportPreset ?? req.query.preset,
    });

    if (req.query.download === '1' || req.accepts(['json', 'octet-stream']) === 'octet-stream') {
      res.setHeader('Content-Disposition', `attachment; filename="${compiled.pkgFilename}"`);
      res.type('application/octet-stream').send(Buffer.from(compiled.pkgBytes));
      return;
    }

    res.json({
      ok: true,
      route: '/prompt',
      pkgFilename: compiled.pkgFilename,
      pkgBytesLength: compiled.pkgBytes.length,
      analysis: {
        category: compiled.analysis.category,
        confidence: compiled.analysis.confidence,
        matchedKeywords: compiled.analysis.matchedKeywords,
      },
      manifest: compiled.manifest,
      execHtml: compiled.execHtml,
      forgeHtml: compiled.forgeHtml,
    });
  });

  app.post('/prompt', (req, res) => {
    const body = req.body ?? {};
    const compiled = compilePromptExecPkg(body);
    appendLog(
      createLogEntry(
        'generator',
        'OK',
        `Package /prompt compilé : ${compiled.pkgFilename} (${compiled.pkgBytes.length} o)`,
      ),
    );
    res.status(201).json({
      ok: true,
      route: '/prompt',
      pkgFilename: compiled.pkgFilename,
      pkgBytesLength: compiled.pkgBytes.length,
      pkgBase64: Buffer.from(compiled.pkgBytes).toString('base64'),
      analysis: {
        category: compiled.analysis.category,
        confidence: compiled.analysis.confidence,
        matchedKeywords: compiled.analysis.matchedKeywords,
      },
      manifest: compiled.manifest,
      execHtml: compiled.execHtml,
      forgeHtml: compiled.forgeHtml,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MCL_MILYES server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
