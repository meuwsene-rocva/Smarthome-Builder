/* ==========================================================================
   GAME 05: DE 3x25A ENERGIE ARCHITECT — HEMS, Load Balancing & Fail-Safe
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('energie', true);

  const DAYS = [
    {
      id: 0,
      title: 'DAG 1 · RIJTJESHUIS OP 1×35A (MAX 8.0 kW)',
      breakerMaxKw: 8.0,
      maxAllowedCost: 14.0,
      evPresentDaytime: false,
      hasBattery: false,
      hasP1FaultAtNight: false,
      mission: 'Dit oudere rijtjeshuis heeft een 1×35A hoofdzekering (maximaal 8,0 kW totaal!) en krijgt vandaag voor het eerst een 7,4 kW laadpaal. De auto komt om 16:00 thuis met 30% accu en moet om 08:00 op minstens 80% staan, zonder dat tijdens het koken de hoofdzekering klapt!',
      hint: 'Als de auto om 16:00 vol op 7,4 kW laadt terwijl de inductiekookplaat (5,2 kW piek) aanstaat, zit je op 12,6 kW > 8,0 kW! Zet P1 Dynamic Load Balancing AAN en kies Direct of Slim Nachtladen (niet "Alleen Zonnestroom", want de auto is overdag op kantoor!).',
      lesson: 'Een standaard 1-fase (1×35A = 8 kW) of 3-fasen (3×25A = 17,2 kW) aansluiting is nooit ontworpen voor koken + warmtepomp + elektrisch laden tegelijk. Met <strong>Dynamic Load Balancing via de P1-poort</strong> van de slimme meter meet de laadpaal elke seconde hoeveel ruimte er nog over is op de hoofdzekering.',
      evMaxKw: 7.4,
      blocks: [
        { time: '08:00–12:00', label: 'Ochtend (Auto op werk)', price: 0.25, pvKw: 1.2, housePeakKw: 1.5, houseAvgKw: 0.6, coldFactor: 0.5 },
        { time: '12:00–16:00', label: 'Middag (Auto op werk)', price: 0.20, pvKw: 2.0, housePeakKw: 1.2, houseAvgKw: 0.5, coldFactor: 0.4 },
        { time: '16:00–20:00', label: 'Avondspits! Koken + Auto thuis', price: 0.38, pvKw: 0.2, housePeakKw: 5.4, houseAvgKw: 1.8, coldFactor: 0.7 },
        { time: '20:00–00:00', label: 'Avond op de bank', price: 0.26, pvKw: 0.0, housePeakKw: 1.4, houseAvgKw: 0.7, coldFactor: 0.7 },
        { time: '00:00–04:00', label: 'Nachtrust (Daltarief)', price: 0.15, pvKw: 0.0, housePeakKw: 0.5, houseAvgKw: 0.3, coldFactor: 0.8 },
        { time: '04:00–08:00', label: 'Vroege ochtend (Vertrek 08:00)', price: 0.18, pvKw: 0.2, housePeakKw: 1.8, houseAvgKw: 0.6, coldFactor: 0.8 }
      ]
    },
    {
      id: 1,
      title: 'DAG 2 · IJZIGE WINTERAVOND OP 3×25A (KOSTEN < €17,50)',
      breakerMaxKw: 17.2,
      maxAllowedCost: 17.5,
      evPresentDaytime: false,
      hasBattery: false,
      hasP1FaultAtNight: false,
      mission: 'Het vriest -6 °C! Je hebt een 3×25A aansluiting (max 17,2 kW), een zware Warmtepomp, een 11 kW EV-lader én dynamische uurtarieven die om 18:00 naar €0,55/kWh schieten! Houd het huis ≥ 20 °C, laad de auto naar ≥ 80%, houd de zekering heel én houd de dagkosten onder €17,50!',
      hint: '1) Zet P1 Load Balancing AAN. 2) Zet de EV-lader op "Slim Nachtladen (00:00–08:00 à €0,12/kWh)" i.p.v. om 17:30 op €0,55/kWh! 3) Zet de Warmtepomp op "Slim Voorverwarmen" zodat hij de peperdure avondpiek ontziet zonder dat het koud wordt.',
      lesson: 'Met <strong>dynamische energieprijzen</strong> en thermische massa (vloerverwarming / buffervat) wordt een smarthome een economische regisseur: je verschuift zware verbruikers (<em>Load Shifting</em>) weg van de overbelaste avondspits (17:00–20:00) naar uren met veel wind- of zonnestroom.',
      evMaxKw: 11.0,
      blocks: [
        { time: '08:00–12:00', label: 'Vriesochtend', price: 0.28, pvKw: 0.8, housePeakKw: 2.5, houseAvgKw: 0.9, coldFactor: 1.3 },
        { time: '12:00–16:00', label: 'Winterzonnetje (Goedkoop uur)', price: 0.15, pvKw: 2.2, housePeakKw: 2.0, houseAvgKw: 0.7, coldFactor: 1.1 },
        { time: '16:00–20:00', label: 'Avondpiek (€0,55/kWh!) + Inductie', price: 0.55, pvKw: 0.0, housePeakKw: 7.2, houseAvgKw: 2.1, coldFactor: 1.5 },
        { time: '20:00–00:00', label: 'Koude avond', price: 0.30, pvKw: 0.0, housePeakKw: 2.2, houseAvgKw: 0.9, coldFactor: 1.4 },
        { time: '00:00–04:00', label: 'Harde wind op zee (€0,11/kWh!)', price: 0.11, pvKw: 0.0, housePeakKw: 0.8, houseAvgKw: 0.4, coldFactor: 1.5 },
        { time: '04:00–08:00', label: 'Ochtend dal (€0,13/kWh)', price: 0.13, pvKw: 0.0, housePeakKw: 2.4, houseAvgKw: 0.8, coldFactor: 1.5 }
      ]
    },
    {
      id: 2,
      title: 'DAG 3 · NEGATIEVE STROOMPRIJS (-€0,12) & THUISBATTERIJ',
      breakerMaxKw: 8.0,
      maxAllowedCost: 3.20,
      evPresentDaytime: true,
      hasBattery: true,
      hasP1FaultAtNight: false,
      mission: 'Zonnige zondag! De auto staat de hele dag thuis op een 8,0 kW aansluiting én er ligt 9,5 kW aan zonnepanelen op het dak! Tussen 12:00 en 16:00 is de stroomprijs NEGATIEF (-€0,12/kWh: terugleveren kost boete én laat boven 8,0 kW de hoofdzekering in achteruit-richting klappen!). Haal ≥ 80% EV, ≥ 20 °C én kosten onder €3,20!',
      hint: 'Omdat de auto vandaag overdag thuis staat: 1) Zet EV op "Zonnestroom & Goedkope uren". 2) Zet de 10 kWh Thuisbatterij op "Slim Laden op Zon-overschot & Ontladen in Avondpiek" (met aftoppen bij vol net!). 3) Zet Warmtepomp op Voorverwarmen overdag.',
      lesson: 'Netcongestie werkt <strong>twee kanten op</strong>! Op zonnige middagen kan een groot zonnedak méér stroom terugleveren dan de hoofdzekering of wijktransformator aankan, terwijl je bij negatieve prijzen moet bijbetalen voor teruglevering. Eigen opslag (EV + Thuisbatterij + Warmwaterboiler + Curtailment) houdt de stroom nuttig achter de meter.',
      evMaxKw: 7.4,
      blocks: [
        { time: '08:00–12:00', label: 'Zonnige zondagochtend (Auto thuis)', price: 0.08, pvKw: 5.2, housePeakKw: 1.8, houseAvgKw: 0.8, coldFactor: 0.6 },
        { time: '12:00–16:00', label: 'NEGATIEVE PRIJS (-€0,12) · 9.5 kW ZON!', price: -0.12, pvKw: 9.5, housePeakKw: 1.2, houseAvgKw: 0.6, coldFactor: 0.4 },
        { time: '16:00–20:00', label: 'Zon zakt, dure avondpiek (€0,46/kWh)', price: 0.46, pvKw: 0.8, housePeakKw: 5.0, houseAvgKw: 1.8, coldFactor: 0.7 },
        { time: '20:00–00:00', label: 'Avond (€0,34/kWh)', price: 0.34, pvKw: 0.0, housePeakKw: 1.6, houseAvgKw: 0.8, coldFactor: 0.7 },
        { time: '00:00–04:00', label: 'Lentenacht', price: 0.19, pvKw: 0.0, housePeakKw: 0.6, houseAvgKw: 0.3, coldFactor: 0.8 },
        { time: '04:00–08:00', label: 'Maandagochtend vertrek', price: 0.22, pvKw: 1.0, housePeakKw: 2.0, houseAvgKw: 0.7, coldFactor: 0.7 }
      ]
    },
    {
      id: 3,
      title: 'DAG 4 · MEESTERPROEF: STORMNACHT + P1-KABELBREUK!',
      breakerMaxKw: 17.2,
      maxAllowedCost: 8.50,
      evPresentDaytime: false,
      hasBattery: true,
      hasP1FaultAtNight: true,
      mission: 'DE MEESTERPROEF! 3×25A aansluiting (17,2 kW). Om 00:00 valt door een defecte connector het P1-meetsignaal naar de laadpaal weg, precies terwijl boiler + warmtepomp samen 11,5 kW pieken! Houd de zekering heel, zorg dat de auto tóch om 08:00 op ≥ 80% staat, kamer ≥ 20 °C én dagkosten onder €8,50!',
      hint: 'Als de laadpaal bij P1-uitval op 11 kW blijft doorladen: 11,5 + 11 = 22,5 kW → ZEKERING KLAPT! Als hij naar 0 kW stopt is de auto om 08:00 leeg! Kies bij P1 Fail-Safe "Veilige Noodstroom (4,2 kW / 3×6A)" en combineer met Slim Nachtladen, Voorverwarmen en Slimme Thuisbatterij!',
      lesson: 'Een échte systeemarchitect ontwerpt altijd voor het moment dat een sensor of verbinding faalt (<strong>Fail-Safe Engineering</strong>). In echte EV-laadpalen stel je daarom een <em>Safe Current (bijv. 6A)</em> in: valt de P1-meter uit, dan zakt de lader automatisch terug naar een veilige waarde waarmee de hoofdzekering heel blijft maar de auto tóch oplaadt.',
      evMaxKw: 11.0,
      blocks: [
        { time: '08:00–12:00', label: 'Herfstochtend (Auto op werk)', price: 0.24, pvKw: 2.4, housePeakKw: 2.0, houseAvgKw: 0.8, coldFactor: 1.0 },
        { time: '12:00–16:00', label: 'Opklaringen + Goedkoop tarief', price: 0.12, pvKw: 4.5, housePeakKw: 1.8, houseAvgKw: 0.7, coldFactor: 0.9 },
        { time: '16:00–20:00', label: 'Stormavond (€0,52/kWh) · Auto thuis', price: 0.52, pvKw: 0.0, housePeakKw: 6.8, houseAvgKw: 2.0, coldFactor: 1.3 },
        { time: '20:00–00:00', label: 'Winderige avond (€0,25/kWh)', price: 0.25, pvKw: 0.0, housePeakKw: 2.2, houseAvgKw: 0.9, coldFactor: 1.2 },
        { time: '00:00–04:00', label: '⚠ P1-SIGNAAL UITVAL + BOILERPIEKEN (€0,09)', price: 0.09, pvKw: 0.0, housePeakKw: 7.5, houseAvgKw: 1.4, coldFactor: 1.4, p1Broken: true },
        { time: '04:00–08:00', label: '⚠ P1 NOG STEEDS OFFLINE (€0,10)', price: 0.10, pvKw: 0.2, housePeakKw: 6.2, houseAvgKw: 1.1, coldFactor: 1.3, p1Broken: true }
      ]
    }
  ];

  let currentDayIdx = SHCore.getInitialLevelIndex('energie', DAYS.length);
  let policies = {};
  let simTimer = null;
  let isRunning = false;
  let hintUsedThisLevel = false;

  function initDefaultPolicies() {
    policies = {
      loadBalancing: 'off',
      evSchedule: 'immediate',
      hpMode: 'standard',
      batteryMode: 'off',
      p1FailSafe: 'full_11kw'
    };
  }

  function renderTabs() {
    const st = SHCore.getState().games.energie;
    const container = document.getElementById('g5-level-tabs');
    container.innerHTML = DAYS.map((d, idx) => {
      const done = st.completedLevels.includes(idx);
      return `
        <button type="button" class="level-tab ${idx === currentDayIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-idx="${idx}">
          <span>Dag ${idx + 1}</span>
          ${done ? '<span class="check">✓</span>' : ''}
        </button>
      `;
    }).join('');

    container.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isRunning) stopSim();
        SHCore.SHAudio.click();
        currentDayIdx = Number(btn.dataset.idx);
        hintUsedThisLevel = false;
        loadDay();
      });
    });
  }

  function renderPoliciesForm() {
    const day = DAYS[currentDayIdx];
    const host = document.getElementById('g5-policies-form');

    const batteryHtml = day.hasBattery ? `
      <div class="policy-box">
        <label class="policy-title" for="pol-batt">4. Thuisbatterij (10 kWh) & Zon-Overschot</label>
        <select class="hw-select" id="pol-batt">
          <option value="off" ${policies.batteryMode === 'off' ? 'selected' : ''}>Uit (Zon-overschot blind terugleveren aan net)</option>
          <option value="smart_self" ${policies.batteryMode === 'smart_self' ? 'selected' : ''}>Slim: Laad op zon, ontlaad in piek + top negatief af</option>
        </select>
      </div>
    ` : '';

    const failSafeHtml = day.hasP1FaultAtNight ? `
      <div class="policy-box" style="border-color:#F59E0B;background:var(--signal-amber-soft);">
        <label class="policy-title" for="pol-failsafe" style="color:#78350F;">5. Hardware Fail-Safe bij P1-Signaalverlies</label>
        <select class="hw-select" id="pol-failsafe">
          <option value="full_11kw" ${policies.p1FailSafe === 'full_11kw' ? 'selected' : ''}>Geen limiet: blijf vol op 11 kW doorladen</option>
          <option value="stop_0kw" ${policies.p1FailSafe === 'stop_0kw' ? 'selected' : ''}>Hard uitschakelen: stop laden volledig (0 kW)</option>
          <option value="safe_4kw" ${policies.p1FailSafe === 'safe_4kw' ? 'selected' : ''}>Fail-Safe Current: veilige noodstroom 4,2 kW (3×6A)</option>
        </select>
      </div>
    ` : '';

    host.innerHTML = `
      <div class="policy-box">
        <label class="policy-title" for="pol-lb">1. P1 Slimme Meter Dynamic Load Balancing</label>
        <select class="hw-select" id="pol-lb">
          <option value="off" ${policies.loadBalancing === 'off' ? 'selected' : ''}>Uitgeschakeld (Altijd blind op vol vermogen)</option>
          <option value="p1_active" ${policies.loadBalancing === 'p1_active' ? 'selected' : ''}>Actief (Bewaak zekering via P1 en knijp EV bij piek)</option>
        </select>
      </div>

      <div class="policy-box">
        <label class="policy-title" for="pol-ev">2. Laadstrategie Elektrische Auto (Start 30%, doel ≥ 80%)</label>
        <select class="hw-select" id="pol-ev">
          <option value="immediate" ${policies.evSchedule === 'immediate' ? 'selected' : ''}>Direct laden zodra ingeplugd (ook in dure avondspits)</option>
          <option value="smart_cheap" ${policies.evSchedule === 'smart_cheap' ? 'selected' : ''}>Slim laden op Zon-overschot &amp; daluren (&lt; €0,22/kWh)</option>
          <option value="solar_only" ${policies.evSchedule === 'solar_only' ? 'selected' : ''}>Uitsluitend op eigen zonnestroom laden</option>
        </select>
      </div>

      <div class="policy-box">
        <label class="policy-title" for="pol-hp">3. Warmtepomp &amp; Warmwaterboiler Sturing</label>
        <select class="hw-select" id="pol-hp">
          <option value="standard" ${policies.hpMode === 'standard' ? 'selected' : ''}>Standaard (Draait vol mee tijdens 18:00 kookspits)</option>
          <option value="preheat" ${policies.hpMode === 'preheat' ? 'selected' : ''}>Slim Voorverwarmen (Buffer opwarmen op zon &amp; daluren)</option>
          <option value="eco_off" ${policies.hpMode === 'eco_off' ? 'selected' : ''}>Bespaarstand: zet verwarming helemaal UIT</option>
        </select>
      </div>

      ${batteryHtml}
      ${failSafeHtml}
    `;

    document.getElementById('pol-lb').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      policies.loadBalancing = e.target.value;
      if (!userPickedPreview) previewBlockIdx = 2;
      if (!isRunning) previewDayBlock(previewBlockIdx);
    });
    document.getElementById('pol-ev').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      policies.evSchedule = e.target.value;
      if (!userPickedPreview) previewBlockIdx = 2;
      if (!isRunning) previewDayBlock(previewBlockIdx);
    });
    document.getElementById('pol-hp').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      policies.hpMode = e.target.value;
      if (!userPickedPreview) previewBlockIdx = 2;
      if (!isRunning) previewDayBlock(previewBlockIdx);
    });
    const battSel = document.getElementById('pol-batt');
    if (battSel) {
      battSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        policies.batteryMode = e.target.value;
        if (!userPickedPreview) previewBlockIdx = 1;
        if (!isRunning) previewDayBlock(previewBlockIdx);
      });
    }
    const fsSel = document.getElementById('pol-failsafe');
    if (fsSel) {
      fsSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        policies.p1FailSafe = e.target.value;
        if (!userPickedPreview) previewBlockIdx = 4;
        if (!isRunning) previewDayBlock(previewBlockIdx);
      });
    }
  }

  function renderKpis(stateSnap, day) {
    document.getElementById('g5-kpis').innerHTML = `
      <div class="ems-kpi">
        <span class="ems-kpi-label">Hoofdzekering</span>
        <span class="ems-kpi-val" style="color:${stateSnap.tripped ? '#F87171' : '#34D399'}">${stateSnap.tripped ? '💥 GEKLAPT!' : `HEEL (≤${day.breakerMaxKw}kW)`}</span>
      </div>
      <div class="ems-kpi">
        <span class="ems-kpi-label">Auto Accu (Doel ≥80%)</span>
        <span class="ems-kpi-val" style="color:${stateSnap.evSoc >= 80 ? '#34D399' : '#FBBF24'}">${Math.round(stateSnap.evSoc)}%</span>
      </div>
      <div class="ems-kpi">
        <span class="ems-kpi-label">Kamer Temp (≥19.5°C)</span>
        <span class="ems-kpi-val" style="color:${stateSnap.roomTemp < 19.5 ? '#F87171' : '#F8FAFC'}">${stateSnap.roomTemp.toFixed(1)} °C</span>
      </div>
      <div class="ems-kpi">
        <span class="ems-kpi-label">Dagkosten (≤€${day.maxAllowedCost.toFixed(2)})</span>
        <span class="ems-kpi-val" style="color:${stateSnap.cost > day.maxAllowedCost ? '#F87171' : '#34D399'}">€${stateSnap.cost.toFixed(2)}</span>
      </div>
      ${day.hasBattery ? `
      <div class="ems-kpi">
        <span class="ems-kpi-label">Thuisbatterij</span>
        <span class="ems-kpi-val">${Math.round(stateSnap.battKwh * 10)}% (${stateSnap.battKwh.toFixed(1)} kWh)</span>
      </div>` : ''}
    `;

    const pct = Math.min(100, Math.round((Math.abs(stateSnap.currentPeakKw) / day.breakerMaxKw) * 100));
    const fill = document.getElementById('g5-breaker-fill');
    fill.style.width = `${pct}%`;
    fill.style.background = stateSnap.tripped || Math.abs(stateSnap.currentPeakKw) > day.breakerMaxKw
      ? '#EF4444'
      : (pct > 82 ? '#FBBF24' : '#22C55E');

    document.getElementById('g5-breaker-label').textContent =
      `PIEK OP HOOFDZEKERING: ${stateSnap.currentPeakKw >= 0 ? '+' : ''}${stateSnap.currentPeakKw.toFixed(1)} kW (${pct}%)`;
    document.getElementById('g5-breaker-max').textContent = `LIMIET: ±${day.breakerMaxKw.toFixed(1)} kW`;
  }

  let fastSimG5 = false;
  let previewBlockIdx = 2; // Standaard proefweergave op de kritieke 16:00-20:00 avondspits
  let userPickedPreview = false;

  /* ---------- Presentatie-helpers (alleen rendering, geen simulatielogica) ---------- */
  const G5_MONO = "'JetBrains Mono', ui-monospace, monospace";
  const G5C = {
    chassis: '#181F26', deep: '#11171D', well: '#0D1217', line: '#2C3947', ink: '#E2E8F0',
    muted: '#8B9AA8', dim: '#475569', crimson: '#E50124', paper: '#F4F1EA',
    amber: '#FBBF24', teal: '#2DD4BF', green: '#22C55E', blue: '#60A5FA', red: '#EF4444', heat: '#F87171'
  };
  const g5Clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function g5Text(x, y, str, o = {}) {
    return `<text x="${x}" y="${y}" font-family="${G5_MONO}" font-size="${o.size || 9}" fill="${o.fill || G5C.ink}"` +
      `${o.weight ? ` font-weight="${o.weight}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}` +
      `${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}>${str}</text>`;
  }

  function renderTariffStrip(day, activeIdx, isSimMode) {
    const strip = document.getElementById('g5-tariff-strip');
    if (!strip) return;
    const maxPos = Math.max(0.01, ...day.blocks.map((b) => Math.max(0, b.price)));
    const maxNeg = Math.max(0, ...day.blocks.map((b) => Math.max(0, -b.price)));
    const span = maxPos + maxNeg;
    const zeroPct = (maxNeg / span) * 100;
    strip.innerHTML = day.blocks.map((b, idx) => {
      const tone = b.price < 0 ? 'neg' : (b.price >= 0.35 ? 'high' : (b.price <= 0.18 ? 'low' : 'mid'));
      const hPct = (Math.abs(b.price) / span) * 100;
      const barStyle = b.price >= 0
        ? `bottom:${zeroPct}%;height:${Math.max(4, hPct)}%;`
        : `top:${100 - zeroPct}%;height:${Math.max(4, hPct)}%;`;
      const state = idx === activeIdx ? 'active' : (isSimMode && activeIdx >= 0 && idx < activeIdx ? 'past' : '');
      return `
        <div class="tariff-slot ${state}" data-bidx="${idx}" role="button" tabindex="0" title="${b.label} — klik om dit tijdvak te inspecteren">
          <div class="ts-time">${b.time.replace(/:00/g, '')}u</div>
          <div class="ts-bar">
            ${maxNeg > 0 ? `<i class="ts-zero" style="bottom:${zeroPct}%;"></i>` : ''}
            <span class="ts-fill ${tone}" style="${barStyle}"></span>
          </div>
          <div class="ts-price ${tone}">€${b.price.toFixed(2)}</div>
          <div class="ts-pv"><span class="ts-sun ${b.pvKw > 0 ? 'on' : ''}"></span>${b.pvKw.toFixed(1)} kW</div>
        </div>
      `;
    }).join('');

    strip.querySelectorAll('.tariff-slot').forEach((slot) => {
      const pick = () => {
        if (isRunning) return;
        SHCore.SHAudio.click();
        userPickedPreview = true;
        previewDayBlock(Number(slot.getAttribute('data-bidx')));
      };
      slot.addEventListener('click', pick);
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      });
    });
  }

  /* --- Iconen (40×68 icon-well, middelpunt cx/cy) --- */
  function g5IconSolar(cx, cy, on) {
    const sun = on ? G5C.amber : G5C.dim;
    const rays = on ? Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return `<line x1="${(cx + 9 + Math.cos(a) * 8).toFixed(1)}" y1="${(cy - 18 + Math.sin(a) * 8).toFixed(1)}" x2="${(cx + 9 + Math.cos(a) * 11).toFixed(1)}" y2="${(cy - 18 + Math.sin(a) * 11).toFixed(1)}" stroke="${G5C.amber}" stroke-width="1.4" stroke-linecap="round"/>`;
    }).join('') : '';
    const panelStroke = on ? G5C.blue : G5C.dim;
    let cells = '';
    [1 / 3, 2 / 3].forEach((t) => {
      cells += `<line x1="${cx - 17 + 30 * t}" y1="${cy + 12}" x2="${cx - 11 + 18 * t}" y2="${cy - 6}" stroke="${panelStroke}" stroke-width="0.8" opacity="0.7"/>`;
    });
    cells += `<line x1="${cx - 14}" y1="${cy + 3}" x2="${cx + 10}" y2="${cy + 3}" stroke="${panelStroke}" stroke-width="0.8" opacity="0.7"/>`;
    return `
      <g class="${on ? 'g5-sun-spin' : ''}" style="transform-origin:${cx + 9}px ${cy - 18}px">${rays}</g>
      <circle cx="${cx + 9}" cy="${cy - 18}" r="5.5" fill="${sun}"/>
      <polygon points="${cx - 17},${cy + 12} ${cx + 13},${cy + 12} ${cx + 7},${cy - 6} ${cx - 11},${cy - 6}" fill="#17283A" stroke="${panelStroke}" stroke-width="1.3" stroke-linejoin="round"/>
      ${cells}
      <line x1="${cx - 2}" y1="${cy + 12}" x2="${cx - 2}" y2="${cy + 22}" stroke="#94A3B8" stroke-width="1.6"/>
      <line x1="${cx - 10}" y1="${cy + 22.5}" x2="${cx + 6}" y2="${cy + 22.5}" stroke="#94A3B8" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }

  function g5IconPylon(cx, cy, color) {
    return `
      <path d="M${cx - 11},${cy + 24} L${cx - 3},${cy - 22} L${cx + 3},${cy - 22} L${cx + 11},${cy + 24}
               M${cx - 15},${cy - 13} L${cx + 15},${cy - 13} M${cx - 11},${cy - 3} L${cx + 11},${cy - 3}
               M${cx - 6},${cy - 3} L${cx + 8},${cy + 10} M${cx + 6},${cy - 3} L${cx - 8},${cy + 10}
               M${cx - 8},${cy + 10} L${cx + 10},${cy + 24} M${cx + 8},${cy + 10} L${cx - 10},${cy + 24}
               M${cx - 3},${cy - 13} L${cx + 3},${cy - 3} M${cx + 3},${cy - 13} L${cx - 3},${cy - 3}"
            fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${cx - 15}" cy="${cy - 11}" r="1.8" fill="${color}"/>
      <circle cx="${cx + 15}" cy="${cy - 11}" r="1.8" fill="${color}"/>
      <circle cx="${cx - 11}" cy="${cy - 1}" r="1.6" fill="${color}"/>
      <circle cx="${cx + 11}" cy="${cy - 1}" r="1.6" fill="${color}"/>
    `;
  }

  function g5IconBattery(cx, cy, present, pct, charging) {
    if (!present) {
      return `
        <rect x="${cx - 10}" y="${cy - 20}" width="20" height="44" rx="3.5" fill="none" stroke="${G5C.dim}" stroke-width="1.3" stroke-dasharray="3 3"/>
        <rect x="${cx - 5}" y="${cy - 24}" width="10" height="4" rx="1" fill="${G5C.dim}"/>
        <line x1="${cx - 6}" y1="${cy + 8}" x2="${cx + 6}" y2="${cy - 4}" stroke="${G5C.dim}" stroke-width="1.3"/>
      `;
    }
    const fh = 40 * g5Clamp(pct, 0, 1);
    const col = pct >= 0.5 ? G5C.green : (pct >= 0.2 ? G5C.amber : G5C.red);
    return `
      <rect x="${cx - 5}" y="${cy - 24}" width="10" height="4" rx="1" fill="#94A3B8"/>
      <rect x="${cx - 10}" y="${cy - 20}" width="20" height="44" rx="3.5" fill="${G5C.deep}" stroke="#94A3B8" stroke-width="1.3"/>
      <rect x="${cx - 7}" y="${(cy + 21 - fh).toFixed(1)}" width="14" height="${fh.toFixed(1)}" rx="1.5" fill="${col}"/>
      <line x1="${cx - 8}" y1="${cy - 8}" x2="${cx + 8}" y2="${cy - 8}" stroke="${G5C.deep}" stroke-width="1.2"/>
      <line x1="${cx - 8}" y1="${cy + 2}" x2="${cx + 8}" y2="${cy + 2}" stroke="${G5C.deep}" stroke-width="1.2"/>
      <line x1="${cx - 8}" y1="${cy + 12}" x2="${cx + 8}" y2="${cy + 12}" stroke="${G5C.deep}" stroke-width="1.2"/>
      ${charging ? `<path class="g5-pulse" d="M${cx + 1},${cy - 15} L${cx - 5},${cy + 2} L${cx},${cy + 2} L${cx - 2},${cy + 15} L${cx + 5},${cy - 3} L${cx},${cy - 3} Z" fill="${G5C.paper}" stroke="${G5C.deep}" stroke-width="0.8"/>` : ''}
    `;
  }

  function g5IconHouse(cx, cy, cooking) {
    return `
      <rect x="${cx + 7}" y="${cy - 16}" width="4" height="9" fill="#2A3542"/>
      ${cooking ? `<path class="g5-steam" d="M${cx + 9},${cy - 19} q -3,-4 0,-7 q 3,-3 0,-7" fill="none" stroke="#94A3B8" stroke-width="1.2" stroke-linecap="round"/>` : ''}
      <rect x="${cx - 13}" y="${cy - 3}" width="26" height="25" fill="#1B242D" stroke="${G5C.ink}" stroke-width="1.2"/>
      <path d="M${cx - 17},${cy - 1} L${cx},${cy - 17} L${cx + 17},${cy - 1}" fill="none" stroke="${G5C.ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="${cx - 10}" y="${cy + 1}" width="7" height="7" rx="1" fill="${G5C.amber}" opacity="0.85"/>
      <rect x="${cx + 3}" y="${cy + 1}" width="7" height="7" rx="1" fill="${cooking ? G5C.amber : '#334155'}"/>
      <rect x="${cx - 4}" y="${cy + 11}" width="8" height="11" rx="1" fill="${G5C.deep}"/>
    `;
  }

  function g5IconHeatPump(cx, cy, running, temp) {
    const fx = cx - 6;
    const fy = cy + 1;
    const bladeCol = running ? G5C.heat : G5C.dim;
    const blades = [0, 120, 240].map((a) =>
      `<ellipse cx="${fx}" cy="${fy - 4.6}" rx="2.3" ry="4.4" fill="${bladeCol}" transform="rotate(${a} ${fx} ${fy})"/>`
    ).join('');
    const frac = g5Clamp((temp - 16) / 8, 0.08, 1);
    const tCol = temp < 19.5 ? G5C.blue : G5C.green;
    const fh = 26 * frac;
    return `
      <rect x="${cx - 19}" y="${cy - 13}" width="26" height="28" rx="3" fill="#1B242D" stroke="#94A3B8" stroke-width="1.2"/>
      <circle cx="${fx}" cy="${fy}" r="9.5" fill="${G5C.deep}" stroke="#334155" stroke-width="1"/>
      <g class="${running ? 'g5-spin' : ''}" style="transform-origin:${fx}px ${fy}px">${blades}</g>
      <circle cx="${fx}" cy="${fy}" r="1.7" fill="#94A3B8"/>
      <line x1="${cx - 16}" y1="${cy + 15}" x2="${cx - 16}" y2="${cy + 19}" stroke="#94A3B8" stroke-width="1.4"/>
      <line x1="${cx + 4}" y1="${cy + 15}" x2="${cx + 4}" y2="${cy + 19}" stroke="#94A3B8" stroke-width="1.4"/>
      <rect x="${cx + 11}" y="${cy - 22}" width="7" height="34" rx="3.5" fill="${G5C.deep}" stroke="#94A3B8" stroke-width="1"/>
      <rect x="${cx + 13}" y="${(cy + 12 - fh).toFixed(1)}" width="3" height="${fh.toFixed(1)}" rx="1.5" fill="${tCol}"/>
      <circle cx="${cx + 14.5}" cy="${cy + 16}" r="5" fill="${tCol}" stroke="${G5C.deep}" stroke-width="1"/>
    `;
  }

  function g5IconEv(cx, cy, home, charging) {
    const y = cy + 8;
    const stroke = home ? G5C.teal : G5C.dim;
    return `
      ${charging ? `<path class="g5-pulse" d="M${cx + 2},${cy - 28} L${cx - 4},${cy - 17} L${cx},${cy - 17} L${cx - 2},${cy - 8} L${cx + 5},${cy - 20} L${cx + 1},${cy - 20} Z" fill="${G5C.amber}"/>` : ''}
      <path d="M${cx - 19},${y + 4} L${cx - 19},${y - 1} Q${cx - 19},${y - 4} ${cx - 15},${y - 5} L${cx - 9},${y - 6} L${cx - 4},${y - 12}
               Q${cx - 2},${y - 14} ${cx + 2},${y - 14} L${cx + 8},${y - 14} Q${cx + 11},${y - 14} ${cx + 13},${y - 11} L${cx + 16},${y - 6}
               Q${cx + 19},${y - 5} ${cx + 19},${y - 2} L${cx + 19},${y + 4} Z"
            fill="${home ? '#173533' : 'none'}" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round" ${home ? '' : 'stroke-dasharray="3 2.5"'}/>
      ${home ? `<path d="M${cx - 7},${y - 6} L${cx - 3},${y - 11.5} L${cx + 1},${y - 11.5} L${cx + 1},${y - 6} Z M${cx + 3},${y - 6} L${cx + 3},${y - 11.5} L${cx + 8},${y - 11.5} L${cx + 12},${y - 6} Z" fill="${G5C.well}"/>` : ''}
      <circle cx="${cx - 10}" cy="${y + 4}" r="4.3" fill="${G5C.deep}" stroke="${home ? '#94A3B8' : G5C.dim}" stroke-width="1.4"/>
      <circle cx="${cx + 11}" cy="${y + 4}" r="4.3" fill="${G5C.deep}" stroke="${home ? '#94A3B8' : G5C.dim}" stroke-width="1.4"/>
    `;
  }

  /* --- Hardware-kaart (168×84) --- */
  function g5Card(x, y, o) {
    const W = 168;
    const H = 84;
    const t0 = x + 56;
    let s = `<g opacity="${o.dim ? 0.45 : 1}">`;
    s += `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="10" fill="${G5C.chassis}" stroke="${G5C.line}" stroke-width="1"/>`;
    s += `<rect x="${x + 6}" y="${y + 6}" width="44" height="${H - 12}" rx="7" fill="${G5C.well}" stroke="#1F2933" stroke-width="1"/>`;
    s += o.icon;
    s += `<circle cx="${x + W - 13}" cy="${y + 13}" r="3.2" fill="${o.led}"/>`;
    s += g5Text(t0, y + 17, o.title, { size: 9, fill: G5C.muted, weight: 700, ls: 0.4 });
    s += g5Text(t0, y + 37, o.value, { size: 13, fill: o.valueColor || G5C.ink, weight: 700 });
    if (o.sub) s += g5Text(t0, y + 52, o.sub, { size: 9, fill: o.subColor || G5C.muted });
    if (o.bar) {
      const bw = 100;
      s += `<rect x="${t0}" y="${y + 59}" width="${bw}" height="5" rx="2.5" fill="${G5C.deep}" stroke="#26313C" stroke-width="0.6"/>`;
      const w = bw * g5Clamp(o.bar.pct, 0, 1);
      if (w > 0.5) s += `<rect x="${t0}" y="${y + 59}" width="${w.toFixed(1)}" height="5" rx="2.5" fill="${o.bar.color}"/>`;
      if (o.bar.marker != null) {
        const mx = (t0 + bw * o.bar.marker).toFixed(1);
        s += `<line x1="${mx}" y1="${y + 56.5}" x2="${mx}" y2="${y + 66.5}" stroke="${G5C.paper}" stroke-width="1.3"/>`;
      }
    }
    if (o.footer) s += g5Text(t0, y + 77, o.footer, { size: 9, fill: o.footerColor || G5C.muted, weight: 600 });
    s += '</g>';
    return s;
  }

  /* --- Energiestroom met bewegende orbs (CSS dash-animatie, respecteert reduced-motion) --- */
  function g5Flow(d, kw, color, active, labelPos) {
    if (!active) {
      return `<path d="${d}" fill="none" stroke="#26313C" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>`;
    }
    const dur = g5Clamp(1.5 - kw * 0.1, 0.4, 1.5).toFixed(2);
    const sw = g5Clamp(4 + kw * 0.3, 4, 7.5).toFixed(1);
    const markerId = `g5-arr-${color.slice(1)}`;
    let s = `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="0.28" stroke-width="3" marker-end="url(#${markerId})"/>`;
    s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="0.1 23.9" class="g5-orbs" style="animation-duration:${dur}s"/>`;
    if (labelPos) {
      const txt = `${kw.toFixed(1)} kW`;
      const w = txt.length * 5.6 + 10;
      s += `<rect x="${(labelPos[0] - w / 2).toFixed(1)}" y="${labelPos[1] - 8}" width="${w.toFixed(1)}" height="15" rx="7.5" fill="${G5C.deep}" stroke="${color}" stroke-opacity="0.55" stroke-width="1"/>`;
      s += g5Text(labelPos[0], labelPos[1] + 3, txt, { size: 9, fill: color, weight: 700, anchor: 'middle' });
    }
    return s;
  }

  function g5ArcPoint(cx, cy, r, p) {
    const th = Math.PI * (1 - g5Clamp(p, 0, 1));
    return [(cx + r * Math.cos(th)).toFixed(2), (cy - r * Math.sin(th)).toFixed(2)];
  }

  function g5Arc(cx, cy, r, p0, p1) {
    const a = g5ArcPoint(cx, cy, r, p0);
    const b = g5ArcPoint(cx, cy, r, p1);
    return `M${a[0]},${a[1]} A${r},${r} 0 0 1 ${b[0]},${b[1]}`;
  }

  function renderGridSvg(day, snap) {
    const svg = document.getElementById('g5-grid-svg');
    const tripped = snap.tripped;
    const isExporting = snap.currentPeakKw < -0.15;
    const isImporting = snap.currentPeakKw > 0.15;
    const absPeak = Math.abs(snap.currentPeakKw);
    const load = absPeak / day.breakerMaxKw;
    const over = load > 1;
    const gaugeCol = tripped || over ? G5C.red : (load > 0.82 ? G5C.amber : G5C.green);
    const rating = day.breakerMaxKw > 10 ? '3×25A' : '1×35A';

    // Waarden voor de kaarten (vallen terug op afgeleide waarden voor de startweergave)
    const houseKw = snap.houseKw != null ? snap.houseKw : snap.housePlusHpPeak;
    const hpKw = snap.hpKw != null ? snap.hpKw : Math.max(0, snap.housePlusHpPeak - houseKw);
    const battKw = snap.battKw || 0;
    const rawPv = snap.rawPvKw != null ? snap.rawPvKw : snap.pvKw;
    const carHome = snap.carHome != null ? snap.carHome : day.evPresentDaytime;
    const battPct = day.hasBattery ? (snap.battKwh || 0) / 10 : 0;
    const dayPvMax = Math.max(1, ...day.blocks.map((b) => b.pvKw));
    const live = !tripped;

    // Rijen & ankerpunten
    const L = 10;
    const R = 442;
    const rows = [10, 108, 206];
    const mid = rows.map((r) => r + 42);
    const coreY = [100, 150, 200];
    const leftIn = (i) => `M178,${mid[i]} C212,${mid[i]} 206,${coreY[i]} 240,${coreY[i]}`;
    const leftOut = (i) => `M240,${coreY[i]} C206,${coreY[i]} 212,${mid[i]} 178,${mid[i]}`;
    const rightOut = (i) => `M380,${coreY[i]} C414,${coreY[i]} 408,${mid[i]} 442,${mid[i]}`;
    const rightIn = (i) => `M442,${mid[i]} C408,${mid[i]} 414,${coreY[i]} 380,${coreY[i]}`;
    const lblL = (i) => [209, (mid[i] + coreY[i]) / 2];
    const lblR = (i) => [411, (mid[i] + coreY[i]) / 2];

    const markerColors = [G5C.amber, G5C.teal, G5C.green, G5C.blue, G5C.paper, G5C.heat];
    const defs = `<defs>${markerColors.map((c) =>
      `<marker id="g5-arr-${c.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M1,1 L9,5 L1,9 Z" fill="${c}"/></marker>`
    ).join('')}</defs>`;

    // --- Stromen ---
    let flows = '';
    const pvOn = live && snap.pvKw > 0.05;
    flows += g5Flow(leftIn(0), snap.pvKw, G5C.amber, pvOn, pvOn ? lblL(0) : null);
    if (day.hasBattery && live && Math.abs(battKw) > 0.05) {
      flows += g5Flow(battKw > 0 ? leftOut(1) : leftIn(1), Math.abs(battKw), G5C.teal, true, lblL(1));
    } else {
      flows += g5Flow(leftIn(1), 0, G5C.teal, false);
    }
    if (live && isImporting) flows += g5Flow(leftIn(2), absPeak, G5C.blue, true, lblL(2));
    else if (live && isExporting) flows += g5Flow(leftOut(2), absPeak, G5C.green, true, lblL(2));
    else flows += g5Flow(leftIn(2), 0, G5C.blue, false);
    flows += g5Flow(rightOut(0), houseKw, G5C.paper, live && houseKw > 0.05, live && houseKw > 0.05 ? lblR(0) : null);
    flows += g5Flow(rightOut(1), hpKw, G5C.heat, live && hpKw > 0.05, live && hpKw > 0.05 ? lblR(1) : null);
    flows += g5Flow(rightOut(2), snap.evKw, G5C.teal, live && snap.evKw > 0.05, live && snap.evKw > 0.05 ? lblR(2) : null);

    // --- Kaarten ---
    const priceCol = snap.priceStr && snap.priceStr.includes('-') ? G5C.green
      : (parseFloat((snap.priceStr || '').replace('€', '')) >= 0.35 ? G5C.heat : G5C.ink);
    let cards = '';
    const curtailed = rawPv - snap.pvKw > 0.05;
    cards += g5Card(L, rows[0], {
      title: 'ZONNEPANELEN', icon: g5IconSolar(L + 28, rows[0] + 42, rawPv > 0.05),
      led: rawPv > 0.05 ? G5C.amber : G5C.dim, dim: tripped,
      value: `${snap.pvKw.toFixed(1)} kW`, valueColor: snap.pvKw > 0.05 ? G5C.amber : G5C.muted,
      sub: `dagpiek ${dayPvMax.toFixed(1)} kW`,
      bar: { pct: snap.pvKw / dayPvMax, color: G5C.amber },
      footer: curtailed ? `AFGETOPT (${rawPv.toFixed(1)})` : (rawPv > 0.05 ? 'OPWEK ACTIEF' : 'GEEN ZON'),
      footerColor: curtailed ? G5C.amber : G5C.muted
    });
    cards += g5Card(L, rows[1], {
      title: 'THUISBATTERIJ', icon: g5IconBattery(L + 28, rows[1] + 42, day.hasBattery, battPct, battKw > 0.05 && live),
      led: day.hasBattery ? (Math.abs(battKw) > 0.05 && live ? G5C.teal : G5C.green) : G5C.dim,
      dim: !day.hasBattery || tripped,
      value: day.hasBattery ? `${Math.round(battPct * 100)} %` : 'n.v.t.',
      valueColor: day.hasBattery ? G5C.teal : G5C.muted,
      sub: day.hasBattery ? `${(snap.battKwh || 0).toFixed(1)} / 10 kWh` : 'niet geïnstalleerd',
      bar: day.hasBattery ? { pct: battPct, color: battPct >= 0.5 ? G5C.green : (battPct >= 0.2 ? G5C.amber : G5C.red) } : null,
      footer: day.hasBattery ? (snap.battFlowStr || 'Rust') : '',
      footerColor: battKw > 0.05 ? G5C.teal : (battKw < -0.05 ? G5C.amber : G5C.muted)
    });
    cards += g5Card(L, rows[2], {
      title: 'WIJKNET', icon: g5IconPylon(L + 28, rows[2] + 42, tripped ? G5C.dim : (isExporting ? G5C.green : G5C.blue)),
      led: tripped ? G5C.red : (isExporting ? G5C.green : G5C.blue),
      value: `${snap.currentPeakKw >= 0 ? '+' : ''}${snap.currentPeakKw.toFixed(1)} kW`,
      valueColor: tripped ? G5C.red : (isExporting ? G5C.green : G5C.blue),
      sub: snap.priceStr || '', subColor: priceCol,
      bar: { pct: load, color: gaugeCol, marker: 1 },
      footer: tripped ? 'AFGESCHAKELD' : (isImporting ? '◀ AFNAME' : (isExporting ? 'TERUGLEVERING ▶' : 'IN BALANS')),
      footerColor: tripped ? G5C.red : (isExporting ? G5C.green : G5C.blue)
    });
    const cooking = houseKw >= 4;
    cards += g5Card(R, rows[0], {
      title: 'HUISHOUDEN', icon: g5IconHouse(R + 28, rows[0] + 42, cooking && live),
      led: tripped ? G5C.red : (cooking ? G5C.amber : G5C.green), dim: tripped,
      value: `${houseKw.toFixed(1)} kW`, valueColor: cooking ? G5C.amber : G5C.ink,
      sub: 'piekvermogen',
      bar: { pct: houseKw / day.breakerMaxKw, color: cooking ? G5C.amber : '#94A3B8' },
      footer: cooking ? 'KOOKPIEK!' : 'BASISLAST', footerColor: cooking ? G5C.amber : G5C.muted
    });
    const cold = snap.roomTemp < 19.5;
    cards += g5Card(R, rows[1], {
      title: 'WARMTEPOMP', icon: g5IconHeatPump(R + 28, rows[1] + 42, hpKw > 0.05 && live, snap.roomTemp),
      led: tripped ? G5C.red : (hpKw > 0.05 ? G5C.heat : G5C.dim), dim: tripped,
      value: `${hpKw.toFixed(1)} kW`, valueColor: hpKw > 0.05 ? G5C.heat : G5C.muted,
      sub: `kamer ${snap.roomTemp.toFixed(1)} °C`, subColor: cold ? G5C.blue : G5C.ink,
      bar: { pct: (snap.roomTemp - 16) / 8, color: cold ? G5C.blue : G5C.green, marker: (19.5 - 16) / 8 },
      footer: cold ? 'TE KOUD!' : 'COMFORT OK', footerColor: cold ? G5C.blue : G5C.green
    });
    const evCharging = snap.evKw > 0.05 && live;
    cards += g5Card(R, rows[2], {
      title: 'EV-LAADPAAL', icon: g5IconEv(R + 28, rows[2] + 42, carHome, evCharging),
      led: snap.p1Broken ? G5C.red : (evCharging ? G5C.teal : G5C.dim), dim: tripped,
      value: `${snap.evKw.toFixed(1)} kW`, valueColor: evCharging ? G5C.teal : G5C.muted,
      sub: `accu ${Math.round(snap.evSoc)}% · doel 80`, subColor: snap.evSoc >= 80 ? G5C.green : G5C.ink,
      bar: { pct: snap.evSoc / 100, color: snap.evSoc >= 80 ? G5C.green : G5C.teal, marker: 0.8 },
      footer: snap.p1Broken ? '⚠ P1 SIGNAAL WEG' : (carHome ? (evCharging ? 'LAADT' : 'AUTO THUIS') : 'AUTO OP WERK'),
      footerColor: snap.p1Broken ? G5C.red : (evCharging ? G5C.teal : G5C.muted)
    });

    // --- Meterkast-kern met hoofdzekering-gauge ---
    const cx = 310;
    const gy = 144;
    const gr = 44;
    const needle = g5ArcPoint(cx, gy, gr - 9, load);
    const dirLabel = tripped ? 'STROOMLOOS' : (isImporting ? 'AFNAME' : (isExporting ? 'TERUGLEVERING' : 'BALANS'));
    let breakers = '';
    const modX = [258, 288, 306, 324, 342];
    modX.forEach((mx, i) => {
      const mw = i === 0 ? 24 : 16;
      const down = tripped && i === 0;
      const off = tripped;
      breakers += `<rect x="${mx}" y="200" width="${mw}" height="26" rx="2.5" fill="#1B242D" stroke="#3A4756" stroke-width="1"/>`;
      breakers += `<rect x="${mx + 4}" y="204" width="${mw - 8}" height="18" rx="1.5" fill="${G5C.deep}"/>`;
      breakers += `<rect x="${mx + 4}" y="${down ? 214 : 204}" width="${mw - 8}" height="8" rx="1.5" fill="${down ? G5C.red : (off ? '#64748B' : G5C.paper)}"/>`;
    });
    const timeLabel = snap.blockIdx != null && snap.blockIdx >= 0 ? day.blocks[snap.blockIdx].time : '08:00 · START';

    const core = `
      <rect x="262" y="8" width="96" height="21" rx="10.5" fill="${G5C.chassis}" stroke="${G5C.line}" stroke-width="1"/>
      ${g5Text(cx, 22, timeLabel, { size: 9.5, fill: G5C.amber, weight: 700, anchor: 'middle' })}
      <rect x="240" y="36" width="140" height="228" rx="12" fill="${tripped ? '#24161A' : G5C.deep}" stroke="${tripped ? '#7F1D1D' : G5C.line}" stroke-width="1.2"/>
      <path d="M240,48 A12,12 0 0 1 252,36 L368,36 A12,12 0 0 1 380,48 L380,64 L240,64 Z" fill="${G5C.chassis}"/>
      <line x1="240" y1="64" x2="380" y2="64" stroke="${G5C.line}" stroke-width="1"/>
      <rect x="292" y="61" width="36" height="3" rx="1.5" fill="${G5C.crimson}"/>
      ${g5Text(cx, 54, tripped ? 'ZEKERING UIT!' : 'METERKAST + P1', { size: 10, fill: tripped ? G5C.red : G5C.ink, weight: 700, anchor: 'middle', ls: 0.3 })}
      ${g5Text(cx, 81, `HOOFDZEKERING ${rating}`, { size: 9, fill: G5C.muted, anchor: 'middle' })}
      <path d="${g5Arc(cx, gy, gr + 9, 0, 0.82)}" fill="none" stroke="${G5C.green}" stroke-opacity="0.55" stroke-width="2.5"/>
      <path d="${g5Arc(cx, gy, gr + 9, 0.82, 0.95)}" fill="none" stroke="${G5C.amber}" stroke-opacity="0.8" stroke-width="2.5"/>
      <path d="${g5Arc(cx, gy, gr + 9, 0.95, 1)}" fill="none" stroke="${G5C.red}" stroke-opacity="0.85" stroke-width="2.5"/>
      <path d="${g5Arc(cx, gy, gr, 0, 1)}" fill="none" stroke="#232D38" stroke-width="10"/>
      ${load > 0.005 ? `<path d="${g5Arc(cx, gy, gr, 0, Math.min(load, 1))}" fill="none" stroke="${gaugeCol}" stroke-width="10"/>` : ''}
      ${[0.25, 0.5, 0.75].map((p) => {
        const a = g5ArcPoint(cx, gy, gr - 7, p);
        const b = g5ArcPoint(cx, gy, gr - 3, p);
        return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#475569" stroke-width="1.2"/>`;
      }).join('')}
      <line x1="${cx}" y1="${gy}" x2="${needle[0]}" y2="${needle[1]}" stroke="${G5C.paper}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${gy}" r="5" fill="${G5C.chassis}" stroke="${G5C.paper}" stroke-width="1.6"/>
      ${g5Text(cx - gr, gy + 14, '0', { size: 9, fill: G5C.muted, anchor: 'middle' })}
      ${g5Text(cx + gr, gy + 14, day.breakerMaxKw.toFixed(1), { size: 9, fill: G5C.muted, anchor: 'middle' })}
      ${g5Text(cx, gy + 31, `${snap.currentPeakKw >= 0 ? '+' : ''}${snap.currentPeakKw.toFixed(1)} kW`, { size: 15, fill: gaugeCol, weight: 700, anchor: 'middle' })}
      ${g5Text(cx, gy + 45, `${Math.round(load * 100)}% · ${dirLabel}`, { size: 9, fill: tripped || over ? G5C.red : G5C.muted, anchor: 'middle' })}
      <line x1="252" y1="213" x2="368" y2="213" stroke="#3A4756" stroke-width="4"/>
      ${breakers}
      <rect x="252" y="238" width="116" height="18" rx="9" fill="${G5C.chassis}" stroke="${snap.p1Broken ? '#7F1D1D' : G5C.line}" stroke-width="1"/>
      <circle cx="264" cy="247" r="3.5" fill="${snap.p1Broken ? G5C.red : G5C.green}" class="${snap.p1Broken ? 'g5-blink' : ''}"/>
      ${g5Text(273, 250.5, snap.p1Broken ? 'P1 SIGNAAL WEG' : 'P1 TELEMETRIE OK', { size: 9, fill: snap.p1Broken ? G5C.red : G5C.green, weight: 700 })}
    `;

    const legend = tripped
      ? `<rect x="216" y="272" width="188" height="20" rx="10" fill="#2A1418" stroke="#7F1D1D" stroke-width="1"/>
         ${g5Text(cx, 285.5, 'STROOMUITVAL · HUIS DONKER', { size: 9, fill: G5C.red, weight: 700, anchor: 'middle' })}`
      : `<circle cx="200" cy="282" r="3.5" fill="${G5C.blue}"/>${g5Text(207, 285, 'afname', { size: 9, fill: G5C.muted })}
         <circle cx="256" cy="282" r="3.5" fill="${G5C.green}"/>${g5Text(263, 285, 'teruglevering', { size: 9, fill: G5C.muted })}
         <circle cx="350" cy="282" r="3.5" fill="${G5C.amber}"/>${g5Text(357, 285, 'zon', { size: 9, fill: G5C.muted })}
         <circle cx="386" cy="282" r="3.5" fill="${G5C.teal}"/>${g5Text(393, 285, 'opslag', { size: 9, fill: G5C.muted })}`;

    svg.innerHTML = defs + flows + cards + core + legend;
  }

  function appendLog(time, tagType, tag, text) {
    const log = document.getElementById('g5-event-log');
    const row = document.createElement('div');
    row.className = 'log-entry';
    row.innerHTML = `<span class="log-time">[${time}]</span><span class="log-tag ${tagType}">${tag}</span><span>${text}</span>`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function setFeedback(type, html) {
    SHCore.notifyFeedback(document.getElementById('g5-feedback'), type, html);
  }

  function stopSim() {
    if (simTimer) clearInterval(simTimer);
    simTimer = null;
    isRunning = false;
    const btn = document.getElementById('btn-run-g5');
    if (btn) {
      btn.disabled = false;
      btn.textContent = '▶ Start 24-Uurs Energie-Simulatie';
    }
  }

  function previewDayBlock(targetIdx) {
    const day = DAYS[currentDayIdx];
    previewBlockIdx = Math.max(0, Math.min(day.blocks.length - 1, targetIdx));
    const tempAcc = {
      evSoc: 30,
      roomTemp: 20.5,
      battKwh: day.hasBattery ? 2.0 : 0,
      cost: 0,
      tripped: false,
      tripReason: ''
    };
    let lastSnap = null;
    for (let i = 0; i <= previewBlockIdx; i++) {
      tempAcc.tripped = false;
      lastSnap = simulateStepResult(day, i, tempAcc);
    }
    const merged = { ...tempAcc, ...lastSnap };
    const b = day.blocks[previewBlockIdx];
    document.getElementById('g5-clock-readout').textContent = `PROEFKIJKJE: ${b.time} (${previewBlockIdx + 1}/6)`;
    document.getElementById('g5-breaker-led').className = `led-dot ${merged.tripped ? 'red' : 'green'}`;
    renderTariffStrip(day, previewBlockIdx, false);
    renderKpis(merged, day);
    renderGridSvg(day, merged);
  }

  function simulateStepResult(day, blockIdx, stateAcc) {
    const b = day.blocks[blockIdx];
    const dtHours = 4;
    const carHome = day.evPresentDaytime || blockIdx >= 2;

    // 1. Heat pump power & indoor temperature
    let hpPeakKw = 0;
    let hpAvgKw = 0;
    if (policies.hpMode === 'eco_off') {
      hpPeakKw = 0;
      hpAvgKw = 0;
      stateAcc.roomTemp -= 1.2 * b.coldFactor;
    } else if (policies.hpMode === 'standard') {
      hpPeakKw = b.coldFactor >= 1.2 ? 4.0 : 2.0;
      hpAvgKw = b.coldFactor * 1.35;
      stateAcc.roomTemp = 20.5;
    } else {
      // preheat: shifts heavy load to midday (block 1) and cheap night (block 4-5), coasts at evening peak (block 2)!
      if (blockIdx === 1 || blockIdx >= 4) {
        hpPeakKw = b.coldFactor >= 1.2 ? 3.4 : 1.8;
        hpAvgKw = b.coldFactor * 1.45;
        stateAcc.roomTemp = 21.0;
      } else if (blockIdx === 2) {
        hpPeakKw = 0.6; // Coasting on thermal buffer during 16:00-20:00 peak!
        hpAvgKw = 0.4;
        stateAcc.roomTemp = 20.2;
      } else {
        hpPeakKw = b.coldFactor * 1.5;
        hpAvgKw = b.coldFactor * 0.9;
        stateAcc.roomTemp = 20.4;
      }
    }

    // 2. Solar PV & Home Battery
    let effectivePvKw = b.pvKw;
    let battKw = 0; // positive = charging, negative = discharging
    let battFlowStr = 'Rust';

    if (day.hasBattery && policies.batteryMode === 'smart_self') {
      if (b.pvKw > 2.5 && stateAcc.battKwh < 10) {
        const roomInBatt = (10 - stateAcc.battKwh) / dtHours;
        battKw = Math.min(3.0, b.pvKw - b.houseAvgKw, roomInBatt);
        stateAcc.battKwh += battKw * dtHours;
        battFlowStr = `+${battKw.toFixed(1)} kW laden`;
      } else if (b.price >= 0.30 && stateAcc.battKwh > 0.2) {
        const availOut = stateAcc.battKwh / dtHours;
        battKw = -Math.min(2.6, b.houseAvgKw + hpAvgKw, availOut);
        stateAcc.battKwh += battKw * dtHours;
        battFlowStr = `${battKw.toFixed(1)} kW leveren`;
      }
    }

    // 3. EV Charging (50 kWh battery -> 1% = 0.5 kWh; needs >= 80% = 40 kWh, starts at 30% = 15 kWh -> needs +25 kWh)
    const evNeededKwh = Math.max(0, 42 - (stateAcc.evSoc * 0.5)); // charge up to 84% buffer
    let evDesiredKw = 0;

    if (carHome && evNeededKwh > 0.1) {
      if (policies.evSchedule === 'immediate') {
        evDesiredKw = day.evMaxKw;
      } else if (policies.evSchedule === 'solar_only') {
        const surplusPv = Math.max(0, effectivePvKw - b.houseAvgKw - hpAvgKw - Math.max(0, battKw));
        evDesiredKw = Math.min(day.evMaxKw, surplusPv);
      } else if (policies.evSchedule === 'smart_cheap') {
        if (b.price <= 0.22 || effectivePvKw > 3.5) {
          evDesiredKw = day.evMaxKw;
        } else {
          evDesiredKw = 0;
        }
      }
    }

    // Limit desired kW to remaining battery capacity over this 4h block if close to full,
    // BUT remember instantaneous charger power starts at evDesiredKw when plugging in!
    let evInstantPeakKw = evNeededKwh > 0.2 ? evDesiredKw : 0;

    // Apply P1 Load Balancing OR P1 Fault behavior!
    const nonEvPeakKw = b.housePeakKw + hpPeakKw + battKw - (effectivePvKw * 0.5);

    if (b.p1Broken) {
      if (evInstantPeakKw > 0) {
        if (policies.p1FailSafe === 'full_11kw') {
          evInstantPeakKw = day.evMaxKw;
        } else if (policies.p1FailSafe === 'stop_0kw') {
          evInstantPeakKw = 0;
        } else if (policies.p1FailSafe === 'safe_4kw') {
          evInstantPeakKw = Math.min(evInstantPeakKw, 4.2);
        }
      }
    } else if (policies.loadBalancing === 'p1_active' && evInstantPeakKw > 0) {
      const safeHeadroom = Math.max(0, (day.breakerMaxKw - 0.3) - Math.max(0, nonEvPeakKw));
      evInstantPeakKw = Math.min(evInstantPeakKw, safeHeadroom);
    }

    const evDeliveredKwh = Math.min(evNeededKwh, evInstantPeakKw * dtHours);
    const evAvgKw = evDeliveredKwh / dtHours;
    stateAcc.evSoc += (evDeliveredKwh / 50) * 100;

    // Curtailment if negative price & smart battery policy enabled
    if (day.hasBattery && policies.batteryMode === 'smart_self' && b.price < 0) {
      const usedAvg = b.houseAvgKw + hpAvgKw + evAvgKw + Math.max(0, battKw);
      if (effectivePvKw > usedAvg) {
        effectivePvKw = usedAvg; // Smart inverter curtailment prevents negative feed-in penalty & reverse overload!
      }
    }

    // Calculate Peak Grid kW (import positive, export negative)
    const importPeakKw = b.housePeakKw + hpPeakKw + evInstantPeakKw + battKw - (b.pvKw * 0.5);
    const exportPeakKw = b.houseAvgKw + hpAvgKw + evAvgKw + battKw - effectivePvKw; // negative when exporting max sun
    const worstGridKw = Math.abs(exportPeakKw) > Math.abs(importPeakKw) ? exportPeakKw : importPeakKw;

    const netAvgKw = b.houseAvgKw + hpAvgKw + evAvgKw + battKw - effectivePvKw;
    const blockCost = netAvgKw * dtHours * b.price;
    stateAcc.cost += blockCost;

    const trippedNow = Math.abs(worstGridKw) > day.breakerMaxKw;
    if (trippedNow) {
      stateAcc.tripped = true;
      stateAcc.tripReason = worstGridKw < 0
        ? `Teruglever-piek van ${Math.abs(worstGridKw).toFixed(1)} kW overschreed de hoofdzekering (${day.breakerMaxKw} kW) tijdens volle zon!`
        : `Afname-piek van ${worstGridKw.toFixed(1)} kW overschreed de hoofdzekering (max ${day.breakerMaxKw} kW) tijdens "${b.label}"!`;
    }

    return {
      currentPeakKw: worstGridKw,
      pvKw: effectivePvKw,
      evKw: evInstantPeakKw,
      housePlusHpPeak: b.housePeakKw + hpPeakKw,
      battFlowStr,
      p1Broken: Boolean(b.p1Broken),
      priceStr: `€${b.price.toFixed(2)}/kWh`,
      blockCost,
      // Alleen voor de weergave van het energiestroom-diagram (geen invloed op de berekening):
      houseKw: b.housePeakKw,
      hpKw: hpPeakKw,
      battKw,
      rawPvKw: b.pvKw,
      carHome,
      blockIdx
    };
  }

  function runDaySimulation() {
    if (isRunning) return;
    SHCore.SHAudio.click();
    setFeedback('', '');

    const day = DAYS[currentDayIdx];
    document.getElementById('g5-event-log').innerHTML = '';
    isRunning = true;
    const runBtn = document.getElementById('btn-run-g5');
    runBtn.disabled = true;
    runBtn.textContent = '⏳ 24-uurs simulatie draait...';

    const stateAcc = {
      evSoc: 30,
      roomTemp: 20.5,
      battKwh: day.hasBattery ? 2.0 : 0,
      cost: 0,
      tripped: false,
      tripReason: ''
    };

    let blockIdx = 0;

    function tickBlock() {
      const b = day.blocks[blockIdx];
      document.getElementById('g5-clock-readout').textContent = `TIJDVAK: ${b.time} (${blockIdx + 1}/6)`;
      document.getElementById('g5-sim-status').textContent = `Simuleert ${b.time}...`;

      const stepSnap = simulateStepResult(day, blockIdx, stateAcc);
      const merged = { ...stateAcc, ...stepSnap };

      renderTariffStrip(day, blockIdx, true);
      renderKpis(merged, day);
      renderGridSvg(day, merged);

      if (stateAcc.tripped) {
        SHCore.SHAudio.trip();
        document.getElementById('g5-breaker-led').className = 'led-dot red';
        appendLog(b.time, 'err', 'KLAK!!', `HOOFDZEKERING ERUIT! ${stateAcc.tripReason}`);
        stopSim();
        finishDay(day, stateAcc);
        return;
      }

      SHCore.SHAudio.click();
      appendLog(
        b.time,
        stepSnap.p1Broken ? 'warn' : 'info',
        b.price < 0 ? 'NEG€' : 'EMS',
        `${b.label} · Piek ${stepSnap.currentPeakKw.toFixed(1)}kW · EV ${Math.round(stateAcc.evSoc)}% · Kosten €${stepSnap.blockCost.toFixed(2)}`
      );

      blockIdx++;
      if (blockIdx >= day.blocks.length) {
        stopSim();
        finishDay(day, stateAcc);
      }
    }

    // Interval eerst registreren: als het allereerste tijdvak al de zekering laat klappen,
    // kan stopSim() de timer dan direct opruimen (anders bleef blok 1 eindeloos herhalen).
    simTimer = setInterval(tickBlock, fastSimG5 ? 350 : 740);
    tickBlock();
  }

  function finishDay(day, stateAcc) {
    if (stateAcc.tripped) {
      setFeedback('error', `<strong>💥 Hoofdzekering geklapt!</strong><br>${stateAcc.tripReason}`);
      document.getElementById('g5-sim-status').textContent = 'Stroomuitval — pas je HEMS-regels aan';
      return;
    }

    if (stateAcc.roomTemp < 19.5) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>🥶 Comfort-eis gefaald!</strong> De kamertemperatuur zakte naar ${stateAcc.roomTemp.toFixed(1)} °C (minimaal 19,5 °C vereist). Het gezin zit in de kou!`);
      return;
    }

    if (stateAcc.evSoc < 79.5) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>🚗 Auto niet op tijd opgeladen!</strong> Om 08:00 staat de accu pas op ${Math.round(stateAcc.evSoc)}% (minimaal 80% nodig om naar het werk te rijden).`);
      return;
    }

    if (stateAcc.cost > day.maxAllowedCost) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>💸 Energiekosten te hoog (€${stateAcc.cost.toFixed(2)})!</strong> Het plafond voor vandaag was €${day.maxAllowedCost.toFixed(2)}. Verschuif het laden/verwarmen weg van de dure avondspits (of voorkom negatieve terugleverboete).`);
      return;
    }

    // Victory!
    const superSaver = stateAcc.cost <= day.maxAllowedCost * 0.85 && !hintUsedThisLevel;
    document.getElementById('g5-breaker-led').className = 'led-dot green';
    document.getElementById('g5-sim-status').textContent = '24-uurs run 100% geslaagd!';
    setFeedback('success', `<strong>✓ Meesterlijk geregisseerd!</strong> Hoofdzekering veilig, auto op ${Math.round(stateAcc.evSoc)}%, kamer warm en dagkosten €${stateAcc.cost.toFixed(2)}! ${superSaver ? '(+50 XP Kosten-Optimalisatie Bonus!)' : ''}`);

    SHCore.completeLevel('energie', currentDayIdx, { hintUsed: hintUsedThisLevel, bonus: superSaver });
    renderTabs();

    const isLast = currentDayIdx >= DAYS.length - 1;
    SHCore.showDebriefModal({
      kicker: `Dag ${currentDayIdx + 1} Voltooid`,
      title: isLast ? '🎓 Meesterproef Voltooid!' : 'Energie-Architectuur Goedgekeurd!',
      bodyHtml: `<p>Eindstand om 08:00 uur: <strong>Auto ${Math.round(stateAcc.evSoc)}%</strong> · <strong>Kamer ${stateAcc.roomTemp.toFixed(1)} °C</strong> · <strong>Totale kosten €${stateAcc.cost.toFixed(2)}</strong> (limiet €${day.maxAllowedCost.toFixed(2)}) zonder overbelasting op de ${day.breakerMaxKw} kW aansluiting.</p>`,
      lessonHtml: day.lesson,
      nextLabel: isLast ? '🏡 Door naar Game 06: Eigen Smarthome Ontwerpstudio →' : `Volgend Scenario (Dag ${currentDayIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          const qs = document.body.classList.contains('is-embedded') ? '?embed=1' : '';
          window.location.href = `./ontwerpstudio.html${qs}`;
        } else {
          currentDayIdx++;
          hintUsedThisLevel = false;
          loadDay();
        }
      }
    });
  }

  function loadDay() {
    const day = DAYS[currentDayIdx];
    initDefaultPolicies();
    previewBlockIdx = 2;
    userPickedPreview = false;
    document.getElementById('g5-day-title').textContent = day.title;
    document.getElementById('g5-mission-kicker').textContent = `DOELSTELLINGEN DAG ${currentDayIdx + 1} VAN ${DAYS.length}`;
    document.getElementById('g5-mission-desc').textContent = day.mission;
    document.getElementById('g5-clock-readout').textContent = 'TIJDVAK: 08:00 (GEREED)';
    document.getElementById('g5-breaker-led').className = 'led-dot green';
    document.getElementById('g5-sim-status').textContent = 'Klaar voor simulatie · klik een tijdvak om vooraf te inspecteren';
    document.getElementById('g5-event-log').innerHTML = '<div class="log-entry"><span class="log-time">[08:00]</span><span class="log-tag info">HEMS</span><span>Klik op een van de 6 EPEX-uurtarieven voor een live proefkijkje, stel rechts je regels in en start de 24-uurs run!</span></div>';

    setFeedback('', '');
    renderTabs();
    renderPoliciesForm();
    renderTariffStrip(day, -1, false);

    const initialSnap = {
      tripped: false,
      evSoc: 30,
      roomTemp: 20.5,
      cost: 0,
      battKwh: day.hasBattery ? 2.0 : 0,
      currentPeakKw: day.blocks[0].housePeakKw,
      pvKw: day.blocks[0].pvKw,
      evKw: 0,
      housePlusHpPeak: day.blocks[0].housePeakKw,
      battFlowStr: 'Rust',
      p1Broken: false,
      priceStr: `€${day.blocks[0].price.toFixed(2)}/kWh`,
      houseKw: day.blocks[0].housePeakKw,
      hpKw: 0,
      battKw: 0,
      rawPvKw: day.blocks[0].pvKw,
      carHome: day.evPresentDaytime,
      blockIdx: -1
    };
    renderKpis(initialSnap, day);
    renderGridSvg(day, initialSnap);
  }

  const speedBtnG5 = document.getElementById('btn-speed-g5');
  if (speedBtnG5) {
    speedBtnG5.addEventListener('click', () => {
      SHCore.SHAudio.click();
      fastSimG5 = !fastSimG5;
      speedBtnG5.textContent = fastSimG5 ? '⏩ Snelheid: 2×' : '⏩ Snelheid: 1×';
      speedBtnG5.classList.toggle('active', fastSimG5);
    });
  }

  document.getElementById('btn-run-g5').addEventListener('click', runDaySimulation);

  document.getElementById('btn-reset-g5').addEventListener('click', () => {
    if (isRunning) stopSim();
    SHCore.SHAudio.click();
    loadDay();
  });

  document.getElementById('btn-hint-g5').addEventListener('click', () => {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Architect-tip:</strong> ${DAYS[currentDayIdx].hint}`);
  });

  document.getElementById('btn-theory-g5').addEventListener('click', () => {
    SHCore.showTheoryModal('Home Energy Management (HEMS) & Netcongestie', [
      {
        term: 'Hoofdzekering (1×35A vs 3×25A)',
        desc: '1×35A × 230V ≈ 8,0 kW maximaal vermogen. 3×25A × 230V ≈ 17,2 kW totaal (5,75 kW per fase). Ga je er langdurig of fors overheen, dan schakelt de hoofdzekering het hele huis stroomloos.'
      },
      {
        term: 'P1-Poort & Dynamic Load Balancing',
        desc: 'De slimme meter stuurt elke seconde het actuele verbruik via de P1-poort naar de laadpaal of HEMS-hub. Gaat de kookplaat aan, dan zakt de laadpaal automatisch tijdelijk terug.'
      },
      {
        term: 'Dynamische Uurtarieven & Negatieve Prijzen',
        desc: 'Bij veel zon en wind kan stroom midden op de dag €0,00 of zelfs negatief (-€0,12/kWh) kosten. Zonder sturing betaal je een boete om zonnestroom op het overvolle net te duwen; mét HEMS laad je gratis je auto, boiler en thuisbatterij.'
      },
      {
        term: 'Fail-Safe Noodstroom (Safe Current)',
        desc: 'Valt de datakabel of Wi-Fi tussen de P1-meter en de laadpaal weg, dan weet de paal niet meer hoeveel het huis verbruikt. Een goede paal valt dan terug naar een veilige "Safe Current" (bijv. 6A / ~4,2 kW).'
      }
    ]);
  });

  SHCore.bindKeyboardShortcuts({
    onLevel: (idx) => {
      if (idx < DAYS.length && idx !== currentDayIdx) {
        if (isRunning) stopSim();
        SHCore.SHAudio.click();
        currentDayIdx = idx;
        hintUsedThisLevel = false;
        loadDay();
      }
    },
    onPrimary: runDaySimulation,
    onHint: () => document.getElementById('btn-hint-g5').click()
  });

  loadDay();
})();
