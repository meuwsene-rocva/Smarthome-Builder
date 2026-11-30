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

  let currentDayIdx = 0;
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
    });
    document.getElementById('pol-ev').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      policies.evSchedule = e.target.value;
    });
    document.getElementById('pol-hp').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      policies.hpMode = e.target.value;
    });
    const battSel = document.getElementById('pol-batt');
    if (battSel) {
      battSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        policies.batteryMode = e.target.value;
      });
    }
    const fsSel = document.getElementById('pol-failsafe');
    if (fsSel) {
      fsSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        policies.p1FailSafe = e.target.value;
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
      : (pct > 82 ? '#F59E0B' : '#22C55E');

    document.getElementById('g5-breaker-label').textContent =
      `PIEK OP HOOFDZEKERING: ${stateSnap.currentPeakKw >= 0 ? '+' : ''}${stateSnap.currentPeakKw.toFixed(1)} kW (${pct}%)`;
    document.getElementById('g5-breaker-max').textContent = `LIMIET: ±${day.breakerMaxKw.toFixed(1)} kW`;
  }

  let fastSimG5 = false;

  function renderTariffStrip(day, activeIdx) {
    const strip = document.getElementById('g5-tariff-strip');
    if (!strip) return;
    strip.innerHTML = day.blocks.map((b, idx) => {
      const priceColor = b.price < 0 ? '#34D399' : (b.price >= 0.35 ? '#F87171' : (b.price <= 0.18 ? '#86EFAC' : '#CBD5E1'));
      return `
        <div class="tariff-slot ${idx === activeIdx ? 'active' : ''}">
          <div style="color:#94A3B8;">${b.time.replace(/:00/g, '')}u</div>
          <div style="font-weight:700;color:${priceColor};margin:0.12rem 0;">€${b.price.toFixed(2)}</div>
          <div style="color:#FBBF24;font-size:0.64rem;">☀️ ${b.pvKw.toFixed(1)}kW</div>
        </div>
      `;
    }).join('');
  }

  function renderGridSvg(day, snap) {
    const svg = document.getElementById('g5-grid-svg');
    const tripped = snap.tripped;
    const isExporting = snap.currentPeakKw < -0.15;
    const isImporting = snap.currentPeakKw > 0.15;
    const gridFlowClass = tripped ? '' : (isImporting ? 'svg-flow-forward' : (isExporting ? 'svg-flow-reverse' : ''));
    const gridStroke = tripped ? '#EF4444' : (isExporting ? '#34D399' : '#60A5FA');

    svg.innerHTML = `
      <!-- Achtergrond & P1 Meterkast in het midden -->
      <rect x="245" y="75" width="130" height="75" rx="8" fill="${tripped ? '#451A1A' : '#182430'}" stroke="${tripped ? '#EF4444' : '#38BDF8'}" stroke-width="2.5"/>
      <text x="310" y="102" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="10.5" font-weight="700">
        ${tripped ? '💥 ZEKERING UIT!' : 'METERKAST + P1'}
      </text>
      <text x="310" y="121" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="9">
        Max ±${day.breakerMaxKw.toFixed(1)} kW
      </text>
      <text x="310" y="138" text-anchor="middle" fill="${snap.p1Broken ? '#F87171' : '#34D399'}" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
        ${snap.p1Broken ? '⚠ P1-KABEL STORING!' : 'P1 TELEMETRIE OK'}
      </text>

      <!-- Links-boven: Elektriciteitsnet -->
      <rect x="28" y="25" width="145" height="58" rx="7" fill="#141E28" stroke="#64748B" stroke-width="2"/>
      <text x="100" y="47" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="9.5" font-weight="700">🔌 WIJKNET (${snap.priceStr})</text>
      <text x="100" y="66" text-anchor="middle" fill="${isExporting ? '#34D399' : '#FBBF24'}" font-family="JetBrains Mono" font-size="10.5" font-weight="700">${snap.currentPeakKw >= 0 ? '+' : ''}${snap.currentPeakKw.toFixed(1)} kW</text>
      <line x1="173" y1="54" x2="245" y2="95" stroke="${gridStroke}" stroke-width="2.6" stroke-dasharray="6 4" class="${gridFlowClass}"/>

      <!-- Links-onder: Zonnepanelen (+ evt Batterij) -->
      <rect x="28" y="138" width="145" height="62" rx="7" fill="#141E28" stroke="${snap.pvKw > 0 ? '#FBBF24' : '#475569'}" stroke-width="2"/>
      <text x="100" y="159" text-anchor="middle" fill="#FDE68A" font-family="JetBrains Mono" font-size="9.5" font-weight="700">☀️ ZON + OPSLAG</text>
      <text x="100" y="177" text-anchor="middle" fill="#34D399" font-family="JetBrains Mono" font-size="10">Opwek: ${snap.pvKw.toFixed(1)} kW</text>
      <text x="100" y="192" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">
        ${day.hasBattery ? `Accu: ${snap.battFlowStr}` : 'Geen thuisaccu'}
      </text>
      <line x1="173" y1="168" x2="245" y2="128" stroke="${snap.pvKw > 0 ? '#34D399' : '#475569'}" stroke-width="2.5" class="${!tripped && snap.pvKw > 0 ? 'svg-flow-forward' : ''}"/>

      <!-- Rechts-boven: Koken + Warmtepomp -->
      <rect x="445" y="25" width="150" height="62" rx="7" fill="#141E28" stroke="#64748B" stroke-width="2"/>
      <text x="520" y="46" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="9.5" font-weight="700">🏠 HUIS & WARMTEPOMP</text>
      <text x="520" y="64" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="10">Piek: ${snap.housePlusHpPeak.toFixed(1)} kW</text>
      <text x="520" y="79" text-anchor="middle" fill="${snap.roomTemp < 19.5 ? '#F87171' : '#86EFAC'}" font-family="JetBrains Mono" font-size="8.5">Kamer: ${snap.roomTemp.toFixed(1)} °C</text>
      <line x1="375" y1="95" x2="445" y2="56" stroke="#94A3B8" stroke-width="2.2" class="${!tripped && snap.housePlusHpPeak > 0 ? 'svg-flow-forward' : ''}"/>

      <!-- Rechts-onder: EV Laadpaal -->
      <rect x="445" y="138" width="150" height="62" rx="7" fill="#141E28" stroke="${snap.evKw > 0 ? '#2DD4BF' : '#475569'}" stroke-width="2"/>
      <text x="520" y="159" text-anchor="middle" fill="#5EEAD4" font-family="JetBrains Mono" font-size="9.5" font-weight="700">🚗 EV LAADPAAL</text>
      <text x="520" y="177" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="10">Laadt: ${snap.evKw.toFixed(1)} kW</text>
      <text x="520" y="192" text-anchor="middle" fill="#FBBF24" font-family="JetBrains Mono" font-size="8.5">Accu: ${Math.round(snap.evSoc)}%</text>
      <line x1="375" y1="128" x2="445" y2="168" stroke="${snap.evKw > 0 ? '#2DD4BF' : '#475569'}" stroke-width="2.6" class="${!tripped && snap.evKw > 0 ? 'svg-flow-forward' : ''}"/>
    `;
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
    const fb = document.getElementById('g5-feedback');
    if (!html) {
      fb.className = 'feedback-banner';
      fb.innerHTML = '';
      return;
    }
    fb.className = `feedback-banner visible ${type}`;
    fb.innerHTML = html;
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
      blockCost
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

      renderTariffStrip(day, blockIdx);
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

    tickBlock();
    simTimer = setInterval(tickBlock, fastSimG5 ? 350 : 740);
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
      nextLabel: isLast ? '🏆 Bekijk Leerpad & Certificaat →' : `Volgend Scenario (Dag ${currentDayIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = '../index.html';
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
    document.getElementById('g5-day-title').textContent = day.title;
    document.getElementById('g5-mission-kicker').textContent = `DOELSTELLINGEN DAG ${currentDayIdx + 1} VAN ${DAYS.length}`;
    document.getElementById('g5-mission-desc').textContent = day.mission;
    document.getElementById('g5-clock-readout').textContent = 'TIJDVAK: 08:00 (GEREED)';
    document.getElementById('g5-breaker-led').className = 'led-dot green';
    document.getElementById('g5-sim-status').textContent = 'Klaar voor simulatie';
    document.getElementById('g5-event-log').innerHTML = '<div class="log-entry"><span class="log-time">[08:00]</span><span class="log-tag info">HEMS</span><span>Bekijk links de 6 EPEX-uurtarieven &amp; zonverwachting, stel rechts je regels in en start!</span></div>';

    setFeedback('', '');
    renderTabs();
    renderPoliciesForm();
    renderTariffStrip(day, -1);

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
      priceStr: `€${day.blocks[0].price.toFixed(2)}/kWh`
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

  loadDay();
})();
