/* ==========================================================================
   SMARTHOME BUILDER — Hub & Interactive Mini-House Demo (index.html)
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('hub', false);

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

    livingGlow.setAttribute('fill', livingShouldLight ? 'rgba(251, 191, 36, 0.28)' : 'rgba(251, 191, 36, 0)');
    livingBulb.setAttribute('fill', livingShouldLight ? '#FBBF24' : '#334155');

    cloudGlow.setAttribute('fill', cloudShouldLight ? 'rgba(251, 191, 36, 0.25)' : 'rgba(251, 191, 36, 0)');
    cloudBulb.setAttribute('fill', cloudShouldLight ? '#FBBF24' : (demoState.internet ? '#334155' : '#7F1D1D'));
    cloudLine.setAttribute('stroke', demoState.internet ? '#60A5FA' : '#EF4444');
    cloudLine.setAttribute('opacity', demoState.internet ? '0.85' : '0.9');
    cloudLine.setAttribute('class', cloudShouldLight ? 'svg-flow-forward' : '');

    solar.setAttribute('fill', demoState.night ? '#172536' : '#1D4ED8');
    evBolt.setAttribute('fill', demoState.ev ? '#22C55E' : '#475569');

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

    // Update Hero Start CTA to point to first incomplete game
    const nextGame = SHCore.GAMES_META.find((g) => (st.games[g.id]?.completedLevels.length || 0) < g.totalLevels) || SHCore.GAMES_META[0];
    const startBtn = document.getElementById('btn-start-journey');
    if (startBtn) {
      startBtn.href = `./${nextGame.file}`;
      startBtn.textContent = done === 0 ? 'Start bij Game 01 →' : `Verder met Game ${nextGame.num}: ${nextGame.shortTitle} →`;
    }

    const listEl = document.getElementById('games-ladder-list');
    listEl.innerHTML = SHCore.GAMES_META.map((g) => {
      const gState = st.games[g.id] || { completedLevels: [], stars: 0 };
      const completedCount = gState.completedLevels.length;
      const isComplete = completedCount >= g.totalLevels;

      const starsHtml = [1, 2, 3].map((n) =>
        `<span class="${gState.stars >= n ? 'earned' : ''}">★</span>`
      ).join('');

      const chipsHtml = g.concepts.map((c) => `<span class="concept-chip">${c}</span>`).join('');

      const gameXp = SHCore.getGameXp(g.id);
      const maxGameXp = g.totalLevels * 200;

      return `
        <article class="game-row-card ${isComplete ? 'completed' : ''}" id="card-game-${g.id}">
          <div class="game-level-badge">
            <span class="badge-lvl-word">Game</span>
            <span class="badge-lvl-num">${g.num}</span>
          </div>

          <div>
            <div class="game-card-meta">
              <span class="complexity-tag">${g.complexity}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">${completedCount}/${g.totalLevels} missies · ⚡ ${gameXp}/${maxGameXp} XP</span>
            </div>
            <h3>${g.title}</h3>
            <p>${g.description}</p>
            <div class="concept-chips">${chipsHtml}</div>
          </div>

          <div class="game-card-right">
            <div class="star-display" aria-label="${gState.stars} van 3 sterren">${starsHtml}</div>
            <a href="./${g.file}" class="btn ${isComplete ? '' : 'btn-primary'}" id="play-btn-${g.id}">
              ${completedCount > 0 && !isComplete ? 'Verder spelen →' : (isComplete ? 'Opnieuw spelen' : 'Start Game →')}
            </a>
          </div>
        </article>
      `;
    }).join('');
  }

  const nameInput = document.getElementById('student-name-input');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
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
      const st = SHCore.getState();
      const student = st.studentName || 'Naamloze Student (vul je naam + klas in)';
      const done = SHCore.getTotalCompletedLevels();
      const stars = SHCore.getTotalStars();
      const totalXp = SHCore.getTotalXp();
      const verifyCode = SHCore.getVerificationCode();
      const dateStr = new Date().toLocaleDateString('nl-NL', { day: '2-digit', month: 'long', year: 'numeric' });

      const rowsHtml = SHCore.GAMES_META.map((g) => {
        const gs = st.games[g.id] || { completedLevels: [], stars: 0 };
        const gxp = SHCore.getGameXp(g.id);
        return `
          <div style="display:flex;justify-content:space-between;padding:0.45rem 0;border-bottom:1px solid var(--line-subtle);font-size:0.85rem;">
            <span><strong>Game ${g.num}:</strong> ${g.shortTitle}</span>
            <span class="mono">${gs.completedLevels.length}/${g.totalLevels} · ⚡ ${gxp} XP · ${'★'.repeat(gs.stars)}${'☆'.repeat(3 - gs.stars)}</span>
          </div>
        `;
      }).join('');

      SHCore.showDebriefModal({
        kicker: 'MBO College Westpoort · Smarthome Builder',
        title: `Certificaat: ${SHCore.getRankTitle()}`,
        bodyHtml: `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.9rem;background:var(--bg-surface);border:1px solid var(--line-strong);border-radius:10px;margin-bottom:0.8rem;">
            <div>
              <div style="font-size:0.76rem;color:var(--ink-muted);text-transform:uppercase;font-family:var(--font-mono);">Student · MBO College Westpoort · Code: ${verifyCode}</div>
              <div style="font-size:1.15rem;font-weight:700;color:var(--ink-primary);margin:0.2rem 0 0.45rem;">${student.replace(/[<>&]/g, '')}</div>
              <div style="display:flex;gap:1.1rem;flex-wrap:wrap;font-family:var(--font-mono);font-size:0.79rem;">
                <span>Missies: <strong>${done}/20</strong></span>
                <span>Score: <strong>${totalXp} XP</strong></span>
                <span>Sterren: <strong>${stars}/15</strong></span>
                <span>Datum: ${dateStr}</span>
              </div>
            </div>
            <img src="./assets/mbo-college-westpoort.png" alt="MBO College Westpoort" style="width:62px;height:62px;border-radius:8px;flex-shrink:0;" />
          </div>
          <div>${rowsHtml}</div>
        `,
        lessonHtml: done >= 20
          ? 'Gefeliciteerd! Je hebt alle 5 smarthome-lagen volledig doorgrond: van basis I/O en RF-mesh tot booleaanse logica, race-condition debugging en 3×25A energie-architectuur.'
          : 'Tip voor inleveren bij je docent: voltooi alle 20 missies zonder hints voor maximale XP en de rang "Meester Smarthome Architect", en sla dit bewijs op als PDF.',
        nextLabel: '🖨️ Afdrukken / PDF',
        onNext: () => window.print()
      });
    });
  }

  updateDemoVisuals();
  renderProgressAndLadder();
})();
