import { CATEGORY_PROFILES, type BusinessCategory } from './config';
import { sanitize } from './security';

export type InnovationCategory = 'Noyau IA' | 'Commerce DZ' | 'Sécurité' | 'Croissance';

export interface InnovationModuleContext {
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  promptText?: string;
}

export interface Ai23nInnovationModule {
  id: string;
  code: string;
  title: string;
  category: InnovationCategory;
  summary: string;
  runtimeLabel: string;
  defaultEnabled: boolean;
  renderBlock: (ctx: InnovationModuleContext) => {
    html: string;
    css: string;
    js: string;
  };
}

export interface CustomAiModuleSpec {
  id: string;
  code: string;
  title: string;
  summary: string;
  innovationScore: number;
  source: 'gemini' | 'local';
  htmlSection: string;
  cssSnippet: string;
  jsSnippet: string;
}

export const AI23N_INNOVATION_MODULES: Ai23nInnovationModule[] = [
  {
    id: 'darija-nlp',
    code: 'IA-MOD-01',
    title: 'Traducteur & Assistant Darija / FR / EN',
    category: 'Noyau IA',
    summary:
      'Convertisseur lexical instantané Darija / Français / Anglais embarqué pour les fiches produits et réponses clients.',
    runtimeLabel: 'IA Darija NLP (ai23n_darija.mod)',
    defaultEnabled: true,
    renderBlock: (ctx) => {
      const brand = sanitize(ctx.brandName || 'MCL_MILYES', 64);
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="darija-nlp">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-01 · NOYAU IA</span>
    <h3>Traducteur Commercial Darija / FR / EN — ${brand}</h3>
  </div>
  <p class="ai23n-desc">Traduisez instantanément les messages clients et descriptions produits pour le marché algérien.</p>
  <div class="ai23n-row">
    <input id="ai23nDarijaIn" type="text" value="Marhba bikoum, livraison disponible 58 wilayas" aria-label="Phrase source Darija ou FR" />
    <select id="ai23nDarijaLang" aria-label="Langue cible">
      <option value="fr">Français</option>
      <option value="en">Anglais</option>
      <option value="dz">Darija DZ</option>
    </select>
    <button type="button" id="ai23nDarijaBtn">Traduire</button>
  </div>
  <div id="ai23nDarijaOut" class="ai23n-output">Bienvenue chez ${brand}, livraison disponible sur les 58 wilayas.</div>
</section>`,
        css: ``,
        js: `(function(){
  var btn = document.getElementById('ai23nDarijaBtn');
  var inp = document.getElementById('ai23nDarijaIn');
  var lang = document.getElementById('ai23nDarijaLang');
  var out = document.getElementById('ai23nDarijaOut');
  if(!btn || !inp || !lang || !out) return;
  var dict = {
    fr: { marhba: 'Bienvenue', bikoum: 'chez nous', livraison: 'livraison', khlass: 'paiement', mlih: 'excellent', chhal: 'quel prix' },
    en: { marhba: 'Welcome', bikoum: 'to our store', livraison: 'delivery', khlass: 'checkout', mlih: 'great', chhal: 'how much' },
    dz: { bienvenue: 'Marhba bikoum', livraison: 'tawsil sari3', paiement: 'khlass CIB/Edahabia', prix: 'chhal souma' }
  };
  btn.addEventListener('click', function(){
    var txt = (inp.value || '').trim();
    var target = lang.value;
    var words = txt.split(/\\s+/);
    var map = dict[target] || dict.fr;
    var mapped = words.map(function(w){
      var key = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      return map[key] || w;
    }).join(' ');
    out.textContent = '[' + target.toUpperCase() + '] ' + (mapped || 'Saisissez un texte à traduire.');
  });
})();`,
      };
    },
  },
  {
    id: 'cib-fraud-shield',
    code: 'IA-MOD-02',
    title: 'Bouclier IA Anti-Fraude CIB / Edahabia',
    category: 'Sécurité',
    summary:
      'Scoring local de fiabilité des cartes CIB (6280 / 4021 / 4539) et Edahabia (628058 / 6036) avant soumission.',
    runtimeLabel: 'Bouclier Anti-Fraude CIB (ai23n_shield.mod)',
    defaultEnabled: true,
    renderBlock: (ctx) => {
      const wilaya = sanitize(ctx.wilaya || 'Alger', 48);
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="cib-fraud-shield">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-02 · SÉCURITÉ</span>
    <h3>Contrôle Pré-Transactionnel CIB / Edahabia (${wilaya})</h3>
  </div>
  <p class="ai23n-desc">Vérification Luhn + identification BIN algérien en temps réel côté client.</p>
  <div class="ai23n-row">
    <input id="ai23nShieldCard" type="text" maxlength="19" value="6280 5800 0000 0005" aria-label="Numéro carte CIB ou Edahabia" />
    <button type="button" id="ai23nShieldBtn">Analyser BIN</button>
  </div>
  <div id="ai23nShieldOut" class="ai23n-output">Prêt pour vérification BIN & clé Luhn.</div>
</section>`,
        css: ``,
        js: `(function(){
  var btn = document.getElementById('ai23nShieldBtn');
  var inp = document.getElementById('ai23nShieldCard');
  var out = document.getElementById('ai23nShieldOut');
  if(!btn || !inp || !out) return;
  function luhn(num){
    var sum = 0, alt = false;
    for(var i = num.length - 1; i >= 0; i--){
      var n = parseInt(num.charAt(i), 10);
      if(isNaN(n)) return false;
      if(alt){ n *= 2; if(n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return num.length >= 13 && (sum % 10 === 0);
  }
  btn.addEventListener('click', function(){
    var digits = (inp.value || '').replace(/\\D+/g, '');
    var net = digits.indexOf('628058') === 0 || digits.indexOf('6036') === 0 ? 'Edahabia Poste DZ' : (digits.indexOf('6280') === 0 || digits.indexOf('4021') === 0 ? 'CIB SATIM' : 'Réseau Standard');
    var valid = luhn(digits);
    out.textContent = (valid ? 'VALIDÉ · ' : 'ALERTE LUHN · ') + net + ' · Longueur: ' + digits.length + ' chiffres';
  });
})();`,
      };
    },
  },
  {
    id: 'smart-pricing-dz',
    code: 'IA-MOD-03',
    title: 'Optimiseur Tarifaire DZD & Livraison 58W',
    category: 'Commerce DZ',
    summary:
      'Estimateur dynamique de prix net, commission SATIM et frais de livraison inter-wilayas (Alger, Oran, Sud).',
    runtimeLabel: 'Optimiseur Pricing 58W (ai23n_pricing.mod)',
    defaultEnabled: true,
    renderBlock: (ctx) => {
      const basePrice = Math.max(100, Math.round(ctx.priceDzd || 4500));
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="smart-pricing-dz">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-03 · COMMERCE DZ</span>
    <h3>Simulateur Coût Net & Livraison 58 Wilayas</h3>
  </div>
  <div class="ai23n-row">
    <input id="ai23nPriceVal" type="number" min="100" value="${basePrice}" aria-label="Prix produit DZD" />
    <select id="ai23nZone" aria-label="Zone wilaya">
      <option value="400">Centre (Alger / Blida · 400 DZD)</option>
      <option value="650">Est / Ouest (Oran / Constantine · 650 DZD)</option>
      <option value="1100">Grand Sud (Tamanrasset / Adrar · 1 100 DZD)</option>
    </select>
    <button type="button" id="ai23nPriceBtn">Calculer</button>
  </div>
  <div id="ai23nPriceOut" class="ai23n-output">Total client estimé : ${(basePrice + 400).toLocaleString('fr-FR')} DZD (dont 400 DZD livraison).</div>
</section>`,
        css: ``,
        js: `(function(){
  var btn = document.getElementById('ai23nPriceBtn');
  var priceEl = document.getElementById('ai23nPriceVal');
  var zoneEl = document.getElementById('ai23nZone');
  var out = document.getElementById('ai23nPriceOut');
  if(!btn || !priceEl || !zoneEl || !out) return;
  btn.addEventListener('click', function(){
    var base = Math.max(100, Number(priceEl.value) || 0);
    var ship = Number(zoneEl.value) || 400;
    var fee = Math.round(base * 0.015);
    var total = base + ship;
    out.textContent = 'Total client : ' + total.toLocaleString('fr-FR') + ' DZD · Net marchand estimé : ' + (base - fee).toLocaleString('fr-FR') + ' DZD';
  });
})();`,
      };
    },
  },
  {
    id: 'ai-chatbot-widget',
    code: 'IA-MOD-04',
    title: 'Concierge Commercial IA Embarqué',
    category: 'Noyau IA',
    summary:
      'Assistant conversationnel HTML5 autonome orienté conversion : répond aux questions de paiement, délais et garantie.',
    runtimeLabel: 'Concierge IA Web (ai23n_concierge.mod)',
    defaultEnabled: false,
    renderBlock: (ctx) => {
      const brand = sanitize(ctx.brandName || 'MCLDZ', 64);
      const price = Math.max(100, Math.round(ctx.priceDzd || 4500));
      const cat = sanitize(ctx.category, 48);
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="ai-chatbot-widget">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-04 · CONCIERGE IA</span>
    <h3>Assistant Conversion ${brand} (${cat})</h3>
  </div>
  <div class="ai23n-row">
    <input id="ai23nChatIn" type="text" placeholder="Question (ex: paiement CIB, tarif, livraison)..." aria-label="Question client" />
    <button type="button" id="ai23nChatBtn">Demander</button>
  </div>
  <div id="ai23nChatOut" class="ai23n-output">Bonjour ! Posez une question sur ${brand} (forfait ${price.toLocaleString('fr-FR')} DZD).</div>
</section>`,
        css: ``,
        js: `(function(){
  var btn = document.getElementById('ai23nChatBtn');
  var inp = document.getElementById('ai23nChatIn');
  var out = document.getElementById('ai23nChatOut');
  if(!btn || !inp || !out) return;
  btn.addEventListener('click', function(){
    var q = (inp.value || '').toLowerCase();
    if(q.indexOf('cib') >= 0 || q.indexOf('edahabia') >= 0 || q.indexOf('paiement') >= 0){
      out.textContent = 'Paiement 100% accepté par carte CIB SATIM et Edahabia Algérie Poste avec reçu instantané.';
    } else if(q.indexOf('prix') >= 0 || q.indexOf('tarif') >= 0 || q.indexOf('dzd') >= 0){
      out.textContent = 'Le forfait de référence est fixé à ${price.toLocaleString('fr-FR')} DZD sans frais cachés.';
    } else if(q.indexOf('livraison') >= 0 || q.indexOf('wilaya') >= 0){
      out.textContent = 'Expédition suivie vers les 58 wilayas en 24h à 72h ouvrées.';
    } else {
      out.textContent = '${brand} (${cat}) vous accompagne : sélectionnez votre offre ou validez directement par CIB / Edahabia.';
    }
  });
})();`,
      };
    },
  },
  {
    id: 'seo-schema-dz',
    code: 'IA-MOD-05',
    title: 'Générateur SEO & JSON-LD Algérie',
    category: 'Croissance',
    summary:
      'Injecte des données structurées Schema.org LocalBusiness (DZD, 58 Wilayas) et un panneau d’aperçu SERP Google.',
    runtimeLabel: 'SEO & Schema.org DZ (ai23n_seo.mod)',
    defaultEnabled: false,
    renderBlock: (ctx) => {
      const brand = sanitize(ctx.brandName || 'MCLDZ', 64);
      const wilaya = sanitize(ctx.wilaya || 'Alger', 48);
      const price = Math.max(100, Math.round(ctx.priceDzd || 4500));
      const cat = sanitize(ctx.category, 48);
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="seo-schema-dz">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-05 · CROISSANCE SEO</span>
    <h3>Aperçu SERP & Données Structurées JSON-LD</h3>
  </div>
  <div class="ai23n-serp">
    <div class="ai23n-serp-url">https://${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'projet'}.dz › ${wilaya.toLowerCase()}</div>
    <div class="ai23n-serp-title">${brand} — Solution ${cat} en Algérie (${price.toLocaleString('fr-FR')} DZD)</div>
    <div class="ai23n-serp-desc">Service professionnel ${cat} disponible sur ${wilaya}. Paiement CIB & Edahabia sécurisé.</div>
  </div>
</section>`,
        css: `.ai23n-serp{padding:12px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);}
.ai23n-serp-url{font-size:11px;color:#94a3b8;font-family:monospace;margin-bottom:4px;}
.ai23n-serp-title{font-size:15px;font-weight:700;color:#93c5fd;margin-bottom:4px;}
.ai23n-serp-desc{font-size:12px;color:#cbd5e1;}`,
        js: ``,
      };
    },
  },
  {
    id: 'vision-catalog-card',
    code: 'IA-MOD-06',
    title: 'Catalogue Express & Panier CIB',
    category: 'Commerce DZ',
    summary:
      'Grille catalogue multi-offres prête à l’emploi avec compteur panier DZD en temps réel sans dépendance externe.',
    runtimeLabel: 'Catalogue Express DZD (ai23n_catalog.mod)',
    defaultEnabled: false,
    renderBlock: (ctx) => {
      const price = Math.max(500, Math.round(ctx.priceDzd || 4500));
      const p1 = price;
      const p2 = Math.round(price * 1.6);
      return {
        html: `<section class="ai23n-mod" data-ai23n-mod="vision-catalog-card">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-MOD-06 · CATALOGUE EXPRESS</span>
    <h3>Offres Actives · Panier : <span id="ai23nCatTotal">0 DZD</span></h3>
  </div>
  <div class="ai23n-grid">
    <div class="ai23n-card">
      <strong>Pack Essentiel</strong>
      <span>${p1.toLocaleString('fr-FR')} DZD</span>
      <button type="button" class="ai23n-add" data-price="${p1}">+ Ajouter</button>
    </div>
    <div class="ai23n-card">
      <strong>Pack Pro 58 Wilayas</strong>
      <span>${p2.toLocaleString('fr-FR')} DZD</span>
      <button type="button" class="ai23n-add" data-price="${p2}">+ Ajouter</button>
    </div>
  </div>
</section>`,
        css: `.ai23n-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:8px;}
.ai23n-card{padding:12px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:6px;font-size:13px;}
.ai23n-card span{font-family:monospace;color:#ff9c78;}`,
        js: `(function(){
  var total = 0;
  var out = document.getElementById('ai23nCatTotal');
  var btns = document.querySelectorAll('.ai23n-add');
  if(!out || !btns.length) return;
  btns.forEach(function(btn){
    btn.addEventListener('click', function(){
      total += Number(btn.getAttribute('data-price')) || 0;
      out.textContent = total.toLocaleString('fr-FR') + ' DZD';
    });
  });
})();`,
      };
    },
  },
];

const SHARED_INNOVATION_CSS = `
.ai23n-innovation-stack{max-width:960px;margin:28px auto;padding:0 20px;display:grid;gap:16px;font-family:system-ui,-apple-system,sans-serif;}
.ai23n-mod{background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:18px;}
.ai23n-mod-head{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;}
.ai23n-code{font-family:monospace;font-size:11px;color:#ff9c78;letter-spacing:0.04em;}
.ai23n-mod h3{font-size:16px;margin:0;color:#f8fafc;}
.ai23n-desc{font-size:13px;color:#94a3b8;margin-bottom:12px;}
.ai23n-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;}
.ai23n-row input,.ai23n-row select{flex:1;min-width:160px;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:#020617;color:#f8fafc;font-size:13px;}
.ai23n-mod button{padding:8px 14px;border:0;border-radius:8px;background:#E95420;color:#fff;font-size:12px;font-weight:600;cursor:pointer;}
.ai23n-output{font-family:monospace;font-size:12px;padding:10px 12px;border-radius:8px;background:#020617;border:1px solid rgba(255,255,255,0.08);color:#86efac;}
`;

export function buildLocalCustomModule(params: {
  promptText: string;
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
}): CustomAiModuleSpec {
  const cleanPrompt = sanitize(
    params.promptText || 'Module IA interactif de simulation commerciale Algérie',
    240,
  );
  const brand = sanitize(params.brandName || 'MCL_MILYES', 64);
  const wilaya = sanitize(params.wilaya || 'Alger', 48);
  const accent = CATEGORY_PROFILES[params.category].accentHex;
  const basePrice = Math.max(100, Math.round(params.priceDzd || 4500));

  return {
    id: `custom-local-${Date.now()}`,
    code: 'IA-CUSTOM-00',
    title: `Module IA Sur-Mesure · ${brand}`,
    summary: `Généré localement pour : ${cleanPrompt}`,
    innovationScore: 92,
    source: 'local',
    htmlSection: `<section class="ai23n-mod" data-ai23n-mod="custom-ai-local" style="border-color:${accent}55;">
  <div class="ai23n-mod-head">
    <span class="ai23n-code">IA-CUSTOM-00 · SYNTHÈSE AI23N</span>
    <h3>Module IA — ${brand} (${sanitize(params.category, 40)})</h3>
  </div>
  <p class="ai23n-desc">${cleanPrompt}</p>
  <div class="ai23n-row">
    <input id="ai23nCustomInput" type="number" min="1" max="500" value="3" aria-label="Volume mensuel" />
    <button type="button" id="ai23nCustomBtn">Simuler ROI (${wilaya})</button>
  </div>
  <div id="ai23nCustomOut" class="ai23n-output">Estimation mensuelle (3 unités) : ${(basePrice * 3).toLocaleString('fr-FR')} DZD</div>
</section>`,
    cssSnippet: '',
    jsSnippet: `(function(){
  var btn = document.getElementById('ai23nCustomBtn');
  var inp = document.getElementById('ai23nCustomInput');
  var out = document.getElementById('ai23nCustomOut');
  if(!btn || !inp || !out) return;
  btn.addEventListener('click', function(){
    var qty = Math.max(1, Math.round(Number(inp.value) || 1));
    var total = qty * ${basePrice};
    out.textContent = 'Estimation (' + qty + ' unité(s)) : ' + total.toLocaleString('fr-FR') + ' DZD · Zone : ${wilaya}';
  });
})();`,
  };
}

export function compileInnovationBundle(params: {
  baseHtml: string;
  selectedModuleIds: string[];
  customModules?: CustomAiModuleSpec[];
  context: InnovationModuleContext;
}): {
  compiledHtml: string;
  injectedSnippet: string;
  activeModules: Ai23nInnovationModule[];
} {
  const activeModules = AI23N_INNOVATION_MODULES.filter((m) =>
    params.selectedModuleIds.includes(m.id),
  );
  const customModules = params.customModules ?? [];

  const blocks = activeModules.map((mod) => mod.renderBlock(params.context));
  const htmlSections = [
    ...blocks.map((b) => b.html),
    ...customModules.map((c) => c.htmlSection),
  ];

  if (htmlSections.length === 0) {
    return {
      compiledHtml: params.baseHtml,
      injectedSnippet: '',
      activeModules: [],
    };
  }

  const cssCombined = [
    SHARED_INNOVATION_CSS,
    ...blocks.map((b) => b.css).filter(Boolean),
    ...customModules.map((c) => c.cssSnippet).filter(Boolean),
  ].join('\n');

  const jsCombined = [
    ...blocks.map((b) => b.js).filter(Boolean),
    ...customModules.map((c) => c.jsSnippet).filter(Boolean),
  ].join('\n');

  const sectionHtml = `<div class="ai23n-innovation-stack" data-ai23n-build="innovation-modules">\n${htmlSections.join('\n')}\n</div>`;
  const styleBlock = `<style data-ai23n-innovation="true">\n${cssCombined}\n</style>`;
  const scriptBlock = jsCombined.trim()
    ? `<script data-ai23n-innovation="true">\n${jsCombined.replace(/<\/script>/gi, '<\\/script>')}\n</script>`
    : '';

  const injectedSnippet = `${styleBlock}\n${sectionHtml}\n${scriptBlock}`;

  let compiledHtml = params.baseHtml;
  if (/<\/head>/i.test(compiledHtml)) {
    compiledHtml = compiledHtml.replace(/<\/head>/i, `${styleBlock}\n</head>`);
  } else {
    compiledHtml = `${styleBlock}\n${compiledHtml}`;
  }

  const bodyAddition = `${sectionHtml}\n${scriptBlock}`;
  if (/<\/body>/i.test(compiledHtml)) {
    compiledHtml = compiledHtml.replace(/<\/body>/i, `${bodyAddition}\n</body>`);
  } else {
    compiledHtml = `${compiledHtml}\n${bodyAddition}`;
  }

  return {
    compiledHtml,
    injectedSnippet,
    activeModules,
  };
}
