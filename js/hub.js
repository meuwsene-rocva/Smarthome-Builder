/* ==========================================================================
   SMARTHOME BUILDER — Hub & Interactive Mini-House Demo (index.html)
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('hub', false);

  /* Mini-blueprint illustraties per game (geanimeerd bij hover op de kaart) */
  const GAME_TILES = {
    sensoren: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <defs><radialGradient id="tg1-glow"><stop offset="0" stop-color="#FEF3C7" stop-opacity="0.9"/><stop offset="1" stop-color="#FBBF24" stop-opacity="0"/></radialGradient></defs>
        <rect x="16" y="24" width="80" height="56" rx="3" fill="#141B22" stroke="#475666" stroke-width="2"/>
        <circle cx="74" cy="46" r="22" fill="url(#tg1-glow)" class="t-glow"/>
        <line x1="74" y1="24" x2="74" y2="36" stroke="#64748B" stroke-width="1.5"/>
        <path d="M67 36 H81 L84 42 H64 Z" fill="#94A3B8"/>
        <circle cx="74" cy="45" r="3.5" fill="#FEF3C7"/>
        <path d="M22 32 a6 6 0 0 1 12 0 Z" fill="#E2E8F0" transform="rotate(180 28 29)"/>
        <path class="t-wave" d="M24 38 Q28 44 32 38 M21 43 Q28 52 35 43" stroke="#2DD4BF" stroke-width="1.8" fill="none"/>
        <rect x="38" y="88" width="36" height="14" rx="2" fill="#24303C" stroke="#64748B"/>
        <circle cx="45" cy="95" r="2" fill="#22C55E" class="t-blink"/><circle cx="52" cy="95" r="2" fill="#FBBF24"/>
        <rect x="58" y="92" width="12" height="6" rx="1" fill="#0E141A"/>
        <path d="M28 80 V95 H38 M74 88 V80" stroke="#2DD4BF" stroke-width="1.5" stroke-dasharray="3 2" fill="none" class="t-flow"/>
      </svg>`,
    protocollen: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <g stroke="#475666" stroke-width="1.6">
          <line x1="56" y1="58" x2="24" y2="34"/><line x1="56" y1="58" x2="88" y2="30"/><line x1="56" y1="58" x2="86" y2="84"/>
          <line x1="24" y1="34" x2="22" y2="86"/><line x1="88" y1="30" x2="56" y2="20"/>
        </g>
        <path d="M56 58 L86 84" stroke="#2DD4BF" stroke-width="2" stroke-dasharray="4 3" class="t-flow"/>
        <path d="M56 58 L24 34 L22 86" stroke="#2DD4BF" stroke-width="2" stroke-dasharray="4 3" fill="none" class="t-flow"/>
        <circle cx="56" cy="58" r="16" fill="none" stroke="#E50124" stroke-width="1.5" opacity="0.5" class="t-ring"/>
        <circle cx="56" cy="58" r="8" fill="#E50124"/>
        <circle cx="24" cy="34" r="6" fill="#2DD4BF"/><circle cx="88" cy="30" r="6" fill="#2DD4BF"/><circle cx="86" cy="84" r="6" fill="#2DD4BF"/>
        <circle cx="22" cy="86" r="5" fill="#141B22" stroke="#FBBF24" stroke-width="2"/><circle cx="56" cy="20" r="5" fill="#141B22" stroke="#FBBF24" stroke-width="2"/>
        <text x="64" y="100" fill="#8A99A8" font-family="JetBrains Mono, monospace" font-size="9">-72dBm</text>
      </svg>`,
    logica: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <line x1="14" y1="44" x2="40" y2="44" stroke="#2DD4BF" stroke-width="2.5"/>
        <line x1="14" y1="70" x2="40" y2="70" stroke="#FBBF24" stroke-width="2.5"/>
        <circle cx="14" cy="44" r="4" fill="#2DD4BF"/><circle cx="14" cy="70" r="4" fill="#FBBF24" class="t-blink"/>
        <path d="M40 32 H58 A25 25 0 0 1 58 82 H40 Z" fill="#141B22" stroke="#F4F1EA" stroke-width="2.5"/>
        <text x="56" y="61" text-anchor="middle" fill="#F4F1EA" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">EN</text>
        <line x1="83" y1="57" x2="98" y2="57" stroke="#22C55E" stroke-width="2.5" stroke-dasharray="4 3" class="t-flow"/>
        <circle cx="100" cy="57" r="5" fill="#22C55E" class="t-glow"/>
        <text x="16" y="98" fill="#8A99A8" font-family="JetBrains Mono, monospace" font-size="9">ALS · DAN</text>
      </svg>`,
    debugger: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <rect x="14" y="18" width="66" height="70" rx="4" fill="#0E141A" stroke="#475666" stroke-width="1.5"/>
        <rect x="22" y="28" width="42" height="4" rx="2" fill="#475666"/>
        <rect x="22" y="38" width="50" height="4" rx="2" fill="#475666"/>
        <rect x="22" y="48" width="36" height="4" rx="2" fill="#EF4444" class="t-blink"/>
        <rect x="22" y="58" width="46" height="4" rx="2" fill="#475666"/>
        <rect x="22" y="68" width="30" height="4" rx="2" fill="#475666"/>
        <circle cx="74" cy="70" r="16" fill="#141B22" fill-opacity="0.8" stroke="#F4F1EA" stroke-width="4"/>
        <line x1="86" y1="82" x2="98" y2="94" stroke="#F4F1EA" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="74" cy="71" rx="5" ry="6.5" fill="#E50124" class="t-bug"/>
        <path d="M69 67 L64 64 M69 72 L63 72 M69 76 L64 79 M79 67 L84 64 M79 72 L85 72 M79 76 L84 79" stroke="#E50124" stroke-width="1.5"/>
      </svg>`,
    energie: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <defs><radialGradient id="tg5-glow"><stop offset="0" stop-color="#FEF3C7" stop-opacity="0.9"/><stop offset="1" stop-color="#FBBF24" stop-opacity="0"/></radialGradient></defs>
        <circle cx="26" cy="26" r="16" fill="url(#tg5-glow)" class="t-glow"/>
        <circle cx="26" cy="26" r="8" fill="#FDE68A"/>
        <polygon points="54,44 76,26 98,44" fill="#141B22" stroke="#475666" stroke-width="2"/>
        <rect x="58" y="44" width="36" height="30" fill="#141B22" stroke="#475666" stroke-width="2"/>
        <path d="M78 50 L71 61 H76 L73 70 L82 58 H77 Z" fill="#FBBF24"/>
        <rect x="18" y="62" width="18" height="32" rx="3" fill="#141B22" stroke="#94A3B8" stroke-width="2"/>
        <rect x="23" y="58" width="8" height="4" rx="1" fill="#94A3B8"/>
        <rect x="21" y="76" width="12" height="15" rx="1" fill="#22C55E" class="t-fill"/>
        <path d="M36 30 Q60 26 66 40" stroke="#FBBF24" stroke-width="2" stroke-dasharray="4 3" fill="none" class="t-flow"/>
        <path d="M36 80 H58" stroke="#22C55E" stroke-width="2" stroke-dasharray="4 3" fill="none" class="t-flow"/>
        <text x="58" y="96" fill="#8A99A8" font-family="JetBrains Mono, monospace" font-size="9">3×25A</text>
      </svg>`,
    ontwerpstudio: `
      <svg viewBox="0 0 112 112" class="tile-svg" aria-hidden="true">
        <rect x="14" y="20" width="84" height="62" rx="4" fill="#101820" stroke="#2DD4BF" stroke-width="1.8"/>
        <line x1="50" y1="20" x2="50" y2="82" stroke="#2DD4BF" stroke-width="1.4" opacity="0.7"/>
        <line x1="14" y1="52" x2="98" y2="52" stroke="#2DD4BF" stroke-width="1.4" opacity="0.7"/>
        <circle cx="32" cy="36" r="6" fill="#FBBF24" opacity="0.85" class="t-glow"/>
        <circle cx="74" cy="36" r="5" fill="#22C55E" class="t-blink"/>
        <rect x="24" y="61" width="16" height="11" rx="2" fill="#E50124"/>
        <path d="M62 68 Q74 58 86 68" stroke="#60A5FA" stroke-width="2" fill="none" class="t-wave"/>
        <path d="M32 66 L32 36 L74 36" stroke="#2DD4BF" stroke-width="1.5" stroke-dasharray="3 2" fill="none" class="t-flow"/>
        <text x="20" y="98" fill="#8A99A8" font-family="JetBrains Mono, monospace" font-size="8.5">EIGEN HUIS</text>
      </svg>`
  };

  const demoState = {
    motion: false,
    night: false,
    internet: true,
    ev: false
  };

  function updateDemoVisuals() {
    const livingShouldLight = demoState.motion && demoState.night;
    const cloudShouldLight = demoState.motion && demoState.night && demoState.internet;

    // Buttons
    const setSwitch = (id, stateId, on, labelOn, labelOff) => {
      const btn = document.getElementById(id);
      const st = document.getElementById(stateId);
      if (btn) btn.classList.toggle('on', on);
      if (st) st.textContent = on ? labelOn : labelOff;
    };

    setSwitch('demo-btn-motion', 'demo-state-motion', demoState.motion, 'JA', 'UIT');
    setSwitch('demo-btn-night', 'demo-state-night', demoState.night, 'DONKER', 'DAG');
    setSwitch('demo-btn-internet', 'demo-state-internet', demoState.internet, 'AAN', 'STORING');
    setSwitch('demo-btn-ev', 'demo-state-ev', demoState.ev, '11 kW', 'UIT');

    // SVG Elements
    const livingGlow = document.getElementById('svg-living-glow');
    const livingBulb = document.getElementById('svg-living-bulb');
    const pirWave = document.getElementById('svg-pir-wave');
    const cloudGlow = document.getElementById('svg-cloud-glow');
    const cloudBulb = document.getElementById('svg-cloud-bulb');
    const cloudLine = document.getElementById('svg-cloud-line');
    const zigbeeLine = document.getElementById('svg-zigbee-line');
    const solar = document.getElementById('svg-solar');
    const evBolt = document.getElementById('svg-ev-bolt');
    const hubLed = document.getElementById('demo-hub-led');
    const statusText = document.getElementById('demo-status-text');
    const powerReadout = document.getElementById('demo-power-readout');
    const explain = document.getElementById('demo-explain');

    pirWave.setAttribute('opacity', demoState.motion ? '1' : '0.18');
    zigbeeLine.setAttribute('opacity', demoState.motion ? '1' : '0.3');
    zigbeeLine.setAttribute('class', livingShouldLight ? 'svg-flow-forward' : '');

    livingGlow.setAttribute('opacity', livingShouldLight ? '0.75' : '0');
    livingBulb.setAttribute('fill', livingShouldLight ? '#FEF3C7' : '#334155');

    cloudGlow.setAttribute('opacity', cloudShouldLight ? '0.7' : '0');
    cloudBulb.setAttribute('fill', cloudShouldLight ? '#FEF3C7' : (demoState.internet ? '#334155' : '#7F1D1D'));
    cloudLine.setAttribute('stroke', demoState.internet ? '#60A5FA' : '#EF4444');
    cloudLine.setAttribute('opacity', demoState.internet ? '0.85' : '0.9');
    cloudLine.setAttribute('class', cloudShouldLight ? 'svg-flow-forward' : '');

    const setOp = (id, v) => { const el = document.getElementById(id); if (el) el.setAttribute('opacity', v); };
    setOp('svg-sky-day', demoState.night ? '0' : '1');
    setOp('svg-stars', demoState.night ? '1' : '0');
    setOp('svg-sun', demoState.night ? '0' : '1');
    setOp('svg-moon', demoState.night ? '1' : '0');
    setOp('svg-person', demoState.motion ? '1' : '0');
    setOp('svg-inet-x', demoState.internet ? '0' : '1');
    setOp('svg-ev-glow', demoState.ev ? '1' : '0');

    solar.setAttribute('opacity', demoState.night ? '0.45' : '1');
    evBolt.setAttribute('fill', demoState.ev ? '#22C55E' : '#475569');
    const evCable = document.getElementById('svg-ev-cable');
    if (evCable) {
      evCable.setAttribute('stroke', demoState.ev ? '#22C55E' : '#64748B');
      evCable.setAttribute('stroke-dasharray', demoState.ev ? '5 3' : '');
      evCable.setAttribute('class', demoState.ev ? 'svg-flow-forward' : '');
    }
    const evSoc = document.getElementById('svg-ev-soc');
    if (evSoc) evSoc.setAttribute('width', demoState.ev ? '38' : '12');

    // Power calculation
    const solarGen = demoState.night ? 0 : -2.8;
    const baseLoad = 0.4 + (livingShouldLight ? 0.05 : 0) + (cloudShouldLight ? 0.05 : 0);
    const evLoad = demoState.ev ? 11.0 : 0;
    const netKw = (baseLoad + evLoad + solarGen).toFixed(1);

    const overloaded = (baseLoad + evLoad) > 11.2 && demoState.night;
    powerReadout.textContent = `${netKw >= 0 ? '+' : ''}${netKw} kW`;
    powerReadout.style.color = overloaded ? '#F87171' : (netKw < 0 ? '#34D399' : '#FBBF24');

    if (!demoState.internet && demoState.motion && demoState.night) {
      hubLed.className = 'led-dot amber';
      statusText.textContent = 'INTERNET STORING · LOKAAL WERKT DOOR';
      explain.textContent = 'Let op! De lokale Zigbee-lamp in de woonkamer brandt direct, maar de Cloud-lamp in de garage weigert dienst zonder internet! (Dit leer je in Game 02 & 04).';
    } else if (demoState.motion && !demoState.night) {
      hubLed.className = 'led-dot green';
      statusText.textContent = 'DAGLICHT GEDETECTEERD (> 450 LUX)';
      explain.textContent = 'Er is wél beweging, maar dankzij de lichtconditie (NIET donker) blijven de lampen overdag slim uit om stroom te besparen! (Game 01 & 03).';
    } else if (demoState.ev && demoState.night) {
      hubLed.className = 'led-dot red';
      statusText.textContent = 'HOOG VERMOGEN OP HOOFDZEKERING!';
      explain.textContent = 'Zon is onder (0 kW opwek) en de 11 kW laadpaal trekt vol vermogen. Als nu ook de kookplaat of warmtepomp aanslaat heb je Load Balancing nodig! (Game 05).';
    } else if (livingShouldLight) {
      hubLed.className = 'led-dot green';
      statusText.textContent = 'AUTOMATISERING ACTIEF (BEWEGING + DONKER)';
      explain.textContent = 'Beweging + Donker = Waar! Zowel de lokale Zigbee-kamer als de Cloud-garage schakelen netjes in. Zet nu eens Internet uit...';
    } else {
      hubLed.className = 'led-dot green';
      statusText.textContent = !demoState.night ? 'ZONNEPANELEN LEVEREN TERUG (-2.4 kW)' : 'SYSTEEM IN RUST · WACHT OP TRIGGER';
      explain.textContent = !demoState.night
        ? 'Overdag wekken de zonnepanelen stroom op. Zet "Beweging" en "Avond / Donker" eens tegelijk aan!'
        : 'Het is donker in huis. Klik op "Beweging" om te zien hoe de sensoren de controller aansturen.';
    }
  }

  ['motion', 'night', 'internet', 'ev'].forEach((key) => {
    const btn = document.getElementById(`demo-btn-${key}`);
    if (btn) {
      btn.addEventListener('click', () => {
        SHCore.SHAudio.click();
        demoState[key] = !demoState[key];
        updateDemoVisuals();
      });
    }
  });

  function renderProgressAndLadder() {
    const st = SHCore.getState();
    const nameInput = document.getElementById('student-name-input');
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = st.studentName || '';
    }

    const done = SHCore.getTotalCompletedLevels();
    const max = SHCore.getMaxLevels();
    const pct = Math.round((done / max) * 100);

    document.getElementById('student-rank-title').textContent = SHCore.getRankTitle();
    document.getElementById('progress-levels-label').textContent = `${done} van ${max} missies voltooid`;
    document.getElementById('progress-pct-label').textContent = `${pct}%`;
    document.getElementById('progress-bar-fill').style.width = `${pct}%`;

    // Update Hero Start CTA to point to first incomplete game (keeping embed mode)
    const embedQsHero = window.location.search.includes('embed=1') ? '?embed=1' : '';
    const nextGame = SHCore.GAMES_META.find((g) => (st.games[g.id]?.completedLevels.length || 0) < g.totalLevels);
    const startBtn = document.getElementById('btn-start-journey');
    if (startBtn) {
      if (!nextGame) {
        startBtn.href = `./games/ontwerpstudio.html${embedQsHero}`;
        startBtn.textContent = '🏡 Alle 6 games voltooid · Naar Ontwerpstudio →';
      } else {
        startBtn.href = `./${nextGame.file}${embedQsHero}`;
        startBtn.textContent = done === 0 ? 'Start bij Game 01 →' : `Verder met Game ${nextGame.num}: ${nextGame.shortTitle} →`;
      }
    }

    const listEl = document.getElementById('games-ladder-list');
    listEl.innerHTML = SHCore.GAMES_META.map((g, gi) => {
      const gState = st.games[g.id] || { completedLevels: [], stars: 0 };
      const completedCount = gState.completedLevels.length;
      const isComplete = completedCount >= g.totalLevels;
      const isNext = !isComplete && g.id === nextGame.id;

      const starsHtml = [1, 2, 3].map((n) =>
        `<span class="${gState.stars >= n ? 'earned' : ''}">★</span>`
      ).join('');

      const chipsHtml = g.concepts.map((c) => `<span class="concept-chip">${c}</span>`).join('');

      const gameXp = SHCore.getGameXp(g.id);
      const maxGameXp = g.totalLevels * 200;

      const pipsHtml = Array.from({ length: g.totalLevels }, (_, i) =>
        `<span class="mission-pip ${gState.completedLevels.includes(i) ? 'done' : ''}" title="Missie ${i + 1}${gState.completedLevels.includes(i) ? ' voltooid' : ''}"></span>`
      ).join('');

      const totalGames = SHCore.GAMES_META.length;
      const meterHtml = Array.from({ length: totalGames }, (_, idx) => {
        const n = idx + 1;
        return `<span class="cx-bar ${n <= gi + 1 ? 'on' : ''}" style="height:${4 + n * 2.1}px"></span>`;
      }).join('');
      const embedQs = window.location.search.includes('embed=1') ? '?embed=1' : '';

      return `
        <article class="game-row-card ${isComplete ? 'completed' : ''} ${isNext ? 'is-next' : ''}" id="card-game-${g.id}">
          <a href="./${g.file}${embedQs}" class="game-tile" aria-label="Open Game ${g.num}: ${g.shortTitle}" tabindex="-1">
            ${GAME_TILES[g.id] || ''}
            <span class="game-tile-num">${g.num}</span>
            ${isComplete ? '<span class="game-tile-done" aria-hidden="true">✓</span>' : ''}
          </a>

          <div>
            <div class="game-card-meta">
              <span class="complexity-tag">${g.complexity}</span>
              <span class="cx-meter" title="Complexiteit ${gi + 1} van ${totalGames}" aria-label="Complexiteit ${gi + 1} van ${totalGames}">${meterHtml}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">⚡ ${gameXp}/${maxGameXp} XP</span>
            </div>
            <h3>${g.title}</h3>
            <p>${g.description}</p>
            <div class="concept-chips">${chipsHtml}</div>
          </div>

          <div class="game-card-right">
            <div class="star-display" aria-label="${gState.stars} van 3 sterren">${starsHtml}</div>
            <div class="mission-pips" aria-label="${completedCount} van ${g.totalLevels} missies">${pipsHtml}<span class="mono">${completedCount}/${g.totalLevels}</span></div>
            <a href="./${g.file}${embedQs}" class="btn ${isComplete ? '' : 'btn-primary'}" id="play-btn-${g.id}">
              ${completedCount > 0 && !isComplete ? 'Verder spelen →' : (isComplete ? 'Opnieuw spelen' : 'Start Game →')}
            </a>
          </div>
        </article>
      `;
    }).join('');
  }

  let nameSaveTimer = null;
  const nameInput = document.getElementById('student-name-input');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      const val = e.target.value;
      if (nameSaveTimer) clearTimeout(nameSaveTimer);
      nameSaveTimer = setTimeout(() => SHCore.setStudentName(val), 180);
    });
    nameInput.addEventListener('blur', (e) => {
      if (nameSaveTimer) { clearTimeout(nameSaveTimer); nameSaveTimer = null; }
      SHCore.setStudentName(e.target.value);
    });
  }

  const resetBtn = document.getElementById('btn-reset-progress');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (window.confirm('Weet je zeker dat je alle behaalde levels, XP en sterren wilt wissen?')) {
        SHCore.resetAllProgress();
        renderProgressAndLadder();
      }
    });
  }

  const certBtn = document.getElementById('btn-open-certificate');
  if (certBtn) {
    certBtn.addEventListener('click', () => {
      SHCore.SHAudio.click();
      if (nameInput) SHCore.setStudentName(nameInput.value);
      const st = SHCore.getState();
      const student = st.studentName || 'Naamloze Student (vul je naam + klas in)';
      const done = SHCore.getTotalCompletedLevels();
      const maxLvls = SHCore.getMaxLevels();
      const stars = SHCore.getTotalStars();
      const maxStars = SHCore.getMaxStars();
      const totalXp = SHCore.getTotalXp();
      const verifyCode = SHCore.getVerificationCode();
      const dateStr = new Date().toLocaleDateString('nl-NL', { day: '2-digit', month: 'long', year: 'numeric' });

      const safeName = student.replace(/[<>&"]/g, '');
      const rowsHtml = SHCore.GAMES_META.map((g) => {
        const gs = st.games[g.id] || { completedLevels: [], stars: 0 };
        const gxp = SHCore.getGameXp(g.id);
        const pips = Array.from({ length: g.totalLevels }, (_, i) =>
          `<span class="mission-pip ${gs.completedLevels.includes(i) ? 'done' : ''}"></span>`).join('');
        return `
          <tr>
            <td><span class="cert-num">${g.num}</span>${g.shortTitle}</td>
            <td><span class="mission-pips">${pips}</span></td>
            <td class="mono">${gxp} XP</td>
            <td class="cert-stars">${'★'.repeat(gs.stars)}<span>${'★'.repeat(3 - gs.stars)}</span></td>
          </tr>`;
      }).join('');

      SHCore.showDebriefModal({
        kicker: 'MBO College Westpoort · Smarthome Builder',
        title: 'Voortgangsbewijs Domotica',
        bodyHtml: `
          <div class="cert-sheet" id="cert-sheet">
            <div class="cert-head">
              <img src="./assets/mbo-college-westpoort.png" alt="MBO College Westpoort" width="52" height="52" decoding="async" class="cert-logo" />
              <div>
                <div class="cert-org">MBO College Westpoort · Domotica Lab</div>
                <div class="cert-type">Voortgangsbewijs Smarthome Builder</div>
              </div>
              <div class="cert-code mono">${verifyCode}</div>
            </div>
            <p class="cert-intro">Hierbij wordt verklaard dat</p>
            <div class="cert-name">${safeName}</div>
            <p class="cert-intro">de rang <strong>${SHCore.getRankTitle()}</strong> heeft behaald in de interactieve smarthome-leerlijn.</p>
            <div class="cert-stats">
              <div><span class="cert-stat-val">${done}<small>/${maxLvls}</small></span><span class="cert-stat-lbl">Missies</span></div>
              <div><span class="cert-stat-val">${totalXp}</span><span class="cert-stat-lbl">XP Score</span></div>
              <div><span class="cert-stat-val">${stars}<small>/${maxStars}</small></span><span class="cert-stat-lbl">Sterren</span></div>
            </div>
            <table class="cert-table">
              <thead><tr><th>Game</th><th>Missies</th><th>XP</th><th>Sterren</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <div class="cert-foot">
              <div><span class="cert-line"></span>Datum: ${dateStr}</div>
              <div><span class="cert-line"></span>Paraaf docent</div>
            </div>
          </div>
        `,
        lessonHtml: done >= maxLvls
          ? 'Gefeliciteerd! Je hebt alle 6 smarthome-games volledig voltooid: van sensoren, RF-mesh, logica, debugging en 3×25A energiebeheer tot het volledig ontwerpen van vier eigen slimme woningen.'
          : `Tip voor inleveren bij je docent: voltooi alle ${maxLvls} missies zonder hints voor maximale XP en de rang "Meester Smarthome Architect", en sla dit bewijs op als PDF.`,
        nextLabel: '🖨️ Afdrukken / PDF',
        onNext: () => window.print()
      });
    });
  }

  window.addEventListener('storage', () => {
    renderProgressAndLadder();
  });

  updateDemoVisuals();
  renderProgressAndLadder();
})();
