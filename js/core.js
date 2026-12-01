/* ==========================================================================
   SMARTHOME BUILDER — Core State, Audio Synthesizer & Shared UI
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'smarthome_builder_progress_v1';

  const GAMES_META = [
    {
      id: 'sensoren',
      num: '01',
      navTitle: 'Sensoren',
      shortTitle: 'Sensoren',
      title: 'De Slimme Kamer: Sensoren & Actuatoren',
      complexity: 'Niveau 1 · Basis I/O',
      file: 'games/sensoren.html',
      totalLevels: 4,
      description: 'Leer het verschil tussen meten (sensoren) en schakelen (actuatoren). Koppel de juiste input en drempelwaarde aan de juiste output in vier kamers.',
      concepts: ['Sensor vs Actuator', 'Analoog & Digitaal', 'Drempelwaarden (Lux, °C, %RV, CO₂)', 'Controller I/O']
    },
    {
      id: 'protocollen',
      num: '02',
      navTitle: 'Mesh',
      shortTitle: 'Mesh & Signaal',
      title: 'Signaal & Mesh: De Protocollen-Puzzel',
      complexity: 'Niveau 2 · Netwerk & RF',
      file: 'games/protocollen.html',
      totalLevels: 4,
      description: 'Waarom kan niet alles op Wi-Fi? Bouw een stabiel netwerk door betonnen muren heen met Zigbee/Thread mesh-routers, Wi-Fi, BLE en PoE zonder lege batterijen.',
      concepts: ['Wi-Fi vs Zigbee/Thread vs PoE', 'Mesh Routers (230V) vs End-Devices', 'Muurdemping (dBm)', '2.4 GHz Interferentie']
    },
    {
      id: 'logica',
      num: '03',
      navTitle: 'Logica',
      shortTitle: 'Logica Lab',
      title: 'Logica Lab: Triggers, Condities & Timers',
      complexity: 'Niveau 3 · Automatisering',
      file: 'games/logica.html',
      totalLevels: 4,
      description: 'Een simpele "ALS beweging DAN licht aan" faalt zodra iemand stilzit op de bank. Bouw waterdichte regels met EN/OF/NIET-poorten, nalooptijden en hysterese.',
      concepts: ['Trigger (Event) vs Conditie (State)', 'EN / OF / NIET Logica', 'Nalooptijd (Delay)', 'Hysterese & Anti-klapperen']
    },
    {
      id: 'debugger',
      num: '04',
      navTitle: 'Bug Jager',
      shortTitle: 'Bug Jager',
      title: 'Bug Jager: Chaos in het Smarthome',
      complexity: 'Niveau 4 · Systeemstoringen',
      file: 'games/debugger.html',
      totalLevels: 4,
      description: 'Lampen knipperen als een disco, verwarming en airco vechten tegen elkaar en de cloud ligt plat. Speur in de Event-Bus naar race conditions en ontwerp-fouten.',
      concepts: ['Infinite Loops & Race Conditions', 'Cloud vs Lokaal (Latency/Outage)', 'Slimme Lamp achter Domme Schakelaar', 'Deadband / Conflicten']
    },
    {
      id: 'energie',
      num: '05',
      navTitle: 'Energie',
      shortTitle: 'Energie Architect',
      title: 'Meesterproef: De 3×25A Energie Architect',
      complexity: 'Niveau 5 · Systeemintegratie',
      file: 'games/energie.html',
      totalLevels: 4,
      description: 'Voorkom dat om 18:00 de hoofdzekering klapt! Regisseer zonnepanelen, warmtepomp, EV-laadpaal, thuisbatterij en dynamische stroomprijzen via de P1-meter.',
      concepts: ['Dynamic Load Balancing (P1)', 'Hoofdzekering & Piekbelasting', 'Zelfconsumptie & Thuisbatterij', 'Fail-safe Prioriteiten']
    },
    {
      id: 'ontwerpstudio',
      num: '06',
      navTitle: 'Eigen Huis',
      shortTitle: 'Eigen Huis',
      title: 'Ontwerpstudio: Kies Je Woning & Maak Alles Smart',
      complexity: 'Niveau 6 · Vrije Ontwerpstudio',
      file: 'games/ontwerpstudio.html',
      totalLevels: 4,
      description: 'Kies een Stads-Appartement, Eengezinswoning, Vrijstaande Villa of Luxe Mansion en richt elke kamer zelf slim in met verlichting, klimaat, beveiliging, mesh, audio en energie!',
      concepts: ['Appartement t/m Mansion', '26+ Slimme Apparaten', 'Live Scène-Simulator', 'Vrije Sandbox & Budget']
    }
  ];

  function defaultState() {
    const games = {};
    GAMES_META.forEach((g) => {
      games[g.id] = {
        completedLevels: [],
        stars: 0,
        levelScores: {}
      };
    });
    return {
      studentName: '',
      soundMuted: false,
      games
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      base.studentName = typeof parsed.studentName === 'string' ? parsed.studentName : '';
      base.soundMuted = Boolean(parsed.soundMuted);
      if (parsed.games && typeof parsed.games === 'object') {
        GAMES_META.forEach((g) => {
          const saved = parsed.games[g.id];
          if (saved) {
            base.games[g.id] = {
              completedLevels: Array.isArray(saved.completedLevels) ? saved.completedLevels : [],
              stars: Number(saved.stars) || 0,
              levelScores: (saved.levelScores && typeof saved.levelScores === 'object') ? saved.levelScores : {}
            };
          }
        });
      }
      return base;
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors in private browsing
    }
  }

  let state = loadState();

  /* --------------------------------------------------------------------------
     Web Audio Synthesizer (Tactile Hardware & Relay Sounds — Zero Assets)
     -------------------------------------------------------------------------- */
  let audioCtx = null;

  function getAudioCtx() {
    if (state.soundMuted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  let lastClickSoundAt = 0;

  function scheduleTone(ctx, type, startTime, duration, setupFn) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    setupFn(osc, gain);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch (_) { /* ignore */ }
    };
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  const SHAudio = {
    click() {
      const perfNow = performance.now();
      if (perfNow - lastClickSoundAt < 25) return;
      lastClickSoundAt = perfNow;
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      scheduleTone(ctx, 'triangle', now, 0.045, (osc, gain) => {
        osc.frequency.setValueAtTime(950, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      });
    },

    connect() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [520, 780].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        scheduleTone(ctx, 'sine', t, 0.1, (osc, gain) => {
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.1, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        });
      });
    },

    success() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const t = now + idx * 0.075;
        scheduleTone(ctx, 'triangle', t, 0.3, (osc, gain) => {
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.13, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        });
      });
    },

    error() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      scheduleTone(ctx, 'sawtooth', now, 0.26, (osc, gain) => {
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(135, now + 0.22);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      });
    },

    trip() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      scheduleTone(ctx, 'square', now, 0.42, (osc, gain) => {
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.38);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      });
    }
  };

  /* --------------------------------------------------------------------------
     Progress Calculation & API
     -------------------------------------------------------------------------- */
  function getTotalStars() {
    return GAMES_META.reduce((sum, g) => sum + (state.games[g.id]?.stars || 0), 0);
  }

  function getTotalCompletedLevels() {
    return GAMES_META.reduce((sum, g) => sum + (state.games[g.id]?.completedLevels.length || 0), 0);
  }

  function getMaxLevels() {
    return GAMES_META.reduce((sum, g) => sum + g.totalLevels, 0);
  }

  function getMaxStars() {
    return GAMES_META.length * 3;
  }

  function getRankTitle() {
    const done = getTotalCompletedLevels();
    if (done >= 24) return 'Meester Smarthome Architect';
    if (done >= 20) return 'Hoofd Domotica Architect';
    if (done >= 15) return 'Senior Domotica Engineer';
    if (done >= 10) return 'Systeem Integrator';
    if (done >= 5) return 'Netwerk & Sensor Monteur';
    if (done >= 1) return 'Junior Installateur';
    return 'Leerling Installateur';
  }

  function getGameXp(gameId) {
    const gs = state.games[gameId];
    if (!gs) return 0;
    const scores = gs.levelScores || {};
    let sum = 0;
    gs.completedLevels.forEach((lvlIdx) => {
      sum += Number(scores[lvlIdx]) || 150;
    });
    return sum;
  }

  function getTotalXp() {
    state = loadState();
    return GAMES_META.reduce((sum, g) => sum + getGameXp(g.id), 0);
  }

  function getVerificationCode() {
    state = loadState();
    const raw = `${state.studentName || 'anon'}|${getTotalCompletedLevels()}|${getTotalStars()}|${getTotalXp()}|MCW2026`;
    let hash = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
    return `MCW-${hex.slice(0, 4)}-${getTotalCompletedLevels().toString().padStart(2, '0')}`;
  }

  function showXpToast(text) {
    const existing = document.getElementById('sh-xp-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'sh-xp-toast';
    toast.className = 'xp-toast';
    toast.innerHTML = `<span style="color:#FBBF24;">⚡</span><span>${text}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 3200);
  }

  function completeLevel(gameId, levelIndex, hintOrOpts) {
    state = loadState();
    const gState = state.games[gameId];
    if (!gState) return;

    const opts = typeof hintOrOpts === 'object' && hintOrOpts !== null
      ? hintOrOpts
      : { hintUsed: Boolean(hintOrOpts), bonus: false };

    const wasAlreadyDone = gState.completedLevels.includes(levelIndex);
    if (!wasAlreadyDone) {
      gState.completedLevels.push(levelIndex);
      gState.completedLevels.sort((a, b) => a - b);
    }

    // Calculate XP for this mission (100 base + 50 no-hint + 50 efficiency/first-try bonus = max 200 XP)
    const earnedXp = 100 + (opts.hintUsed ? 0 : 50) + (opts.bonus ? 50 : 0);
    const prevXp = Number(gState.levelScores?.[levelIndex]) || 0;
    if (!gState.levelScores) gState.levelScores = {};
    if (earnedXp > prevXp) {
      gState.levelScores[levelIndex] = earnedXp;
    }

    const meta = GAMES_META.find((m) => m.id === gameId);
    const ratio = gState.completedLevels.length / (meta ? meta.totalLevels : 4);
    let earnedStars = 0;
    if (ratio >= 1) earnedStars = opts.hintUsed ? 2 : 3;
    else if (ratio >= 0.5) earnedStars = 2;
    else if (ratio > 0) earnedStars = 1;

    if (earnedStars > gState.stars) {
      gState.stars = earnedStars;
    }
    saveState(state);
    SHAudio.success();
    updateTopbarStats();

    const delta = earnedXp - prevXp;
    if (!wasAlreadyDone || delta > 0) {
      showXpToast(`+${!wasAlreadyDone ? earnedXp : delta} XP verdiend! (${getRankTitle()})`);
      celebrate(ratio >= 1 && !wasAlreadyDone ? 70 : 42);
    }
  }

  /* Lichte confetti-/vonkenregen bij een geslaagde missie */
  function celebrate(count) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (_) { /* ignore */ }
    const colors = ['#E50124', '#FBBF24', '#2DD4BF', '#22C55E', '#F4F1EA', '#60A5FA'];
    const layer = document.createElement('div');
    layer.className = 'sh-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    const n = Math.max(12, Math.min(90, Number(count) || 40));
    let html = '';
    for (let i = 0; i < n; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI; // omhoog-gerichte waaier
      const dist = 160 + Math.random() * 260;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist * 0.9;
      const rot = Math.round(Math.random() * 720 - 360);
      const delay = Math.round(Math.random() * 120);
      const w = 5 + Math.round(Math.random() * 6);
      const h = Math.random() > 0.5 ? w : Math.round(w * 0.45);
      html += `<i style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--rot:${rot}deg;width:${w}px;height:${h}px;background:${colors[i % colors.length]};animation-delay:${delay}ms"></i>`;
    }
    layer.innerHTML = html;
    document.body.appendChild(layer);
    setTimeout(() => { if (layer.parentNode) layer.remove(); }, 1900);
  }

  /* Auto-hoogte voor iframe-embeds (gebruikt echte body-hoogte zodat inkrimpen ook werkt) */
  function initEmbedResize() {
    let inFrame = false;
    try { inFrame = window.self !== window.top; } catch (_) { inFrame = true; }
    if (!inFrame || !window.parent) return;
    let lastH = 0;
    let queued = false;
    const post = () => {
      queued = false;
      const h = Math.ceil(document.body.getBoundingClientRect().height + 8);
      if (h < 120 || Math.abs(h - lastH) < 4) return;
      lastH = h;
      try {
        window.parent.postMessage({ type: 'sh-resize', height: h, page: window.location.pathname.split('/').pop() || 'index.html' }, '*');
      } catch (_) { /* ignore */ }
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(post);
    };
    if ('ResizeObserver' in window) {
      new ResizeObserver(queue).observe(document.body);
    }
    window.addEventListener('load', queue);
    window.addEventListener('resize', queue);
    setTimeout(queue, 250);
  }

  /* Bepaal startmissie: eerst URL (?missie=1..4 of ?level=1..4), anders eerste onvoltooide missie */
  function getInitialLevelIndex(gameId, totalLevels) {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('missie') || params.get('level') || params.get('opdracht');
      if (raw !== null && raw !== '') {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed)) {
          return Math.max(0, Math.min(totalLevels - 1, parsed >= 1 ? parsed - 1 : 0));
        }
      }
    } catch (_) { /* ignore */ }
    const gs = loadState().games[gameId];
    if (gs && Array.isArray(gs.completedLevels)) {
      for (let i = 0; i < totalLevels; i++) {
        if (!gs.completedLevels.includes(i)) return i;
      }
    }
    return 0;
  }

  /* Universele toetsenbord-sneltoetsen voor alle 6 games (1-4 = missie, H = hint, Ctrl+Enter = testen) */
  function bindKeyboardShortcuts(handlers) {
    document.addEventListener('keydown', (e) => {
      const modal = document.getElementById('sh-global-modal');
      if (modal && modal.classList.contains('open')) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && handlers.onPrimary) {
        e.preventDefault();
        handlers.onPrimary();
        return;
      }

      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;

      if (e.key >= '1' && e.key <= '4' && handlers.onLevel) {
        const idx = Number(e.key) - 1;
        handlers.onLevel(idx);
      } else if ((e.key === 'h' || e.key === 'H') && handlers.onHint) {
        e.preventDefault();
        handlers.onHint();
      }
    });
  }

  /* Toegankelijke feedback-weergave die automatisch zichtbaar in beeld scrollt binnen iframes */
  function notifyFeedback(el, type, html) {
    if (!el) return;
    if (!el.hasAttribute('role')) {
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
    }
    if (!html) {
      el.className = 'feedback-banner';
      el.innerHTML = '';
      return;
    }
    el.className = `feedback-banner visible ${type}`;
    el.innerHTML = html;
    requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > window.innerHeight || rect.top < 0) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function setStudentName(name) {
    state = loadState();
    state.studentName = String(name || '').trim().slice(0, 48);
    saveState(state);
  }

  function toggleMute() {
    state = loadState();
    state.soundMuted = !state.soundMuted;
    saveState(state);
    if (!state.soundMuted) SHAudio.click();
    return state.soundMuted;
  }

  function resetAllProgress() {
    state = defaultState();
    saveState(state);
    updateTopbarStats();
  }

  /* --------------------------------------------------------------------------
     Shared Topbar & Modals
     -------------------------------------------------------------------------- */
  function renderTopbar(activeGameId, isSubfolder) {
    const host = document.getElementById('topbar-host');
    if (!host) return;
    state = loadState();

    const isEmbedded = (function () {
      try {
        return window.self !== window.top || window.location.search.includes('embed=1');
      } catch (_) {
        return true;
      }
    })();

    if (isEmbedded) {
      document.body.classList.add('is-embedded');
      initEmbedResize();
    }

    const querySuffix = window.location.search.includes('embed=1') ? '?embed=1' : '';
    const prefix = isSubfolder ? '../' : './';
    const navItemsHtml = GAMES_META.map((g) => {
      const gState = state.games[g.id];
      const isDone = gState && gState.completedLevels.length >= g.totalLevels;
      const isActive = g.id === activeGameId;
      const href = prefix + g.file + querySuffix;
      return `
        <a href="${href}" class="nav-step ${isActive ? 'active' : ''}" id="nav-game-${g.id}" title="Game ${g.num}: ${g.title}">
          <span class="step-num">${g.num}</span>
          <span>${g.navTitle || g.shortTitle}</span>
          ${isDone ? '<span class="step-done-dot" title="Voltooid"></span>' : ''}
        </a>
      `;
    }).join('');

    host.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <a href="${prefix}index.html${querySuffix}" class="brand-link" id="brand-home-link">
            <img src="${prefix}assets/mbo-college-westpoort.png" alt="MBO College Westpoort" width="38" height="38" decoding="async" class="brand-logo-img" />
            <span>
              Smarthome Builder
              <span class="brand-sub">MBO College Westpoort · Domotica Lab</span>
            </span>
          </a>

          <nav class="game-nav-strip" aria-label="Games navigatie">
            <a href="${prefix}index.html${querySuffix}" class="nav-step ${activeGameId === 'hub' ? 'active' : ''}" id="nav-hub">
              Leerpad
            </a>
            ${navItemsHtml}
          </nav>

          <div class="topbar-controls">
            <div class="xp-readout" id="topbar-xp-readout" title="XP Score, Sterren & Missies">
              <span style="color:var(--accent-orange);">⚡</span>
              <span id="topbar-xp-val">${getTotalXp()} XP</span>
              <span style="opacity:0.35">|</span>
              <span class="xp-stars">★</span>
              <span id="topbar-stars-val">${getTotalStars()}/${getMaxStars()}</span>
              <span style="opacity:0.35">|</span>
              <span id="topbar-levels-val">${getTotalCompletedLevels()}/${getMaxLevels()}</span>
            </div>
            <button type="button" class="btn btn-icon" id="btn-sound-toggle" title="Geluid aan/uit" aria-label="Geluid aan of uit zetten">
              ${state.soundMuted ? '🔇' : '🔊'}
            </button>
            <button type="button" class="btn btn-icon" id="btn-fullscreen-toggle" title="Volledig scherm / nieuw tabblad" aria-label="Volledig scherm">
              ⛶
            </button>
          </div>
        </div>
      </header>
    `;

    const soundBtn = document.getElementById('btn-sound-toggle');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const muted = toggleMute();
        soundBtn.textContent = muted ? '🔇' : '🔊';
      });
    }

    const fsBtn = document.getElementById('btn-fullscreen-toggle');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        SHAudio.click();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {
            window.open(window.location.href.replace('?embed=1', ''), '_blank', 'noopener');
          });
        } else {
          window.open(window.location.href.replace('?embed=1', ''), '_blank', 'noopener');
        }
      });
    }
  }

  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === STORAGE_KEY) {
      state = loadState();
      updateTopbarStats();
      const soundBtn = document.getElementById('btn-sound-toggle');
      if (soundBtn) soundBtn.textContent = state.soundMuted ? '🔇' : '🔊';
    }
  });

  function updateTopbarStats() {
    const xpEl = document.getElementById('topbar-xp-val');
    const starsEl = document.getElementById('topbar-stars-val');
    const levelsEl = document.getElementById('topbar-levels-val');
    if (xpEl) xpEl.textContent = `${getTotalXp()} XP`;
    if (starsEl) starsEl.textContent = `${getTotalStars()}/${getMaxStars()}`;
    if (levelsEl) levelsEl.textContent = `${getTotalCompletedLevels()}/${getMaxLevels()}`;
  }

  let lastFocusedEl = null;

  function closeModal(backdrop) {
    if (!backdrop) return;
    backdrop.classList.remove('open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      const target = lastFocusedEl;
      lastFocusedEl = null;
      setTimeout(() => target.focus(), 20);
    }
  }

  function ensureModalHost() {
    let backdrop = document.getElementById('sh-global-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sh-global-modal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) {
          closeModal(backdrop);
        }
      });
    }
    return backdrop;
  }

  function showDebriefModal(opts) {
    lastFocusedEl = document.activeElement;
    const backdrop = ensureModalHost();
    backdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-kicker">${opts.kicker || 'Missie Geslaagd'}</div>
        <h2>${opts.title}</h2>
        <div style="font-size:0.94rem;color:var(--ink-secondary);">${opts.bodyHtml || ''}</div>
        ${opts.lessonHtml ? `<div class="modal-lesson-box"><strong>💡 Wat je hier leert over smarthome-complexiteit:</strong><br>${opts.lessonHtml}</div>` : ''}
        <div class="modal-actions">
          <button type="button" class="btn" id="modal-btn-close">Sluiten</button>
          ${opts.nextLabel ? `<button type="button" class="btn btn-primary" id="modal-btn-next">${opts.nextLabel}</button>` : ''}
        </div>
      </div>
    `;
    backdrop.classList.add('open');

    document.getElementById('modal-btn-close').addEventListener('click', () => {
      SHAudio.click();
      closeModal(backdrop);
    });

    const nextBtn = document.getElementById('modal-btn-next');
    if (nextBtn && opts.onNext) {
      nextBtn.addEventListener('click', () => {
        SHAudio.click();
        backdrop.classList.remove('open');
        lastFocusedEl = null;
        opts.onNext();
      });
      setTimeout(() => nextBtn.focus(), 40);
    }
  }

  function showTheoryModal(title, items) {
    SHAudio.click();
    lastFocusedEl = document.activeElement;
    const backdrop = ensureModalHost();
    const listHtml = items.map((item) => `
      <div class="theory-item">
        <h4>${item.term}</h4>
        <p>${item.desc}</p>
      </div>
    `).join('');

    backdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-kicker">Spiekbriefje & Vakbegrippen</div>
        <h2>${title}</h2>
        <div class="theory-grid">${listHtml}</div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" id="modal-theory-ok">Begrepen</button>
        </div>
      </div>
    `;
    backdrop.classList.add('open');
    const okBtn = document.getElementById('modal-theory-ok');
    okBtn.addEventListener('click', () => {
      SHAudio.click();
      closeModal(backdrop);
    });
    setTimeout(() => okBtn.focus(), 40);
  }

  window.SHCore = {
    GAMES_META,
    SHAudio,
    getState: () => loadState(),
    completeLevel,
    setStudentName,
    resetAllProgress,
    getTotalStars,
    getMaxStars,
    getTotalXp,
    getGameXp,
    getVerificationCode,
    getTotalCompletedLevels,
    getMaxLevels,
    getRankTitle,
    getInitialLevelIndex,
    bindKeyboardShortcuts,
    notifyFeedback,
    renderTopbar,
    showDebriefModal,
    showTheoryModal,
    celebrate
  };
})();
