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
      const firstSensor = lvl.availableSensors[0];
      channelsConfig.push({
        sensor: firstSensor,
        cond: SENSORS[firstSensor].options[0].val,
        actuator: lvl.availableActuators[0]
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

  function renderRoomSvg(lvlIdx, env, activeOutputs) {
    const svg = document.getElementById('g1-room-svg');
    const skyColor = env.lux > 220 ? '#38BDF8' : (env.lux > 60 ? '#1E3A5F' : '#0B1017');
    const lightOn = Boolean(activeOutputs.closet_led || activeOutputs.desk_lamp);
    const fanOn = Boolean(activeOutputs.bath_fan || activeOutputs.office_wtw);
    const valveClosed = Boolean(activeOutputs.water_valve);
    const frostOn = Boolean(activeOutputs.frost_ribbon);
    const sirenOnly = Boolean(activeOutputs.siren_only);

    let roomSpecific = '';

    if (lvlIdx === 0) {
      // Walk-in closet
      roomSpecific = `
        <!-- Kledingrek -->
        <line x1="120" y1="95" x2="360" y2="95" stroke="#64748B" stroke-width="5"/>
        <path d="M160,95 L145,130 L175,130 Z" fill="#475569"/>
        <rect x="148" y="130" width="24" height="55" rx="3" fill="#3B82F6"/>
        <path d="M220,95 L205,130 L235,130 Z" fill="#475569"/>
        <rect x="208" y="130" width="24" height="62" rx="3" fill="#E05A1B"/>
        <path d="M280,95 L265,130 L295,130 Z" fill="#475569"/>
        <rect x="268" y="130" width="24" height="50" rx="3" fill="#14B8A6"/>
        <!-- Kastdeur rechts -->
        <rect x="${env.doorOpen ? 485 : 445}" y="75" width="${env.doorOpen ? 18 : 55}" height="155" fill="#785A3C" stroke="#B48A60" stroke-width="2"/>
        <circle cx="445" cy="82" r="5" fill="${env.doorOpen ? '#FBBF24' : '#22C55E'}"/>
        <text x="438" y="68" fill="#94A3B8" font-family="JetBrains Mono" font-size="10">REED: ${env.doorOpen ? 'OPEN' : 'DICHT'}</text>
      `;
    } else if (lvlIdx === 1) {
      // Bathroom
      roomSpecific = `
        <!-- Raam -->
        <rect x="90" y="75" width="75" height="65" rx="4" fill="${skyColor}" stroke="#64748B" stroke-width="3"/>
        <!-- Douchecabine -->
        <rect x="360" y="70" width="120" height="160" fill="rgba(148,163,184,0.08)" stroke="#64748B" stroke-width="2"/>
        <path d="M420,70 L420,88 L405,96" stroke="#94A3B8" stroke-width="3" fill="none"/>
        ${env.rh > 84 && env.motion ? `
          <line x1="408" y1="102" x2="400" y2="195" stroke="#60A5FA" stroke-width="2" stroke-dasharray="5 5"/>
          <line x1="416" y1="102" x2="416" y2="195" stroke="#60A5FA" stroke-width="2" stroke-dasharray="5 5"/>
        ` : ''}
        ${env.rh > 68 ? `
          <circle cx="260" cy="120" r="38" fill="rgba(226,232,240,0.14)"/>
          <circle cx="310" cy="105" r="46" fill="rgba(226,232,240,0.16)"/>
          <text x="245" y="118" fill="#E2E8F0" font-family="JetBrains Mono" font-size="11">STOOM ${env.rh}% RV</text>
        ` : ''}
        <!-- Afzuigventilator -->
        <g transform="translate(515, 95)">
          <rect x="-22" y="-22" width="44" height="44" rx="6" fill="#1E293B" stroke="${fanOn ? '#22C55E' : '#64748B'}" stroke-width="2"/>
          <circle cx="0" cy="0" r="14" fill="none" stroke="${fanOn ? '#34D399' : '#64748B'}" stroke-width="2" stroke-dasharray="8 6"/>
          <text x="-28" y="36" fill="${fanOn ? '#34D399' : '#94A3B8'}" font-family="JetBrains Mono" font-size="9">${fanOn ? 'FAN AAN' : 'FAN UIT'}</text>
        </g>
      `;
    } else if (lvlIdx === 2) {
      // Study office
      roomSpecific = `
        <!-- Groot Raam -->
        <rect x="80" y="70" width="120" height="85" rx="4" fill="${skyColor}" stroke="#64748B" stroke-width="3"/>
        <text x="92" y="172" fill="#94A3B8" font-family="JetBrains Mono" font-size="10">BUITENLICHT: ${env.lux} LUX</text>
        <!-- Bureau + Bureaulamp -->
        <rect x="260" y="175" width="160" height="10" fill="#8B5E34"/>
        <line x1="275" y1="185" x2="275" y2="230" stroke="#64748B" stroke-width="4"/>
        <line x1="405" y1="185" x2="405" y2="230" stroke="#64748B" stroke-width="4"/>
        <!-- Monitor -->
        <rect x="305" y="135" width="56" height="36" rx="3" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
        <!-- Bureaulamp -->
        <path d="M385,175 L395,142 L372,138" stroke="#CBD5E1" stroke-width="3" fill="none"/>
        <circle cx="370" cy="140" r="7" fill="${activeOutputs.desk_lamp ? '#FBBF24' : '#475569'}"/>
        ${activeOutputs.desk_lamp ? '<polygon points="370,142 335,175 400,175" fill="rgba(251,191,36,0.25)"/>' : ''}
        <!-- WTW Klep -->
        <rect x="470" y="72" width="70" height="36" rx="5" fill="#1E293B" stroke="${fanOn ? '#22C55E' : '#64748B'}" stroke-width="2"/>
        <text x="505" y="94" text-anchor="middle" fill="${fanOn ? '#34D399' : '#94A3B8'}" font-family="JetBrains Mono" font-size="10">${fanOn ? 'WTW OPEN' : 'WTW DICHT'}</text>
        ${env.co2 > 1000 ? `<text x="265" y="112" fill="#F87171" font-family="JetBrains Mono" font-size="11" font-weight="700">⚠ BEDOMPT: ${env.co2} ppm CO₂</text>` : ''}
      `;
    } else {
      // Attic with washing machine & water pipes
      roomSpecific = `
        <!-- Waterleiding langs muur -->
        <line x1="80" y1="195" x2="520" y2="195" stroke="${frostOn ? '#F97316' : (env.temp < 4 ? '#38BDF8' : '#64748B')}" stroke-width="8"/>
        <text x="85" y="183" fill="${frostOn ? '#FDBA74' : '#94A3B8'}" font-family="JetBrains Mono" font-size="10">
          WATERLEIDING (${env.temp.toFixed(1)} °C) ${frostOn ? '· VERWARMINGSLINT AAN 🔥' : ''}
        </text>
        <!-- Magneetklep links -->
        <rect x="115" y="178" width="44" height="32" rx="4" fill="${valveClosed ? '#991B1B' : '#1E293B'}" stroke="${valveClosed ? '#F87171' : '#94A3B8'}" stroke-width="2"/>
        <text x="137" y="198" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="9">${valveClosed ? 'DICHT!' : 'OPEN'}</text>
        <!-- Wasmachine -->
        <rect x="330" y="135" width="76" height="92" rx="6" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
        <circle cx="368" cy="184" r="22" fill="#1E293B" stroke="#475569" stroke-width="3"/>
        ${env.leak ? `
          <ellipse cx="368" cy="232" rx="75" ry="10" fill="${valveClosed ? 'rgba(56,189,248,0.35)' : '#0284C7'}"/>
          <text x="305" y="122" fill="#F87171" font-family="JetBrains Mono" font-size="11" font-weight="700">
            ${valveClosed ? '✓ LEK GESTOPT DOOR KLEP!' : '🚨 WATER STROOMT OVER ZOLDER!'}
          </text>
        ` : ''}
      `;
    }

    const anyActive = Object.keys(activeOutputs).length > 0;
    svg.innerHTML = `
      <!-- Kamer kader -->
      <rect x="55" y="38" width="490" height="192" rx="6" fill="#161F28" stroke="#3B4958" stroke-width="2.5"/>
      <!-- Plafondlamp gloed indien closet_led -->
      ${activeOutputs.closet_led ? '<circle cx="250" cy="68" r="85" fill="rgba(251,191,36,0.22)"/>' : ''}
      <rect x="225" y="39" width="50" height="8" rx="3" fill="${activeOutputs.closet_led ? '#FBBF24' : '#334155'}"/>

      ${roomSpecific}

      <!-- Bewoner icoon wanneer motion=true -->
      ${env.motion ? `
        <g transform="translate(205, 158)">
          <circle cx="0" cy="0" r="10" fill="#FBBF24"/>
          <path d="M-12,32 C-12,15 12,15 12,32 Z" fill="#FBBF24"/>
          <text x="-26" y="46" fill="#FDE68A" font-family="JetBrains Mono" font-size="9">AANWEZIG</text>
        </g>
      ` : ''}

      ${sirenOnly ? '<text x="72" y="60" fill="#FBBF24" font-family="JetBrains Mono" font-size="11">🔔 PIEP-ZOEMERTJE AAN</text>' : ''}

      <!-- Live DIN-Controller Signaalbalk onderin -->
      <rect x="235" y="242" width="130" height="28" rx="5" fill="#1E293B" stroke="${anyActive ? '#4ADE80' : '#475569'}" stroke-width="1.8"/>
      <text x="300" y="260" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="9" font-weight="700">
        DIN-PLC: ${anyActive ? 'RELAIS AAN' : 'STANDBY'}
      </text>
      <line x1="85" y1="256" x2="235" y2="256" stroke="${anyActive ? '#38BDF8' : '#334155'}" stroke-width="2.2" class="${anyActive ? 'svg-flow-forward' : ''}"/>
      <line x1="365" y1="256" x2="515" y2="256" stroke="${anyActive ? '#4ADE80' : '#334155'}" stroke-width="2.2" class="${anyActive ? 'svg-flow-forward' : ''}"/>
      <text x="85" y="250" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">SENSOR INPUT</text>
      <text x="515" y="250" text-anchor="end" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5">ACTUATOR 24V/230V</text>
    `;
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
            <span style="color:var(--accent-orange);">INPUT → CONTROLLER → OUTPUT</span>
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
    document.getElementById('g1-clock-readout').textContent = `PROEFSTAND: ${env.time} · ${env.label.slice(0, 26)}`;
    renderTelemetry(env);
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
    const fb = document.getElementById('g1-feedback');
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

    executeStep();
    simTimer = setInterval(executeStep, fastMode ? 330 : 700);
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
    SHCore.showDebriefModal({
      kicker: `Kamer ${currentLevelIdx + 1} Voltooid`,
      title: 'Kamer-automatisering Goedgekeurd!',
      bodyHtml: `<p>Je DIN-rail controller heeft gedurende de volledige 24-uurs cyclus op het juiste moment geschakeld zonder onnodig energieverbruik of valse alarmen.</p>`,
      lessonHtml: lvl.lesson,
      nextLabel: isLast ? 'Door naar Game 02: Signaal & Mesh →' : `Volgende Kamer (Kamer ${currentLevelIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = './protocollen.html';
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

  document.getElementById('btn-hint-g1').addEventListener('click', () => {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    const lvl = LEVELS[currentLevelIdx];
    setFeedback('warn', `<strong>💡 Monteur-tip:</strong> ${lvl.hint}`);
  });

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

  loadLevel();
})();
