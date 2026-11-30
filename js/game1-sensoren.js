/* ==========================================================================
   GAME 01: DE SLIMME KAMER — Sensoren, Drempelwaarden & Actuatoren
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('sensoren', true);

  const SENSORS = {
    reed_door: {
      label: 'Magneetcontact Deur (Reed)',
      type: 'bool',
      options: [
        { val: 'open', text: 'Deur = OPEN' },
        { val: 'closed', text: 'Deur = DICHT' }
      ]
    },
    pir: {
      label: 'PIR Bewegingssensor',
      type: 'bool',
      options: [
        { val: 'motion', text: 'Beweging = GEDETECTEERD' },
        { val: 'still', text: 'Beweging = GEEN' }
      ]
    },
    ldr_lux: {
      label: 'LDR Lichtsensor (Lux)',
      type: 'num',
      unit: 'lux',
      options: [
        { val: 'lt_50', text: '< 50 lux (Stikdonker)' },
        { val: 'lt_200', text: '< 200 lux (Schemering)' },
        { val: 'lt_900', text: '< 900 lux (Bijna altijd aan!)' },
        { val: 'gt_500', text: '> 500 lux (Felle zon)' }
      ]
    },
    humidity: {
      label: 'Luchtvochtigheidssensor (%RV)',
      type: 'num',
      unit: '%RV',
      options: [
        { val: 'gt_40', text: '> 40 %RV (Normale lucht — te laag!)' },
        { val: 'gt_68', text: '> 68 %RV (Vochtig / Douchestoom)' },
        { val: 'gt_96', text: '> 96 %RV (Pas bij druipende muren)' }
      ]
    },
    temp: {
      label: 'Temperatuursensor (°C)',
      type: 'num',
      unit: '°C',
      options: [
        { val: 'lt_4', text: '< 4 °C (Vorstgevaar!)' },
        { val: 'lt_19', text: '< 19 °C (Woonkamer fris)' },
        { val: 'gt_24', text: '> 24 °C (Warm in kamer)' }
      ]
    },
    co2: {
      label: 'NDIR CO₂-sensor (ppm)',
      type: 'num',
      unit: 'ppm',
      options: [
        { val: 'gt_420', text: '> 420 ppm (Buitenlucht niveau — loeit altijd!)' },
        { val: 'gt_1000', text: '> 1000 ppm (Bedompte lucht)' },
        { val: 'gt_3500', text: '> 3500 ppm (Veel te laat!)' }
      ]
    },
    leak: {
      label: 'Vloer-waterlekkagesensor',
      type: 'bool',
      options: [
        { val: 'wet', text: 'Vloercontact = NAT (Lekkage!)' },
        { val: 'dry', text: 'Vloercontact = DROOG' }
      ]
    }
  };

  const ACTUATORS = {
    closet_led: 'LED-strip Kastverlichting (Relais)',
    bath_fan: 'Badkamer Afzuigventilator ( Hoog )',
    office_wtw: 'WTW Ventilatieklep (Frisse Lucht)',
    desk_lamp: 'Slimme Bureaulamp',
    water_valve: 'Hoofdkraan Magneetklep DICHT + Sirene',
    frost_ribbon: 'Vorstbeveiliging Verwarmingslint (Buizen)',
    siren_only: 'Alleen Piepklein Zoemertje (12V)'
  };

  function evalSensor(sensorId, condVal, env) {
    switch (sensorId) {
      case 'reed_door':
        return condVal === 'open' ? env.doorOpen : !env.doorOpen;
      case 'pir':
        return condVal === 'motion' ? env.motion : !env.motion;
      case 'ldr_lux':
        if (condVal === 'lt_50') return env.lux < 50;
        if (condVal === 'lt_200') return env.lux < 200;
        if (condVal === 'lt_900') return env.lux < 900;
        if (condVal === 'gt_500') return env.lux > 500;
        return false;
      case 'humidity':
        if (condVal === 'gt_40') return env.rh > 40;
        if (condVal === 'gt_68') return env.rh > 68;
        if (condVal === 'gt_96') return env.rh > 96;
        return false;
      case 'temp':
        if (condVal === 'lt_4') return env.temp < 4;
        if (condVal === 'lt_19') return env.temp < 19;
        if (condVal === 'gt_24') return env.temp > 24;
        return false;
      case 'co2':
        if (condVal === 'gt_420') return env.co2 > 420;
        if (condVal === 'gt_1000') return env.co2 > 1000;
        if (condVal === 'gt_3500') return env.co2 > 3500;
        return false;
      case 'leak':
        return condVal === 'wet' ? env.leak : !env.leak;
      default:
        return false;
    }
  }

  const LEVELS = [
    {
      id: 0,
      roomTitle: 'MISSIE 1 · RAAMLOZE INLOOPKAST',
      mission: 'Deze inloopkast heeft géén ramen (altijd 0 lux). Zodra een bewoner de kastdeur opent om kleren te pakken, moet direct de LED-strip aangaan. Zodra de deur dichtgaat moet het licht weer uit.',
      hint: 'Omdat de kast altijd donker is (0 lux), heeft een lichtsensor geen zin! Gebruik het Magneetcontact op de deur (Deur = OPEN) en schakel de LED-strip Kastverlichting.',
      lesson: 'Een sensor moet passen bij de <strong>verandering</strong> die je wilt waarnemen. In een altijd donkere kast vertelt een lichtsensor (0 lux) je niet of iemand de kast gebruikt — een magneetcontact (reed-switch) op het kozijn wél, betrouwbaar en zonder sluipverbruik.',
      availableSensors: ['reed_door', 'ldr_lux', 'temp', 'humidity'],
      availableActuators: ['closet_led', 'bath_fan', 'siren_only'],
      channelsCount: 1,
      timeline: [
        { time: '07:30', label: 'Deur gaat open — kleren pakken', doorOpen: true, motion: true, lux: 0, temp: 19.5, rh: 48, co2: 460, leak: false, expect: { closet_led: true } },
        { time: '07:35', label: 'Deur weer dicht — naar school', doorOpen: false, motion: false, lux: 0, temp: 19.5, rh: 48, co2: 450, leak: false, expect: { closet_led: false } },
        { time: '14:00', label: 'Niemand thuis, kast gesloten', doorOpen: false, motion: false, lux: 0, temp: 20.0, rh: 46, co2: 430, leak: false, expect: { closet_led: false } },
        { time: '22:15', label: 'Deur open — pyjama pakken', doorOpen: true, motion: true, lux: 0, temp: 19.0, rh: 50, co2: 480, leak: false, expect: { closet_led: true } },
        { time: '22:20', label: 'Slaaptijd, kastdeur dicht', doorOpen: false, motion: false, lux: 0, temp: 19.0, rh: 50, co2: 470, leak: false, expect: { closet_led: false } }
      ]
    },
    {
      id: 1,
      roomTitle: 'MISSIE 2 · DE STOOM-BADKAMER',
      mission: 'Na het douchen blijft er dikke waterdamp (86 %RV) hangen terwijl de bewoner de badkamer al uit is! Zorg dat de Afzuigventilator draait zolang de lucht te vochtig is, maar NIET bij normale droge lucht (50 %RV).',
      hint: 'Kies NIET de PIR-bewegingssensor: zodra de bewoner na het douchen wegloopt stopt de ventilator anders terwijl het nog 86 %RV is! Gebruik de Luchtvochtigheidssensor met drempel > 68 %RV.',
      lesson: 'Dit is een klassieke installatiefout: als je badkamerventilatie koppelt aan <em>aanwezigheid (PIR)</em> of de <em>lichtschakelaar</em>, schakelt de afzuiging uit zodra je de badkamer verlaat — precies op het moment dat 86% luchtvochtigheid in schimmel verandert. Meten op de daadwerkelijke grootheid (%RV) lost het probleem op.',
      availableSensors: ['pir', 'humidity', 'temp', 'ldr_lux'],
      availableActuators: ['bath_fan', 'closet_led', 'frost_ribbon'],
      channelsCount: 1,
      timeline: [
        { time: '07:00', label: 'Ochtend voor het douchen (normale lucht)', doorOpen: false, motion: false, lux: 180, temp: 20.0, rh: 51, co2: 460, leak: false, expect: { bath_fan: false } },
        { time: '07:15', label: 'Bewoner staat onder hete douche!', doorOpen: false, motion: true, lux: 180, temp: 23.5, rh: 88, co2: 590, leak: false, expect: { bath_fan: true } },
        { time: '07:30', label: 'Bewoner is WEG, maar spiegel nog vol stoom!', doorOpen: false, motion: false, lux: 190, temp: 22.5, rh: 82, co2: 490, leak: false, expect: { bath_fan: true } },
        { time: '08:10', label: 'Badkamer is droog gezogen (52 %RV)', doorOpen: false, motion: false, lux: 320, temp: 20.5, rh: 52, co2: 440, leak: false, expect: { bath_fan: false } },
        { time: '19:00', label: 'Even handen wassen (geen stoom)', doorOpen: true, motion: true, lux: 80, temp: 20.0, rh: 54, co2: 500, leak: false, expect: { bath_fan: false } }
      ]
    },
    {
      id: 2,
      roomTitle: 'MISSIE 3 · STUDEERKAMER (2 KANALEN)',
      mission: 'Twee eisen tegelijk in het thuiskantoor! (1) Voorkom suffe hersenen: zet de WTW Ventilatieklep open zodra CO₂ boven 1000 ppm stijgt. (2) Zet de Slimme Bureaulamp aan zodra het schemert (< 200 lux).',
      hint: 'Gebruik Kanaal A voor de NDIR CO₂-sensor (> 1000 ppm → WTW Ventilatieklep) en Kanaal B voor de LDR Lichtsensor (< 200 lux → Slimme Bureaulamp). Pas op dat je CO₂ niet op > 420 ppm zet, want buitenlucht is al ~420 ppm!',
      lesson: 'Nu bestuur je meerdere onafhankelijke grootheden in dezelfde ruimte. Merk op dat <strong>temperatuur niets zegt over luchtkwaliteit (CO₂)</strong>: in de winter kan een kamer heerlijk koel zijn (19 °C), maar na twee uur gamen met gesloten raam zit je op 1600 ppm CO₂.',
      availableSensors: ['co2', 'temp', 'ldr_lux', 'pir', 'humidity'],
      availableActuators: ['office_wtw', 'desk_lamp', 'bath_fan', 'frost_ribbon'],
      channelsCount: 2,
      timeline: [
        { time: '09:00', label: 'Frisse ochtend, volop daglicht (550 lux)', doorOpen: false, motion: true, lux: 550, temp: 20.0, rh: 47, co2: 480, leak: false, expect: { office_wtw: false, desk_lamp: false } },
        { time: '11:30', label: '2,5 uur studeren met deur dicht (1420 ppm CO₂!)', doorOpen: false, motion: true, lux: 620, temp: 20.5, rh: 53, co2: 1420, leak: false, expect: { office_wtw: true, desk_lamp: false } },
        { time: '14:00', label: 'Lucht weer fris (610 ppm), zonnige middag', doorOpen: false, motion: true, lux: 580, temp: 21.0, rh: 46, co2: 610, leak: false, expect: { office_wtw: false, desk_lamp: false } },
        { time: '17:45', label: 'Zon zakt onder (95 lux), lucht nog fris', doorOpen: false, motion: true, lux: 95, temp: 20.0, rh: 48, co2: 690, leak: false, expect: { office_wtw: false, desk_lamp: true } },
        { time: '21:00', label: 'Avondstudie: donker (30 lux) ÉN hoge CO₂ (1280 ppm)', doorOpen: false, motion: true, lux: 30, temp: 20.5, rh: 54, co2: 1280, leak: false, expect: { office_wtw: true, desk_lamp: true } }
      ]
    },
    {
      id: 3,
      roomTitle: 'MISSIE 4 · ZOLDER MET WASMACHINE & VORST',
      mission: 'Op de onverwarmde zolder lopen waterleidingen langs de wasmachine. Beveilig het huis tegen TWEE rampen: (1) Als een slang knapt moet direct de Hoofdkraan Magneetklep DICHT + Sirene. (2) Als het vriest op zolder (< 4 °C) moet het Vorstbeveiliging Verwarmingslint aan.',
      hint: 'Alleen een zoemertje stopt geen 15 liter water per minuut als je niet thuis bent! Koppel Vloer-waterlekkagesensor (NAT) → Hoofdkraan Magneetklep DICHT + Sirene, en Temperatuursensor (< 4 °C) → Vorstbeveiliging Verwarmingslint.',
      lesson: 'Smarthomes draaien niet alleen om comfort (lampjes), maar ook om <strong>schadepreventie en autonome interventie</strong>. Een melding op je telefoon helpt niet als je in de trein zit terwijl een wasmachineslang klapt — een gemotoriseerde afsluiter (actuator) grijpt binnen één seconde fysiek in.',
      availableSensors: ['leak', 'humidity', 'temp', 'pir', 'reed_door'],
      availableActuators: ['water_valve', 'siren_only', 'frost_ribbon', 'closet_led'],
      channelsCount: 2,
      timeline: [
        { time: '12:00', label: 'Herfstdag (11 °C), wasmachine draait droog', doorOpen: false, motion: false, lux: 240, temp: 11.0, rh: 58, co2: 430, leak: false, expect: { water_valve: false, frost_ribbon: false } },
        { time: '16:00', label: 'Ojee! Aanvoerslang schiet los — water op vloer!', doorOpen: false, motion: false, lux: 110, temp: 10.0, rh: 72, co2: 430, leak: true, expect: { water_valve: true, frost_ribbon: false } },
        { time: '20:00', label: 'Slang gerepareerd, vloer droog (7 °C)', doorOpen: false, motion: false, lux: 10, temp: 7.0, rh: 54, co2: 430, leak: false, expect: { water_valve: false, frost_ribbon: false } },
        { time: '03:30', label: 'Strenge nachtvorst op zolder (1.8 °C)!', doorOpen: false, motion: false, lux: 0, temp: 1.8, rh: 49, co2: 420, leak: false, expect: { water_valve: false, frost_ribbon: true } },
        { time: '10:00', label: 'Zon verwarmt het dak weer naar 8.5 °C', doorOpen: false, motion: false, lux: 310, temp: 8.5, rh: 50, co2: 420, leak: false, expect: { water_valve: false, frost_ribbon: false } }
      ]
    }
  ];

  let currentLevelIdx = 0;
  let channelsConfig = [];
  let isSimulating = false;
  let hintUsedThisLevel = false;
  let attemptsThisLevel = 0;
  let previewSliceIdx = 0;
  let fastMode = false;
  let simTimer = null;

  function initChannelsForLevel(lvl) {
    channelsConfig = [];
    for (let i = 0; i < lvl.channelsCount; i++) {
      const sKey = lvl.availableSensors[i % lvl.availableSensors.length];
      channelsConfig.push({
        sensor: sKey,
        cond: SENSORS[sKey].options[0].val,
        actuator: lvl.availableActuators[i % lvl.availableActuators.length]
      });
    }
  }

  function renderLevelTabs() {
    const st = SHCore.getState().games.sensoren;
    const container = document.getElementById('g1-level-tabs');
    container.innerHTML = LEVELS.map((lvl, idx) => {
      const done = st.completedLevels.includes(idx);
      return `
        <button type="button" class="level-tab ${idx === currentLevelIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-idx="${idx}" id="g1-tab-${idx}">
          <span>Kamer ${idx + 1}</span>
          ${done ? '<span class="check">✓</span>' : ''}
        </button>
      `;
    }).join('');

    container.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSimulating) stopSim();
        SHCore.SHAudio.click();
        currentLevelIdx = Number(btn.dataset.idx);
        hintUsedThisLevel = false;
        loadLevel();
      });
    });
  }

  function renderTelemetry(env) {
    const strip = document.getElementById('g1-telemetry');
    strip.innerHTML = `
      <div class="telemetry-cell">
        <span class="telemetry-label">Lichtsterkte</span>
        <span class="telemetry-val">${env.lux} lux</span>
      </div>
      <div class="telemetry-cell">
        <span class="telemetry-label">Temperatuur</span>
        <span class="telemetry-val">${env.temp.toFixed(1)} °C</span>
      </div>
      <div class="telemetry-cell">
        <span class="telemetry-label">Luchtvocht</span>
        <span class="telemetry-val" style="color:${env.rh > 70 ? '#FBBF24' : '#F8FAFC'}">${env.rh} %RV</span>
      </div>
      <div class="telemetry-cell">
        <span class="telemetry-label">CO₂ Gehalte</span>
        <span class="telemetry-val" style="color:${env.co2 > 1000 ? '#F87171' : '#F8FAFC'}">${env.co2} ppm</span>
      </div>
      <div class="telemetry-cell">
        <span class="telemetry-label">Deur / PIR</span>
        <span class="telemetry-val">${env.doorOpen ? 'OPEN' : 'DICHT'} · ${env.motion ? '🚶' : '—'}</span>
      </div>
      <div class="telemetry-cell">
        <span class="telemetry-label">Vloersensor</span>
        <span class="telemetry-val" style="color:${env.leak ? '#F87171' : '#34D399'}">${env.leak ? '💧 NAT!' : 'DROOG'}</span>
      </div>
    `;
  }

  function g1Person(x, feetY, shirtColor) {
    const c = shirtColor || '#0F766E';
    return `
      <g transform="translate(${x}, ${feetY})">
        <path d="M-6,-22 L-7,-1 M6,-22 L7,-1" stroke="#263240" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M-11,-48 Q0,-53 11,-48 L13,-21 H-13 Z" fill="${c}"/>
        <path d="M-11,-45 L-16,-26 M11,-45 L16,-26" stroke="${c}" stroke-width="4.8" stroke-linecap="round"/>
        <circle cx="0" cy="-58" r="8" fill="#E5BE98"/>
        <path d="M-8,-59 Q0,-69 8,-59 Q4,-64 0,-64 Q-4,-64 -8,-59 Z" fill="#2B211B"/>
      </g>
    `;
  }

  function renderRoomSvg(lvlIdx, env, activeOutputs) {
    const svg = document.getElementById('g1-room-svg');
    const closetLed = Boolean(activeOutputs.closet_led);
    const bathFan = Boolean(activeOutputs.bath_fan);
    const wtwOpen = Boolean(activeOutputs.office_wtw);
    const deskLamp = Boolean(activeOutputs.desk_lamp);
    const valveClosed = Boolean(activeOutputs.water_valve);
    const frostOn = Boolean(activeOutputs.frost_ribbon);
    const sirenOnly = Boolean(activeOutputs.siren_only);
    const anyActive = Object.keys(activeOutputs).length > 0;

    const skyGradId = env.lux > 240 ? 'g1-sky-day' : (env.lux > 60 ? 'g1-sky-dusk' : 'g1-sky-night');

    const defs = `
      <defs>
        <linearGradient id="g1-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1A242F"/>
          <stop offset="1" stop-color="#131B24"/>
        </linearGradient>
        <linearGradient id="g1-wood-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4A3828"/>
          <stop offset="1" stop-color="#2F2319"/>
        </linearGradient>
        <linearGradient id="g1-tile-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2A3947"/>
          <stop offset="1" stop-color="#1B2631"/>
        </linearGradient>
        <linearGradient id="g1-sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2E6B9E"/>
          <stop offset="1" stop-color="#93C5FD"/>
        </linearGradient>
        <linearGradient id="g1-sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1E293B"/>
          <stop offset="0.6" stop-color="#6B444B"/>
          <stop offset="1" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="g1-sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#070B10"/>
          <stop offset="1" stop-color="#172230"/>
        </linearGradient>
        <linearGradient id="g1-led-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FEF3C7" stop-opacity="0.55"/>
          <stop offset="1" stop-color="#FBBF24" stop-opacity="0.02"/>
        </linearGradient>
        <radialGradient id="g1-warm-glow">
          <stop offset="0" stop-color="#FEF3C7" stop-opacity="0.75"/>
          <stop offset="1" stop-color="#FBBF24" stop-opacity="0"/>
        </radialGradient>
      </defs>
    `;

    let shell = `
      <rect x="42" y="24" width="516" height="202" rx="7" fill="url(#g1-wall)" stroke="#3B4958" stroke-width="3"/>
      <rect x="44" y="212" width="512" height="12" fill="url(#g1-wood-floor)"/>
      <line x1="44" y1="212" x2="556" y2="212" stroke="#64748B" stroke-width="1"/>
    `;

    let roomSpecific = '';

    if (lvlIdx === 0) {
      // MISSIE 1: RAAMLOZE INLOOPKAST
      roomSpecific = `
        <!-- Inbouwkast planken links -->
        <rect x="56" y="42" width="84" height="170" fill="#231B15" stroke="#5C4430" stroke-width="1.8"/>
        ${[82, 124, 166].map((py) => `<line x1="56" y1="${py}" x2="140" y2="${py}" stroke="#5C4430" stroke-width="2.5"/>`).join('')}
        <!-- Opgevouwen truien & schoenendozen -->
        <rect x="66" y="64" width="32" height="16" rx="3" fill="#0F766E"/><rect x="102" y="68" width="28" height="12" rx="2" fill="#D97706"/>
        <rect x="66" y="106" width="36" height="16" rx="3" fill="#3B82F6"/><rect x="66" y="96" width="34" height="9" rx="2" fill="#93C5FD"/>
        <rect x="66" y="148" width="30" height="16" rx="2" fill="#64748B"/><rect x="102" y="148" width="30" height="16" rx="2" fill="#475569"/>
        <ellipse cx="78" cy="206" rx="11" ry="5" fill="#1E293B"/><ellipse cx="104" cy="206" rx="11" ry="5" fill="#7C2D12"/>

        <!-- Chromen kledingroede + hangers -->
        <line x1="142" y1="78" x2="412" y2="78" stroke="#94A3B8" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="144" cy="78" r="3.5" fill="#CBD5E1"/><circle cx="410" cy="78" r="3.5" fill="#CBD5E1"/>
        ${[
          { x: 182, c: '#2563EB', h: 66, w: 30 },
          { x: 232, c: '#B45309', h: 78, w: 32 },
          { x: 282, c: '#0F766E', h: 60, w: 28 },
          { x: 332, c: '#BE123C', h: 72, w: 30 }
        ].map((g) => `
          <path d="M${g.x},78 C${g.x},71 ${g.x + 5},71 ${g.x + 2},75 L${g.x - 13},96 L${g.x + 13},96 L${g.x},78" fill="none" stroke="#CBD5E1" stroke-width="1.6"/>
          <path d="M${g.x - g.w / 2},96 Q${g.x},92 ${g.x + g.w / 2},96 L${g.x + g.w / 2 + 3},${96 + g.h} H${g.x - g.w / 2 - 3} Z" fill="${g.c}" opacity="0.92"/>
        `).join('')}

        <!-- Plafond LED-profiel + lichtbundel -->
        <rect x="210" y="26" width="136" height="8" rx="3" fill="#334155" stroke="#64748B" stroke-width="1"/>
        <rect x="216" y="31" width="124" height="3" rx="1.5" fill="${closetLed ? '#FEF08A' : '#1E293B'}"/>
        ${closetLed ? `
          <polygon points="216,34 340,34 416,212 142,212" fill="url(#g1-led-cone)"/>
          <circle cx="278" cy="54" r="48" fill="url(#g1-warm-glow)"/>
        ` : `
          <rect x="45" y="27" width="510" height="185" fill="#05080C" opacity="0.46"/>
        `}

        <!-- Lux-wandmodule -->
        <rect x="154" y="42" width="62" height="20" rx="4" fill="#0F172A" stroke="#334155" stroke-width="1"/>
        <text x="185" y="55" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="9">LDR: 0 lux</text>

        <!-- Kozijn + Draaideur rechts met Reed-magneetcontact -->
        <rect x="442" y="42" width="84" height="170" fill="#0B1016" stroke="#64748B" stroke-width="2"/>
        ${env.doorOpen ? `
          <!-- Opengezwaaide deur (perspectief) -->
          <polygon points="442,42 472,52 472,202 442,212" fill="#6D4C30" stroke="#A37B54" stroke-width="2"/>
          <circle cx="466" cy="130" r="3" fill="#FBBF24"/>
          <!-- Reed sensor (kozijn) en magneet (deur) uit elkaar -->
          <rect x="516" y="45" width="8" height="16" rx="2" fill="#FBBF24"/>
          <rect x="466" y="54" width="6" height="14" rx="2" fill="#94A3B8"/>
          <line x1="474" y1="60" x2="515" y2="53" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3 3"/>
        ` : `
          <!-- Gesloten deur -->
          <rect x="444" y="44" width="80" height="166" fill="#5C3F28" stroke="#8C6543" stroke-width="2"/>
          <rect x="454" y="56" width="60" height="64" rx="2" fill="none" stroke="#755236" stroke-width="1.5"/>
          <rect x="454" y="132" width="60" height="64" rx="2" fill="none" stroke="#755236" stroke-width="1.5"/>
          <circle cx="512" cy="130" r="3.5" fill="#FBBF24"/>
          <!-- Reed sensor en magneet tegen elkaar -->
          <rect x="516" y="45" width="8" height="16" rx="2" fill="#22C55E"/>
          <rect x="506" y="45" width="8" height="16" rx="2" fill="#CBD5E1"/>
        `}
        <rect x="430" y="28" width="112" height="17" rx="4" fill="#0F172A" stroke="${env.doorOpen ? '#FBBF24' : '#22C55E'}" stroke-width="1"/>
        <text x="486" y="39.5" text-anchor="middle" fill="${env.doorOpen ? '#FDE68A' : '#86EFAC'}" font-family="JetBrains Mono" font-size="9" font-weight="700">
          REED: ${env.doorOpen ? 'OPEN' : 'DICHT'}
        </text>

        ${env.motion ? g1Person(382, 212, '#0F766E') : ''}
      `;
    } else if (lvlIdx === 1) {
      // MISSIE 2: DE STOOM-BADKAMER
      const showering = env.rh > 84 && env.motion;
      const steamy = env.rh > 68;
      shell = `
        <rect x="42" y="24" width="516" height="202" rx="7" fill="#15202B" stroke="#3B4958" stroke-width="3"/>
        <!-- Badkamer tegelpatroon op achterwand -->
        ${[68, 104, 140, 176].map((ty) => `<line x1="44" y1="${ty}" x2="556" y2="${ty}" stroke="#1E2D3B" stroke-width="1"/>`).join('')}
        ${[110, 175, 240, 305, 370, 435, 500].map((tx) => `<line x1="${tx}" y1="26" x2="${tx}" y2="212" stroke="#1E2D3B" stroke-width="1"/>`).join('')}
        <rect x="44" y="212" width="512" height="12" fill="url(#g1-tile-floor)"/>
      `;
      roomSpecific = `
        <!-- Matglas badkamerraam links -->
        <rect x="64" y="54" width="76" height="66" rx="4" fill="url(#${skyGradId})" stroke="#64748B" stroke-width="3"/>
        <line x1="102" y1="54" x2="102" y2="120" stroke="#64748B" stroke-width="2"/>
        <rect x="66" y="56" width="72" height="62" fill="#E2E8F0" opacity="0.22"/>

        <!-- Wastafelmeubel + spiegel (beslaat bij stoom!) -->
        <rect x="174" y="60" width="78" height="62" rx="5" fill="${steamy ? '#64748B' : '#38BDF8'}" fill-opacity="${steamy ? '0.45' : '0.22'}" stroke="#94A3B8" stroke-width="2"/>
        ${steamy ? `
          <path d="M182,74 Q212,68 242,76 M184,92 Q215,86 240,95 M188,108 Q214,104 236,110" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round" opacity="0.55" fill="none"/>
          <text x="213" y="53" text-anchor="middle" fill="#FBBF24" font-family="JetBrains Mono" font-size="9">CONDENS!</text>
        ` : `<line x1="184" y1="110" x2="210" y2="70" stroke="#E2E8F0" stroke-width="2" opacity="0.35"/>`}
        <path d="M210,144 V133 Q210,128 216,128 H221" stroke="#CBD5E1" stroke-width="2.5" fill="none"/>
        <path d="M170,144 H256 L248,158 H178 Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.5"/>
        <rect x="178" y="158" width="70" height="54" rx="2" fill="#334155" stroke="#475569" stroke-width="1.5"/>
        <line x1="213" y1="158" x2="213" y2="212" stroke="#1E293B" stroke-width="1.5"/>

        <!-- Hygrometer (%RV sensor) aan de wand -->
        <rect x="274" y="64" width="66" height="44" rx="5" fill="#0F172A" stroke="${steamy ? '#FBBF24' : '#2DD4BF'}" stroke-width="1.5"/>
        <text x="307" y="79" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">%RV SENSOR</text>
        <text x="307" y="98" text-anchor="middle" fill="${steamy ? '#FBBF24' : '#F8FAFC'}" font-family="JetBrains Mono" font-size="13" font-weight="700">${env.rh}%</text>

        <!-- Inloopdouche met glazen wand & regendouche -->
        <rect x="358" y="42" width="118" height="170" fill="#93C5FD" fill-opacity="0.07" stroke="#64748B" stroke-width="2"/>
        <path d="M446,42 V54 H410" stroke="#CBD5E1" stroke-width="3" fill="none"/>
        <rect x="396" y="54" width="28" height="5" rx="2" fill="#CBD5E1"/>
        ${showering ? `
          <g stroke="#60A5FA" stroke-width="1.7" stroke-dasharray="5 6" class="g1-spray">
            <line x1="400" y1="62" x2="394" y2="206"/>
            <line x1="408" y1="62" x2="405" y2="206"/>
            <line x1="416" y1="62" x2="416" y2="206"/>
            <line x1="422" y1="62" x2="426" y2="206"/>
          </g>
        ` : ''}

        ${env.motion ? g1Person(showering ? 412 : 213, 212, '#0284C7') : ''}

        <!-- Opstijgende stoomwolken wanneer vochtig -->
        ${steamy ? `
          <g class="g1-steam" fill="#E2E8F0" opacity="0.32">
            <circle cx="385" cy="112" r="24"/><circle cx="412" cy="98" r="30"/><circle cx="442" cy="114" r="22"/>
          </g>
          <g class="g1-steam-b" fill="#E2E8F0" opacity="0.24">
            <circle cx="290" cy="132" r="22"/><circle cx="322" cy="122" r="26"/>
          </g>
        ` : ''}

        <!-- Afzuigventilator rechtsboven met roterende schoepen -->
        <g transform="translate(516, 82)">
          <rect x="-26" y="-26" width="52" height="52" rx="8" fill="#0F172A" stroke="${bathFan ? '#22C55E' : '#475569'}" stroke-width="2"/>
          <circle cx="0" cy="0" r="19" fill="#18222D" stroke="#334155" stroke-width="1.2"/>
          <g class="${bathFan ? 'g1-spin' : ''}" style="transform-origin: 0px 0px;">
            ${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-9" rx="4.2" ry="8" fill="${bathFan ? '#2DD4BF' : '#64748B'}" transform="rotate(${a})"/>`).join('')}
          </g>
          <circle cx="0" cy="0" r="3.5" fill="#CBD5E1"/>
          <text x="0" y="40" text-anchor="middle" fill="${bathFan ? '#4ADE80' : '#94A3B8'}" font-family="JetBrains Mono" font-size="9" font-weight="700">
            ${bathFan ? 'AFZUIGING AAN' : 'FAN UIT'}
          </text>
          ${bathFan ? `<path d="M-42,-6 H-30 M-42,6 H-30" stroke="#2DD4BF" stroke-width="1.8" stroke-dasharray="3 2" class="svg-flow-forward"/>` : ''}
        </g>
      `;
    } else if (lvlIdx === 2) {
      // MISSIE 3: STUDEERKAMER (2 KANALEN: CO2 -> WTW & LUX -> BUREAULAMP)
      const stuffy = env.co2 > 1000;
      roomSpecific = `
        <!-- Groot Raam met buitenlucht + vensterbankplant -->
        <rect x="62" y="46" width="132" height="96" rx="4" fill="url(#${skyGradId})" stroke="#64748B" stroke-width="3"/>
        <line x1="128" y1="46" x2="128" y2="142" stroke="#64748B" stroke-width="2.5"/>
        <line x1="62" y1="94" x2="194" y2="94" stroke="#64748B" stroke-width="2"/>
        ${env.lux > 240
          ? '<circle cx="96" cy="70" r="11" fill="#FDE68A"/><circle cx="96" cy="70" r="19" fill="url(#g1-warm-glow)"/>'
          : '<circle cx="164" cy="68" r="8" fill="#E2E8F0"/><circle cx="168" cy="65" r="7" fill="#0B1118"/>'}
        <rect x="56" y="142" width="144" height="6" rx="2" fill="#94A3B8"/>
        <!-- Kamerplant op vensterbank -->
        <polygon points="166,142 182,142 179,128 169,128" fill="#B45309"/>
        <path d="M174,128 Q165,116 170,110 Q176,118 174,128 M174,128 Q184,115 180,108 Q173,118 174,128" fill="#22C55E"/>
        <rect x="64" y="156" width="128" height="18" rx="4" fill="#0F172A" stroke="#334155"/>
        <text x="128" y="168.5" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="9">LDR: ${env.lux} lux</text>

        <!-- NDIR CO2 Wandmonitor -->
        <rect x="220" y="46" width="114" height="46" rx="6" fill="#0F172A" stroke="${stuffy ? '#EF4444' : '#2DD4BF'}" stroke-width="1.8"/>
        <text x="277" y="61" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">NDIR CO₂-SENSOR</text>
        <text x="277" y="81" text-anchor="middle" fill="${stuffy ? '#F87171' : '#4ADE80'}" font-family="JetBrains Mono" font-size="13" font-weight="700">${env.co2} ppm</text>
        ${stuffy ? `<rect x="45" y="27" width="510" height="185" fill="#7F1D1D" opacity="0.12" class="g1-pulse"/>` : ''}

        <!-- WTW Ventilatiekanaal + gemotoriseerde klep rechtsboven -->
        <rect x="424" y="42" width="120" height="36" rx="4" fill="#1E293B" stroke="${wtwOpen ? '#22C55E' : '#64748B'}" stroke-width="2"/>
        <!-- Klepblad -->
        <line x1="454" y1="${wtwOpen ? 52 : 46}" x2="454" y2="${wtwOpen ? 68 : 74}" stroke="${wtwOpen ? '#4ADE80' : '#F87171'}" stroke-width="3.5" transform="${wtwOpen ? 'rotate(62 454 60)' : ''}"/>
        <text x="500" y="57" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8">WTW KLEP</text>
        <text x="500" y="70" text-anchor="middle" fill="${wtwOpen ? '#4ADE80' : '#CBD5E1'}" font-family="JetBrains Mono" font-size="9.5" font-weight="700">${wtwOpen ? 'OPEN · FRIS' : 'GESLOTEN'}</text>
        ${wtwOpen ? `
          <path d="M420,54 C392,54 382,66 364,74 M420,66 C396,66 386,78 370,86" stroke="#2DD4BF" stroke-width="2" stroke-dasharray="4 3" fill="none" class="svg-flow-forward"/>
        ` : ''}

        <!-- Bureau, stoel, monitor & bureaulamp -->
        ${env.motion ? g1Person(312, 212, '#1D4ED8') : ''}
        <rect x="246" y="166" width="188" height="9" rx="2" fill="#8B5E34" stroke="#A47143" stroke-width="1"/>
        <rect x="258" y="175" width="7" height="37" fill="#475569"/><rect x="415" y="175" width="7" height="37" fill="#475569"/>
        <!-- Monitor -->
        <rect x="284" y="120" width="66" height="38" rx="3" fill="#0B1220" stroke="#94A3B8" stroke-width="2"/>
        <rect x="288" y="124" width="58" height="30" fill="#1E3A5F"/>
        <rect x="294" y="130" width="32" height="4" rx="1" fill="#60A5FA"/><rect x="294" y="138" width="44" height="4" rx="1" fill="#38BDF8" opacity="0.7"/>
        <rect x="313" y="158" width="8" height="8" fill="#64748B"/>
        <!-- Zwenkarm Bureaulamp -->
        ${deskLamp ? `
          <polygon points="384,126 336,166 428,166" fill="url(#g1-led-cone)"/>
          <circle cx="384" cy="126" r="28" fill="url(#g1-warm-glow)"/>
        ` : ''}
        <rect x="400" y="162" width="18" height="4" rx="1.5" fill="#94A3B8"/>
        <path d="M409,162 L418,136 L390,122" stroke="#CBD5E1" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
        <polygon points="378,128 394,118 398,126 382,134" fill="${deskLamp ? '#FBBF24' : '#475569'}" stroke="#CBD5E1" stroke-width="1"/>
      `;
    } else {
      // MISSIE 4: ZOLDER MET SCHUINE KAP, WASMACHINE, LEIDING & VORST
      const freezing = env.temp < 4;
      shell = `
        <rect x="42" y="24" width="516" height="202" rx="7" fill="#0E151D" stroke="#3B4958" stroke-width="3"/>
        <!-- Schuine zolderkap met houten gordingen -->
        <polygon points="44,112 300,26 556,112 556,212 44,212" fill="#16202B" stroke="#5C4430" stroke-width="3"/>
        <line x1="168" y1="71" x2="432" y2="71" stroke="#4A3728" stroke-width="5"/>
        <rect x="44" y="212" width="512" height="12" fill="url(#g1-wood-floor)"/>
      `;
      roomSpecific = `
        <!-- Dakraam links in schuine kap -->
        <polygon points="126,84 186,64 194,82 134,102" fill="url(#${skyGradId})" stroke="#94A3B8" stroke-width="2"/>
        <!-- Zolder-thermometer -->
        <rect x="242" y="82" width="116" height="34" rx="5" fill="#0F172A" stroke="${freezing ? '#38BDF8' : '#475569'}" stroke-width="1.5"/>
        <text x="300" y="95" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8">ZOLDERTEMP</text>
        <text x="300" y="110" text-anchor="middle" fill="${freezing ? '#38BDF8' : '#F8FAFC'}" font-family="JetBrains Mono" font-size="12" font-weight="700">
          ${env.temp.toFixed(1)} °C ${freezing ? '❄ VORST!' : ''}
        </text>

        <!-- Waterleiding langs knieschot + spiraal-verwarmingslint -->
        <line x1="66" y1="186" x2="534" y2="186" stroke="${frostOn ? '#EA580C' : (freezing ? '#38BDF8' : '#64748B')}" stroke-width="9" stroke-linecap="round"/>
        ${frostOn ? `
          <path d="M168,181 L182,191 M196,181 L210,191 M224,181 L238,191 M252,181 L266,191 M280,181 L294,191 M308,181 L322,191 M444,181 L458,191 M472,181 L486,191"
                stroke="#FDE047" stroke-width="2.5" stroke-linecap="round" class="g1-pulse"/>
          <text x="246" y="172" text-anchor="middle" fill="#FDBA74" font-family="JetBrains Mono" font-size="9" font-weight="700">VERWARMINGSLINT ACTIEF</text>
        ` : (freezing ? `
          <text x="246" y="172" text-anchor="middle" fill="#7DD3FC" font-family="JetBrains Mono" font-size="9" font-weight="700">❄ LEIDING DREIGT TE BEVRIEZEN!</text>
        ` : '')}

        <!-- Gemotoriseerde Hoofdkraan Magneetklep links + Sirene -->
        <g transform="translate(124, 186)">
          <rect x="-26" y="-22" width="52" height="34" rx="5" fill="${valveClosed ? '#7F1D1D' : '#1E293B'}" stroke="${valveClosed ? '#F87171' : '#94A3B8'}" stroke-width="2"/>
          <rect x="-6" y="-30" width="12" height="8" fill="#94A3B8"/>
          <line x1="-16" y1="-30" x2="16" y2="-30" stroke="${valveClosed ? '#EF4444' : '#22C55E'}" stroke-width="4" stroke-linecap="round"/>
          <text x="0" y="-1" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8.5" font-weight="700">KLEP</text>
          <text x="0" y="9" text-anchor="middle" fill="${valveClosed ? '#FCA5A5' : '#86EFAC'}" font-family="JetBrains Mono" font-size="8">${valveClosed ? 'DICHT!' : 'OPEN'}</text>
        </g>
        ${valveClosed ? `
          <g transform="translate(124, 134)" class="g1-blink">
            <circle cx="0" cy="0" r="14" fill="#EF4444" opacity="0.3"/>
            <path d="M-8,6 L-6,-6 H6 L8,6 Z" fill="#EF4444"/>
            <text x="0" y="-11" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="8.5" font-weight="700">ALARM!</text>
          </g>
        ` : ''}

        <!-- Wasmachine + losgeschoten slang + vloer-leksensor -->
        <rect x="352" y="122" width="76" height="90" rx="6" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
        <line x1="352" y1="140" x2="428" y2="140" stroke="#94A3B8" stroke-width="1.5"/>
        <rect x="358" y="127" width="20" height="8" rx="1.5" fill="#CBD5E1" stroke="#64748B" stroke-width="1"/>
        <circle cx="414" cy="131" r="4" fill="#475569"/>
        <circle cx="390" cy="174" r="22" fill="#1E293B" stroke="#64748B" stroke-width="3.5"/>
        <path d="M374,176 Q390,166 406,176 A16,16 0 0 1 374,176 Z" fill="#38BDF8" opacity="0.45"/>

        <!-- Vloer-waterlekkagesensor rechts naast wasmachine -->
        <rect x="448" y="203" width="38" height="9" rx="2" fill="#0F172A" stroke="${env.leak ? '#EF4444' : '#22C55E'}" stroke-width="1.5"/>
        <text x="467" y="199" text-anchor="middle" fill="${env.leak ? '#FCA5A5' : '#86EFAC'}" font-family="JetBrains Mono" font-size="8" font-weight="700">
          ${env.leak ? 'SONDE: NAT' : 'DROOG'}
        </text>

        ${env.leak ? `
          <ellipse cx="424" cy="215" rx="${valveClosed ? 42 : 76}" ry="6" fill="${valveClosed ? '#38BDF8' : '#0284C7'}" opacity="${valveClosed ? 0.45 : 0.88}"/>
          ${!valveClosed ? `
            <path d="M428,162 Q452,150 462,210 M428,162 Q442,168 444,212" stroke="#38BDF8" stroke-width="3" fill="none" stroke-dasharray="6 4" class="g1-spray"/>
          ` : ''}
          <rect x="312" y="96" width="224" height="19" rx="4" fill="${valveClosed ? '#14532D' : '#7F1D1D'}"/>
          <text x="424" y="109" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">
            ${valveClosed ? '✓ HOOFDKRAAN DICHT · LEK GESTOPT' : '🚨 SLANG LOS: 15 L/MIN OVER VLOER!'}
          </text>
        ` : ''}
      `;
    }

    const sirenBanner = sirenOnly ? `
      <g class="g1-blink">
        <rect x="58" y="34" width="166" height="19" rx="4" fill="#78350F" stroke="#FBBF24" stroke-width="1"/>
        <text x="141" y="47" text-anchor="middle" fill="#FEF08A" font-family="JetBrains Mono" font-size="9" font-weight="700">ZOEMERTJE PIEPT (12V)</text>
      </g>
    ` : '';

    // DIN-Rail PLC Strook onder de kamer (y = 236..288)
    const chALive = channelsConfig[0] && evalSensor(channelsConfig[0].sensor, channelsConfig[0].cond, env);
    const chBLive = channelsConfig[1] && evalSensor(channelsConfig[1].sensor, channelsConfig[1].cond, env);

    const dinPlcBar = `
      <!-- 35mm Metalen DIN-rail -->
      <rect x="56" y="257" width="488" height="10" rx="2" fill="#2A3644" stroke="#475569" stroke-width="1"/>
      <line x1="60" y1="262" x2="540" y2="262" stroke="#141C24" stroke-width="2"/>

      <!-- Bedrading Sensor -> PLC -> Actuator -->
      <path d="M96,226 V262 H208" fill="none" stroke="${anyActive ? '#38BDF8' : '#3A4756'}" stroke-width="2.4" stroke-dasharray="${anyActive ? '6 4' : 'none'}" class="${anyActive ? 'svg-flow-forward' : ''}"/>
      <path d="M392,262 H504 V226" fill="none" stroke="${anyActive ? '#22C55E' : '#3A4756'}" stroke-width="2.4" stroke-dasharray="${anyActive ? '6 4' : 'none'}" class="${anyActive ? 'svg-flow-forward' : ''}"/>
      <text x="104" y="251" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">24V INPUT</text>
      <text x="496" y="251" text-anchor="end" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">RELAIS OUTPUT</text>

      <!-- DIN-PLC Behuizing met schroefklemmen & kanaal-LEDs -->
      <rect x="208" y="236" width="184" height="52" rx="6" fill="#1B2530" stroke="${anyActive ? '#4ADE80' : '#526273'}" stroke-width="1.8"/>
      <!-- Bovenste & onderste schroefklemmen -->
      ${[222, 238, 254, 346, 362, 378].map((sx) => `
        <circle cx="${sx}" cy="243" r="3.2" fill="#64748B" stroke="#0F172A" stroke-width="0.8"/>
        <line x1="${sx - 2}" y1="243" x2="${sx + 2}" y2="243" stroke="#1E293B" stroke-width="1"/>
      `).join('')}
      <rect x="218" y="251" width="164" height="29" rx="3" fill="#0F161E" stroke="#2D3B4A" stroke-width="1"/>
      <circle cx="229" cy="260" r="2.8" fill="#22C55E"/>
      <text x="236" y="263" fill="#94A3B8" font-family="JetBrains Mono" font-size="7.5">PWR</text>
      <circle cx="268" cy="260" r="3" fill="${chALive ? '#FBBF24' : '#334155'}"/>
      <text x="275" y="263" fill="${chALive ? '#FDE68A' : '#64748B'}" font-family="JetBrains Mono" font-size="7.5">CH-A</text>
      ${channelsConfig.length > 1 ? `
        <circle cx="312" cy="260" r="3" fill="${chBLive ? '#FBBF24' : '#334155'}"/>
        <text x="319" y="263" fill="${chBLive ? '#FDE68A' : '#64748B'}" font-family="JetBrains Mono" font-size="7.5">CH-B</text>
      ` : ''}
      <text x="300" y="276" text-anchor="middle" fill="${anyActive ? '#86EFAC' : '#CBD5E1'}" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
        DIN-PLC: ${anyActive ? 'RELAIS GESLOTEN' : 'STANDBY'}
      </text>
    `;

    svg.innerHTML = defs + shell + roomSpecific + sirenBanner + dinPlcBar;
  }

  function renderChannelsForm() {
    const lvl = LEVELS[currentLevelIdx];
    const container = document.getElementById('g1-channels-container');

    container.innerHTML = channelsConfig.map((ch, idx) => {
      const sensorDef = SENSORS[ch.sensor];
      const sensorOpts = lvl.availableSensors.map((sId) =>
        `<option value="${sId}" ${sId === ch.sensor ? 'selected' : ''}>${SENSORS[sId].label}</option>`
      ).join('');

      const condOpts = sensorDef.options.map((o) =>
        `<option value="${o.val}" ${o.val === ch.cond ? 'selected' : ''}>${o.text}</option>`
      ).join('');

      const actOpts = lvl.availableActuators.map((aId) =>
        `<option value="${aId}" ${aId === ch.actuator ? 'selected' : ''}>${ACTUATORS[aId]}</option>`
      ).join('');

      return `
        <div class="channel-card">
          <div class="channel-head">
            <span>I/O KANAAL ${String.fromCharCode(65 + idx)}</span>
            <span id="g1-ch-live-${idx}" class="gate-pill false">○ IN RUST</span>
          </div>

          <div class="control-group">
            <label class="control-label" for="g1-sensor-${idx}">1. Kies Sensor (Input)</label>
            <select class="hw-select" id="g1-sensor-${idx}" data-ch="${idx}">
              ${sensorOpts}
            </select>
          </div>

          <div class="control-group">
            <label class="control-label" for="g1-cond-${idx}">2. Kies Drempelwaarde (Wanneer actief?)</label>
            <select class="hw-select" id="g1-cond-${idx}" data-ch="${idx}">
              ${condOpts}
            </select>
          </div>

          <div class="io-flow-arrow">▼ Stuurt 24V / Relais signaal naar ▼</div>

          <div class="control-group" style="margin-bottom:0;">
            <label class="control-label" for="g1-act-${idx}">3. Kies Actuator (Output)</label>
            <select class="hw-select" id="g1-act-${idx}" data-ch="${idx}">
              ${actOpts}
            </select>
          </div>
        </div>
      `;
    }).join('');

    channelsConfig.forEach((_, idx) => {
      document.getElementById(`g1-sensor-${idx}`).addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        const newSensor = e.target.value;
        channelsConfig[idx].sensor = newSensor;
        channelsConfig[idx].cond = SENSORS[newSensor].options[0].val;
        renderChannelsForm();
        previewCurrentState();
      });

      document.getElementById(`g1-cond-${idx}`).addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        channelsConfig[idx].cond = e.target.value;
        previewCurrentState();
      });

      document.getElementById(`g1-act-${idx}`).addEventListener('change', (e) => {
        SHCore.SHAudio.connect();
        channelsConfig[idx].actuator = e.target.value;
        previewCurrentState();
      });
    });
  }

  function computeOutputsForEnv(env) {
    const out = {};
    channelsConfig.forEach((ch) => {
      const triggered = evalSensor(ch.sensor, ch.cond, env);
      if (triggered) {
        out[ch.actuator] = true;
      }
    });
    return out;
  }

  function updateChannelBadges(env) {
    channelsConfig.forEach((ch, idx) => {
      const pill = document.getElementById(`g1-ch-live-${idx}`);
      if (!pill) return;
      const active = evalSensor(ch.sensor, ch.cond, env);
      pill.className = `gate-pill ${active ? 'true' : 'false'}`;
      pill.textContent = active ? '● RELAIS AAN' : '○ IN RUST';
    });
  }

  function renderSandboxChips() {
    const lvl = LEVELS[currentLevelIdx];
    const bar = document.getElementById('g1-sandbox-chips');
    if (!bar) return;
    bar.innerHTML = `<span style="color:#94A3B8;">Proefmoment:</span>` + lvl.timeline.map((step, i) => `
      <button type="button" class="sandbox-chip ${i === previewSliceIdx ? 'active' : ''}" data-sidx="${i}" title="${step.label}">
        ${step.time}
      </button>
    `).join('');

    bar.querySelectorAll('.sandbox-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSimulating) return;
        SHCore.SHAudio.click();
        previewSliceIdx = Number(btn.getAttribute('data-sidx'));
        renderSandboxChips();
        previewCurrentState();
      });
    });
  }

  function previewCurrentState() {
    const lvl = LEVELS[currentLevelIdx];
    const env = lvl.timeline[previewSliceIdx] || lvl.timeline[0];
    const shortLbl = env.label.length > 34 ? `${env.label.slice(0, 33)}…` : env.label;
    document.getElementById('g1-clock-readout').textContent = `PROEFSTAND: ${env.time} · ${shortLbl}`;
    renderTelemetry(env);
    updateChannelBadges(env);
    renderRoomSvg(currentLevelIdx, env, computeOutputsForEnv(env));
  }

  function appendLog(time, tagType, tagLabel, msg) {
    const log = document.getElementById('g1-event-log');
    const row = document.createElement('div');
    row.className = 'log-entry';
    row.innerHTML = `
      <span class="log-time">[${time}]</span>
      <span class="log-tag ${tagType}">${tagLabel}</span>
      <span>${msg}</span>
    `;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function setFeedback(type, html) {
    SHCore.notifyFeedback(document.getElementById('g1-feedback'), type, html);
  }

  function stopSim() {
    if (simTimer) clearInterval(simTimer);
    simTimer = null;
    isSimulating = false;
    const btn = document.getElementById('btn-run-sim-g1');
    if (btn) {
      btn.disabled = false;
      btn.textContent = '▶ Test Kamer (24u Simulatie)';
    }
  }

  function runSimulation() {
    if (isSimulating) return;
    SHCore.SHAudio.click();
    attemptsThisLevel++;
    setFeedback('', '');
    const lvl = LEVELS[currentLevelIdx];
    const log = document.getElementById('g1-event-log');
    log.innerHTML = '';

    isSimulating = true;
    const runBtn = document.getElementById('btn-run-sim-g1');
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Simulatie draait...';

    let stepIdx = 0;
    let firstFailure = null;

    function executeStep() {
      const step = lvl.timeline[stepIdx];
      previewSliceIdx = stepIdx;
      renderSandboxChips();
      document.getElementById('g1-clock-readout').textContent = `KLOK: ${step.time} (${stepIdx + 1}/${lvl.timeline.length})`;
      document.getElementById('g1-sim-progress').textContent = `Testmoment ${stepIdx + 1} van ${lvl.timeline.length}`;

      const actual = computeOutputsForEnv(step);
      renderTelemetry(step);
      updateChannelBadges(step);
      renderRoomSvg(currentLevelIdx, step, actual);

      let stepOk = true;
      let stepReason = '';

      for (const [reqAct, shouldBeOn] of Object.entries(step.expect)) {
        const isOn = Boolean(actual[reqAct]);
        if (isOn !== shouldBeOn) {
          stepOk = false;
          stepReason = shouldBeOn
            ? `Actuator "${ACTUATORS[reqAct]}" bleef UIT tijdens: ${step.label}.`
            : `Actuator "${ACTUATORS[reqAct]}" bleef onnodig AAN tijdens: ${step.label} (energieverspilling/verkeerde drempel!).`;
          break;
        }
      }

      if (stepOk) {
        for (const actKey of Object.keys(actual)) {
          if (!(actKey in step.expect)) {
            stepOk = false;
            stepReason = `Verkeerde actuator "${ACTUATORS[actKey]}" schakelde in om ${step.time}!`;
            break;
          }
        }
      }

      const led = document.getElementById('g1-sim-led');
      if (stepOk) {
        SHCore.SHAudio.click();
        led.className = 'led-dot green';
        appendLog(step.time, 'ok', 'PASS', `${step.label} → I/O klopt.`);
      } else {
        SHCore.SHAudio.error();
        led.className = 'led-dot red';
        appendLog(step.time, 'err', 'FOUT', stepReason);
        if (!firstFailure) firstFailure = { time: step.time, reason: stepReason };
      }

      stepIdx++;
      if (stepIdx >= lvl.timeline.length) {
        stopSim();
        finishEvaluation(firstFailure);
      }
    }

    simTimer = setInterval(executeStep, fastMode ? 330 : 700);
    executeStep();
  }

  function finishEvaluation(firstFailure) {
    const lvl = LEVELS[currentLevelIdx];
    if (firstFailure) {
      setFeedback('error', `<strong>Simulatie afgekeurd rond ${firstFailure.time}:</strong><br>${firstFailure.reason}`);
      document.getElementById('g1-sim-progress').textContent = 'Test mislukt — pas je configuratie aan';
      return;
    }

    const firstTryBonus = attemptsThisLevel === 1 && !hintUsedThisLevel;
    setFeedback('success', `<strong>✓ Alle 5 testmomenten van de dag foutloos doorstaan! ${firstTryBonus ? '(+50 XP Eerste-Poging Bonus!)' : ''}</strong>`);
    document.getElementById('g1-sim-progress').textContent = '100% Geslaagd!';
    SHCore.completeLevel('sensoren', currentLevelIdx, { hintUsed: hintUsedThisLevel, bonus: firstTryBonus });
    renderLevelTabs();

    const isLast = currentLevelIdx >= LEVELS.length - 1;
    const qs = window.location.search.includes('embed=1') ? '?embed=1' : '';
    SHCore.showDebriefModal({
      kicker: `Kamer ${currentLevelIdx + 1} Voltooid`,
      title: 'Kamer-automatisering Goedgekeurd!',
      bodyHtml: `<p>Je DIN-rail controller heeft gedurende de volledige 24-uurs cyclus op het juiste moment geschakeld zonder onnodig energieverbruik of valse alarmen.</p>`,
      lessonHtml: lvl.lesson,
      nextLabel: isLast ? 'Door naar Game 02: Signaal & Mesh →' : `Volgende Kamer (Kamer ${currentLevelIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = `./protocollen.html${qs}`;
        } else {
          currentLevelIdx++;
          hintUsedThisLevel = false;
          loadLevel();
        }
      }
    });
  }

  function loadLevel() {
    const lvl = LEVELS[currentLevelIdx];
    previewSliceIdx = 0;
    attemptsThisLevel = 0;
    document.getElementById('g1-room-name').textContent = lvl.roomTitle;
    document.getElementById('g1-mission-kicker').textContent = `OPDRACHT KAMER ${currentLevelIdx + 1} VAN ${LEVELS.length}`;
    document.getElementById('g1-mission-desc').textContent = lvl.mission;
    document.getElementById('g1-sim-led').className = 'led-dot green';
    document.getElementById('g1-event-log').innerHTML = '<div class="log-entry"><span class="log-time">[READY]</span><span class="log-tag info">TIP</span><span>Klik op de tijden onder de kamer om je instellingen live te testen, of start direct de 24u Simulatie!</span></div>';
    setFeedback('', '');

    initChannelsForLevel(lvl);
    renderLevelTabs();
    renderChannelsForm();
    renderSandboxChips();
    previewCurrentState();
  }

  const speedBtn = document.getElementById('btn-speed-g1');
  if (speedBtn) {
    speedBtn.addEventListener('click', () => {
      SHCore.SHAudio.click();
      fastMode = !fastMode;
      speedBtn.textContent = fastMode ? '⏩ Snelheid: 2×' : '⏩ Snelheid: 1×';
      speedBtn.classList.toggle('active', fastMode);
    });
  }

  document.getElementById('btn-run-sim-g1').addEventListener('click', runSimulation);

  document.getElementById('btn-reset-g1').addEventListener('click', () => {
    if (isSimulating) stopSim();
    SHCore.SHAudio.click();
    loadLevel();
  });

  function triggerHintG1() {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    const lvl = LEVELS[currentLevelIdx];
    setFeedback('warn', `<strong>💡 Monteur-tip:</strong> ${lvl.hint}`);
  }

  document.getElementById('btn-hint-g1').addEventListener('click', triggerHintG1);

  document.getElementById('btn-theory-g1').addEventListener('click', () => {
    SHCore.showTheoryModal('Sensoren, Drempelwaarden & Actuatoren', [
      {
        term: 'Sensor (Input)',
        desc: 'Een elektronisch zintuig dat een fysieke grootheid omzet in een elektrisch of digitaal signaal. Voorbeelden: PIR (infrarood warmtebeweging), LDR (licht in lux), NDIR (CO₂ in ppm), Reed-contact (magnetisch open/dicht).'
      },
      {
        term: 'Digitaal vs Analoog / Meetwaarde',
        desc: 'Een deurcontact of lekkagesensor kent twee standen (0 of 1 / Open of Dicht). Een temperatuur-, licht- of vochtsensor levert een getal (bijv. 74 %RV) waarvoor je een drempelwaarde (threshold) moet kiezen.'
      },
      {
        term: 'Actuator (Output)',
        desc: 'De "spier" van het smarthome die fysiek iets verandert in de ruimte: een relais dat een lamp schakelt, een elektromotor in een ventilatiebox, of een magneetklep die een waterleiding afsluit.'
      },
      {
        term: 'De juiste grootheid meten',
        desc: 'Veel slechte smarthomes meten het verkeerde: bijvoorbeeld een tijdklok of bewegingssensor voor ventilatie gebruiken in plaats van daadwerkelijk %RV of CO₂ meten.'
      }
    ]);
  });

  currentLevelIdx = SHCore.getInitialLevelIndex('sensoren', LEVELS.length);
  SHCore.bindKeyboardShortcuts({
    onLevel: (idx) => {
      if (idx < LEVELS.length && idx !== currentLevelIdx) {
        if (isSimulating) stopSim();
        SHCore.SHAudio.click();
        currentLevelIdx = idx;
        hintUsedThisLevel = false;
        loadLevel();
      }
    },
    onPrimary: runSimulation,
    onHint: triggerHintG1
  });

  loadLevel();
})();
