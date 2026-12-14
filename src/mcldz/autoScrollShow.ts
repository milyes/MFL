/**
 * MCL_MILYES · AutoScroll Show Engine
 * Moteur de défilement automatique cinématique pour les aperçus de sites web,
 * les présentations clients DZ, les démos interactives et les exports HTML5/BIN.
 */

export interface AutoScrollOptions {
  speed?: number; // Vitesse en pixels par frame (ex: 1.2 = normal, 2.4 = rapide)
  pauseBottomMs?: number; // Temps de pause en bas de page avant remontée (ms)
  pauseTopMs?: number; // Temps de pause en haut avant nouvelle descente (ms)
  enableFloatingButton?: boolean; // Bouton flottant [🎬 AutoScroll Show] sur la page
  accentColor?: string; // Couleur d'accent du widget
}

export const DEFAULT_AUTOSCROLL_OPTIONS: Required<AutoScrollOptions> = {
  speed: 1.4,
  pauseBottomMs: 2000,
  pauseTopMs: 1500,
  enableFloatingButton: true,
  accentColor: '#E95420',
};

/**
 * Script Vanilla JS auto-exécutable injecté dans les documents HTML générés
 * et dans les prévisualisations d'iframes.
 */
export function getAutoScrollShowScript(options?: AutoScrollOptions): string {
  const merged = { ...DEFAULT_AUTOSCROLL_OPTIONS, ...options };
  const safeSpeed = Math.max(0.2, Math.min(10, merged.speed));
  const safeBottom = Math.max(500, merged.pauseBottomMs);
  const safeTop = Math.max(500, merged.pauseTopMs);
  const safeAccent = merged.accentColor;
  const showBtn = merged.enableFloatingButton;

  return `<!-- MCL_MILYES: AUTOSCROLL SHOW RUNTIME -->
<script id="mcl-autoscroll-show-engine">
(function() {
  if (window.__MCL_AUTOSCROLL_SHOW_LOADED__) return;
  window.__MCL_AUTOSCROLL_SHOW_LOADED__ = true;

  var isRunning = false;
  var speedMultiplier = 1.0;
  var baseSpeed = ${safeSpeed};
  var direction = 1; // 1 = descente, -1 = remontée
  var pauseUntil = 0;
  var rafId = null;
  var pauseBottomMs = ${safeBottom};
  var pauseTopMs = ${safeTop};
  var showFloatingBtn = ${showBtn};

  function getEffectiveSpeed() {
    return baseSpeed * speedMultiplier;
  }

  function emitState() {
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var currentY = window.scrollY || window.pageYOffset || 0;
    var progress = Math.min(100, Math.max(0, Math.round((currentY / maxScroll) * 100)));
    var state = {
      type: 'AUTOSCROLL_SHOW_STATE',
      active: isRunning,
      direction: direction === 1 ? 'down' : 'up',
      speedMultiplier: speedMultiplier,
      effectiveSpeed: getEffectiveSpeed(),
      progress: progress,
      scrollY: currentY,
      maxScroll: maxScroll
    };

    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(state, '*');
      } catch (err) {}
    }

    updateFloatingButtonUi(state);
  }

  function updateFloatingButtonUi(state) {
    var btn = document.getElementById('mcl-autoscroll-btn');
    var badge = document.getElementById('mcl-autoscroll-badge');
    if (!btn) return;
    if (state.active) {
      btn.style.background = '#0F172A';
      btn.style.color = '#FF9C78';
      btn.style.boxShadow = '0 0 16px rgba(233,84,32,0.6), 0 4px 12px rgba(0,0,0,0.5)';
      if (badge) {
        badge.textContent = (state.direction === 'down' ? '↓ ' : '↑ ') + state.progress + '%';
        badge.style.display = 'inline-block';
      }
    } else {
      btn.style.background = 'rgba(15, 23, 42, 0.9)';
      btn.style.color = '#FFFFFF';
      btn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
      if (badge) {
        badge.style.display = 'none';
      }
    }
  }

  function tick(timestamp) {
    if (!isRunning) return;

    if (timestamp < pauseUntil) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScroll <= 5) {
      // Pas assez de contenu pour défiler
      rafId = requestAnimationFrame(tick);
      return;
    }

    var step = getEffectiveSpeed();
    window.scrollBy(0, direction * step);

    var currentY = window.scrollY || window.pageYOffset || 0;

    if (direction === 1 && currentY >= maxScroll - 2) {
      direction = -1;
      pauseUntil = timestamp + pauseBottomMs;
      emitState();
    } else if (direction === -1 && currentY <= 2) {
      direction = 1;
      pauseUntil = timestamp + pauseTopMs;
      emitState();
    }

    // Émettre l'état périodiquement
    if (Math.random() < 0.1) {
      emitState();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start(mult) {
    if (mult && typeof mult === 'number') speedMultiplier = mult;
    isRunning = true;
    pauseUntil = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
    emitState();
  }

  function pause() {
    isRunning = false;
    cancelAnimationFrame(rafId);
    emitState();
  }

  function toggle(mult) {
    if (isRunning) pause();
    else start(mult);
  }

  function setSpeed(mult) {
    if (typeof mult === 'number' && mult > 0) {
      speedMultiplier = mult;
      emitState();
    }
  }

  function scrollToTop() {
    pause();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    direction = 1;
    setTimeout(emitState, 300);
  }

  function scrollToBottom() {
    pause();
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll, behavior: 'smooth' });
    direction = -1;
    setTimeout(emitState, 300);
  }

  // Écouteur de commandes envoyées par la fenêtre parente (React)
  window.addEventListener('message', function(event) {
    var data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type !== 'AUTOSCROLL_SHOW_CMD') return;

    switch (data.cmd) {
      case 'start':
        start(data.speedMultiplier);
        break;
      case 'pause':
      case 'stop':
        pause();
        break;
      case 'toggle':
        toggle(data.speedMultiplier);
        break;
      case 'speed':
        setSpeed(data.speedMultiplier);
        break;
      case 'top':
        scrollToTop();
        break;
      case 'bottom':
        scrollToBottom();
        break;
      case 'query':
        emitState();
        break;
    }
  });

  // Interface programmable globale
  window.__MCL_AUTOSCROLL_SHOW__ = {
    start: start,
    pause: pause,
    toggle: toggle,
    setSpeed: setSpeed,
    scrollToTop: scrollToTop,
    scrollToBottom: scrollToBottom,
    isRunning: function() { return isRunning; },
    getState: function() {
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var currentY = window.scrollY || 0;
      return {
        active: isRunning,
        direction: direction === 1 ? 'down' : 'up',
        speedMultiplier: speedMultiplier,
        progress: Math.min(100, Math.round((currentY / maxScroll) * 100))
      };
    }
  };

  // Insertion du bouton flottant élégant si autorisé
  if (showFloatingBtn) {
    function initFloatingButton() {
      if (document.getElementById('mcl-autoscroll-btn')) return;
      var container = document.createElement('div');
      container.id = 'mcl-autoscroll-container';
      container.style.position = 'fixed';
      container.style.bottom = '18px';
      container.style.right = '18px';
      container.style.zIndex = '999999';
      container.style.fontFamily = 'system-ui, -apple-system, sans-serif';

      var btn = document.createElement('button');
      btn.id = 'mcl-autoscroll-btn';
      btn.type = 'button';
      btn.title = 'Activer/Désactiver le défilement automatique (AutoScroll Show)';
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.gap = '8px';
      btn.style.padding = '8px 14px';
      btn.style.borderRadius = '9999px';
      btn.style.border = '1px solid rgba(255, 255, 255, 0.2)';
      btn.style.background = 'rgba(15, 23, 42, 0.9)';
      btn.style.color = '#FFFFFF';
      btn.style.fontSize = '12px';
      btn.style.fontWeight = '600';
      btn.style.cursor = 'pointer';
      btn.style.backdropFilter = 'blur(8px)';
      btn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
      btn.style.transition = 'all 0.2s ease';

      var iconSpan = document.createElement('span');
      iconSpan.textContent = '🎬';

      var labelSpan = document.createElement('span');
      labelSpan.textContent = 'AutoScroll Show';

      var badgeSpan = document.createElement('span');
      badgeSpan.id = 'mcl-autoscroll-badge';
      badgeSpan.style.display = 'none';
      badgeSpan.style.background = '${safeAccent}';
      badgeSpan.style.color = '#FFFFFF';
      badgeSpan.style.padding = '2px 6px';
      badgeSpan.style.borderRadius = '9999px';
      badgeSpan.style.fontSize = '10px';
      badgeSpan.style.fontWeight = '700';

      btn.appendChild(iconSpan);
      btn.appendChild(labelSpan);
      btn.appendChild(badgeSpan);

      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      });

      container.appendChild(btn);
      document.body.appendChild(container);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initFloatingButton);
    } else {
      initFloatingButton();
    }
  }

  // Notifier la fenêtre parente que le runtime AutoScroll Show est prêt
  setTimeout(emitState, 150);
})();
</script>`;
}

/**
 * Injecte le script AutoScroll Show dans un document HTML5.
 * Ne modifie pas le document s'il est déjà injecté.
 */
export function injectAutoScrollShowScript(
  html: string,
  options?: AutoScrollOptions,
): string {
  if (!html || typeof html !== 'string') return html;
  if (html.includes('id="mcl-autoscroll-show-engine"')) {
    return html;
  }

  const script = getAutoScrollShowScript(options);

  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${script}\n</body>`);
  }
  if (/<\/html>/i.test(html)) {
    return html.replace(/<\/html>/i, `${script}\n</html>`);
  }

  return `${html}\n${script}`;
}
