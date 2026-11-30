/* ==========================================================================
   GAME 03: LOGICA LAB — Live Scène-illustraties per praktijk-scenario
   Tekent per uitdaging een geanimeerde SVG-scène (oprit, woonkamer,
   inbraakalarm, zonnescherm) die laat zien wat jouw regel in huis doet.
   ========================================================================== */

(function () {
  'use strict';

  const W = 560;
  const H = 210;
  const STRIP_Y = 186;
  const FONT = 'JetBrains Mono, monospace';

  /* ---------- Scenario-data (omgeving + gewenst/fout gedrag) ---------- */
  const SCENE_DATA = [
    {
      kind: 'driveway',
      idle: 'off',
      states: { on: 'SCHIJNWERPER 50W: AAN', off: 'SCHIJNWERPER 50W: UIT' },
      scenarios: [
        { t: '21:30', label: 'Pakketbezorger op de oprit', sky: 'night', actor: 'courier', good: 'on', bad: 'off', sensors: 'PIR: BEWEGING · 3 lux' },
        { t: '13:00', label: 'Postbode in felle zon', sky: 'day', actor: 'mail', good: 'off', bad: 'on', sensors: 'PIR: BEWEGING · 18.000 lux' },
        { t: '17:30', label: 'Zonsondergang, lege oprit', sky: 'dusk', actor: null, good: 'off', bad: 'on', sensors: 'PIR: RUST · 60 lux' },
        { t: '23:00', label: 'Fiets parkeren (45 sec)', sky: 'night', actor: 'cyclist', good: 'on', bad: 'off', sensors: 'PIR: BEWEGING · t = 40 s' },
        { t: '01:15', label: '10 min nadat de kat er liep', sky: 'night', actor: 'paws', good: 'off', bad: 'on', sensors: 'PIR: 10 MIN RUST · 1 lux' }
      ]
    },
    {
      kind: 'living',
      idle: 'on',
      states: { on: 'WOONKAMERLICHT: AAN (100%)', dim: 'WOONKAMERLICHT: DIMT NAAR 20%', off: 'WOONKAMERLICHT: UIT (0%)' },
      scenarios: [
        { t: '19:30', label: 'Gezin 20 min boven', people: 'none', tv: false, reading: false, good: 'off', bad: 'on', sensors: 'PIR: 20 MIN RUST · TV 0 W' },
        { t: '20:45', label: 'Filmavond, doodstil', people: 'family', tv: true, reading: false, good: 'on', bad: 'off', sensors: 'PIR: 25 MIN RUST · TV 85 W' },
        { t: '21:30', label: 'Oma leest een boek', people: 'oma', tv: false, reading: true, good: 'on', bad: 'off', sensors: 'PIR: RUST · LEESMODUS AAN' },
        { t: '18:15', label: '90 sec stil bij het aanrecht', people: 'counter', tv: false, reading: false, good: 'on', bad: 'off', sensors: 'PIR: 90 S RUST · TV 0 W' },
        { t: '22:15', label: 'Gast op zijn telefoon', people: 'guest', tv: false, reading: false, good: 'dim', bad: 'off', sensors: 'PIR: 10 MIN RUST · TV 0 W' }
      ]
    },
    {
      kind: 'alarm',
      idle: 'off',
      states: { on: 'SIRENE 110 dB: LOEIT + PUSH', off: 'SIRENE: STIL' },
      scenarios: [
        { t: '14:10', label: 'Inbraak via achterdeur', sky: 'day', armed: true, actor: 'burglar-door', door: 'open', good: 'on', bad: 'off', sensors: 'DEURCONTACT: OPEN · GEWAPEND' },
        { t: '03:00', label: 'Ruit ingeslagen (vakantie)', sky: 'night', armed: true, actor: 'burglar-window', glass: true, good: 'on', bad: 'off', sensors: 'GLASBREUK: JA · GEWAPEND' },
        { t: '11:20', label: 'Minoes springt op tafel', sky: 'day', armed: true, actor: 'cat', good: 'off', bad: 'on', sensors: 'PIR: BEWEGING · DEUR DICHT' },
        { t: '18:30', label: 'Tuindeur open tijdens koken', sky: 'dusk', armed: false, actor: 'resident-door', door: 'open', good: 'off', bad: 'on', sensors: 'DEURCONTACT: OPEN · ONTWAPEND' },
        { t: '17:50', label: 'Thuiskomst, pincode na 9 s', sky: 'dusk', armed: true, actor: 'resident-keypad', door: 'open', good: 'off', bad: 'on', sensors: 'DEUR OPEN · PIN OK na 9 s' }
      ]
    },
    {
      kind: 'awning',
      idle: 'in',
      states: { out: 'ZONNESCHERM: UITGEROLD', in: 'ZONNESCHERM: INGETROKKEN', 'in-hot': 'ZONNESCHERM: DICHT · WOONKAMER 29 °C', flap: 'ZONNESCHERM: KLAPPERT! MOTOR HEET', broken: 'ZONNESCHERM: UIT DE GEVEL GERUKT', wet: 'ZONNESCHERM: DOEK KLETSNAT' },
      scenarios: [
        { t: '12:30', label: 'Zonnige lentedag', clouds: 0, wind: 0, rain: false, good: 'out', bad: 'in-hot', sensors: '50.000 lux · 2 Bft · DROOG' },
        { t: '13:20', label: 'Hollands wolkenweer', clouds: 2, wind: 0, rain: false, good: 'out', bad: 'flap', sensors: '42k ↔ 14k lux · elke 35 s' },
        { t: '14:45', label: 'Plotselinge windstoot', clouds: 0, wind: 7, rain: false, good: 'in', bad: 'broken', sensors: '48.000 lux · 7 Bft!' },
        { t: '15:30', label: 'Blauwe lucht, harde wind', clouds: 0, wind: 6, rain: false, good: 'in', bad: 'out', sensors: '55.000 lux · 6 Bft' },
        { t: '16:15', label: 'Zomerse plensbui', clouds: 1, wind: 0, rain: true, good: 'in', bad: 'wet', sensors: '38.000 lux · REGEN = NAT' }
      ]
    }
  ];

  /* ---------- Kleine teken-hulpjes ---------- */
  function txt(x, y, s, o) {
    o = o || {};
    return `<text x="${x}" y="${y}" fill="${o.fill || '#CBD5E1'}" font-family="${FONT}" font-size="${o.size || 10}" font-weight="${o.weight || 600}" text-anchor="${o.anchor || 'start'}"${o.cls ? ` class="${o.cls}"` : ''}>${s}</text>`;
  }

  function warnPill(x, y, label) {
    const w = label.length * 6.3 + 20;
    return `<g class="g3-stamp"><rect x="${x}" y="${y}" width="${w}" height="20" rx="4" fill="#7F1D1D" stroke="#FCA5A5" stroke-opacity="0.4"/>${txt(x + w / 2, y + 14, label, { fill: '#FEE2E2', size: 10, weight: 700, anchor: 'middle' })}</g>`;
  }

  function defs() {
    return `
      <defs>
        <linearGradient id="g3-sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3B6A8F"/><stop offset="1" stop-color="#A9C6D8"/>
        </linearGradient>
        <linearGradient id="g3-sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1E2C3D"/><stop offset="0.6" stop-color="#6B4A4A"/><stop offset="1" stop-color="#D9824A"/>
        </linearGradient>
        <linearGradient id="g3-sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#070B10"/><stop offset="1" stop-color="#1A2634"/>
        </linearGradient>
        <linearGradient id="g3-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FEF3C7" stop-opacity="0.8"/><stop offset="1" stop-color="#FBBF24" stop-opacity="0.04"/>
        </linearGradient>
        <radialGradient id="g3-glow">
          <stop offset="0" stop-color="#FEF3C7" stop-opacity="0.95"/><stop offset="1" stop-color="#FBBF24" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g3-tvglow">
          <stop offset="0" stop-color="#93C5FD" stop-opacity="0.6"/><stop offset="1" stop-color="#60A5FA" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g3-redglow">
          <stop offset="0" stop-color="#FCA5A5" stop-opacity="0.95"/><stop offset="1" stop-color="#EF4444" stop-opacity="0"/>
        </radialGradient>
        <pattern id="g3-stripes" width="18" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">
          <rect width="9" height="12" fill="#E50124"/><rect x="9" width="9" height="12" fill="#F4F1EA"/>
        </pattern>
        <linearGradient id="g3-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4A3A2C"/><stop offset="1" stop-color="#33281F"/>
        </linearGradient>
      </defs>`;
  }

  function sky(kind, h) {
    return `<rect x="0" y="0" width="${W}" height="${h || STRIP_Y}" fill="url(#g3-sky-${kind})"/>`;
  }

  function celestial(kind, x, y) {
    if (kind === 'day') {
      const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return `<line x1="${(x + Math.cos(r) * 22).toFixed(1)}" y1="${(y + Math.sin(r) * 22).toFixed(1)}" x2="${(x + Math.cos(r) * 30).toFixed(1)}" y2="${(y + Math.sin(r) * 30).toFixed(1)}" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round"/>`;
      }).join('');
      return `<g class="g3-sun-spin" style="transform-origin:${x}px ${y}px">${rays}</g><circle cx="${x}" cy="${y}" r="16" fill="#FDE68A"/><circle cx="${x}" cy="${y}" r="16" fill="url(#g3-glow)" opacity="0.6"/>`;
    }
    if (kind === 'dusk') {
      return `<circle cx="${x}" cy="${y + 96}" r="24" fill="#F59E0B" opacity="0.9"/><circle cx="${x}" cy="${y + 96}" r="46" fill="url(#g3-glow)" opacity="0.35"/>`;
    }
    const stars = [[40, 22], [128, 14], [236, 30], [318, 12], [402, 26], [528, 52], [372, 48], [180, 40]]
      .map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="1.2" fill="#E2E8F0" opacity="0.7"/>`).join('');
    return `${stars}<circle cx="${x}" cy="${y}" r="13" fill="#E2E8F0"/><circle cx="${x + 6}" cy="${y - 4}" r="11" fill="#0B1118"/>`;
  }

  function person(x, feetY, o) {
    o = o || {};
    const c = o.color || '#CBD5E1';
    const legs = o.legs || '#2B3644';
    const skin = o.skin || '#E5BE98';
    return `
      <g transform="translate(${x},${feetY})">
        <path d="M-6 -18 L-7 -1 M6 -18 L7 -1" stroke="${legs}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M-10 -42 Q0 -47 10 -42 L12 -17 H-12 Z" fill="${c}"/>
        <path d="M-10 -40 L-15 -22 M10 -40 L15 -22" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="0" cy="-52" r="7.5" fill="${skin}"/>
        ${o.hair ? `<path d="M-7.5 -53 Q0 -63 7.5 -53 Q4 -58 0 -58 Q-4 -58 -7.5 -53 Z" fill="${o.hair}"/>` : ''}
        ${o.cap ? `<path d="M-8 -53 Q0 -64 8 -53 Z" fill="${o.cap}"/><rect x="2" y="-55" width="10" height="3" rx="1.5" fill="${o.cap}"/>` : ''}
        ${o.extra || ''}
      </g>`;
  }

  function seated(x, seatY, o) {
    o = o || {};
    const c = o.color || '#CBD5E1';
    const legs = o.legs || '#2B3644';
    const skin = o.skin || '#E5BE98';
    return `
      <g transform="translate(${x},${seatY})">
        <path d="M-6 0 H12 V22" stroke="${legs}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-10 -28 Q0 -33 10 -28 L11 2 H-11 Z" fill="${c}"/>
        <circle cx="0" cy="-38" r="7" fill="${skin}"/>
        ${o.hair ? `<path d="M-7.5 -39 Q0 -50 7.5 -39 Q4 -44 0 -44 Q-4 -44 -7.5 -39 Z" fill="${o.hair}"/>` : ''}
        ${o.extra || ''}
      </g>`;
  }

  function cat(x, y, c) {
    c = c || '#F59E0B';
    return `
      <g transform="translate(${x},${y})">
        <path d="M-13 -8 Q-24 -14 -20 -26" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="0" cy="-8" rx="14" ry="7.5" fill="${c}"/>
        <circle cx="13" cy="-16" r="6.5" fill="${c}"/>
        <path d="M8.5 -20 L9.5 -27 L13 -21 Z M14 -21 L17.5 -27 L18.5 -19 Z" fill="${c}"/>
        <circle cx="15.5" cy="-17" r="1.1" fill="#111827"/>
        <path d="M-8 -2 V2 M7 -2 V2" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>
      </g>`;
  }

  function motionArcs(x, y, active, dir) {
    if (!active) return '';
    const d = dir || 1;
    return `<g class="g3-pulse">
      <path d="M${x + 6 * d} ${y - 6} Q${x + 12 * d} ${y} ${x + 6 * d} ${y + 6}" stroke="#2DD4BF" stroke-width="1.8" fill="none"/>
      <path d="M${x + 11 * d} ${y - 10} Q${x + 20 * d} ${y} ${x + 11 * d} ${y + 10}" stroke="#2DD4BF" stroke-width="1.8" fill="none" opacity="0.6"/>
    </g>`;
  }

  function caption(sc, idx) {
    const label = `${sc.t} · ${sc.label}`;
    const w = Math.min(330, 32 + label.length * 6.4);
    return `
      <g>
        <rect x="10" y="10" width="${w}" height="24" rx="5" fill="#0E141A" fill-opacity="0.86" stroke="#2A3542"/>
        ${txt(20, 26, `S${idx + 1}`, { fill: '#FBBF24', size: 10, weight: 700 })}
        ${txt(42, 26, label, { fill: '#F4F6F8', size: 10 })}
      </g>`;
  }

  function stamp(outcome) {
    let label = 'WACHT OP TEST';
    let fg = '#94A3B8';
    let bg = '#1F2A36';
    if (outcome === true) { label = '✓ GEDRAG KLOPT'; fg = '#86EFAC'; bg = '#14532D'; }
    if (outcome === false) { label = '✗ FOUT IN JE REGEL'; fg = '#FCA5A5'; bg = '#7F1D1D'; }
    const w = label.length * 6.6 + 22;
    return `<g class="${outcome === null ? '' : 'g3-stamp'}">
      <rect x="${W - w - 10}" y="10" width="${w}" height="24" rx="5" fill="${bg}" stroke="${fg}" stroke-opacity="0.35"/>
      ${txt(W - w / 2 - 10, 26, label, { fill: fg, size: 10, weight: 700, anchor: 'middle' })}
    </g>`;
  }

  function strip(stateLabel, ledColor, sensors) {
    return `
      <rect x="0" y="${STRIP_Y}" width="${W}" height="${H - STRIP_Y}" fill="#0B1015"/>
      <line x1="0" y1="${STRIP_Y}" x2="${W}" y2="${STRIP_Y}" stroke="#2A3542"/>
      <circle cx="16" cy="${STRIP_Y + 12}" r="4" fill="${ledColor}"/>
      <circle cx="16" cy="${STRIP_Y + 12}" r="8" fill="${ledColor}" opacity="0.18"/>
      ${txt(28, STRIP_Y + 16, stateLabel, { fill: '#F4F6F8', size: 10, weight: 700 })}
      ${txt(W - 12, STRIP_Y + 16, sensors, { fill: '#8A99A8', size: 9.5, anchor: 'end' })}`;
  }

  /* ---------- Scène 1: De oprit met 50W schijnwerper ---------- */
  function sceneDriveway(sc, state) {
    const night = sc.sky !== 'day';
    const on = state === 'on';
    const actorPresent = sc.actor && sc.actor !== 'paws';
    const groundFill = sc.sky === 'day' ? '#56616C' : '#262C33';
    const paving = sc.sky === 'day' ? '#7D8894' : '#363E47';
    const houseFill = sc.sky === 'day' ? '#2B3846' : '#1A222B';

    let actor = '';
    if (sc.actor === 'courier') {
      actor = person(352, 174, { color: '#A16207', cap: '#713F12', extra: '<rect x="-13" y="-36" width="26" height="18" rx="2" fill="#D6A35C" stroke="#7C4A1E" stroke-width="1.5"/><line x1="-13" y1="-27" x2="13" y2="-27" stroke="#7C4A1E" stroke-width="1.2"/>' });
    } else if (sc.actor === 'mail') {
      actor = person(352, 174, { color: '#EA580C', cap: '#9A3412', extra: '<rect x="10" y="-34" width="13" height="15" rx="2" fill="#7C2D12"/><line x1="-8" y1="-42" x2="16" y2="-32" stroke="#7C2D12" stroke-width="2"/>' });
    } else if (sc.actor === 'cyclist') {
      actor = `
        <g stroke="#94A3B8" stroke-width="2.2" fill="none">
          <circle cx="352" cy="161" r="13"/><circle cx="404" cy="161" r="13"/>
          <path d="M352 161 L370 140 L396 140 L404 161 M370 140 L380 161 L352 161 M396 140 L392 132 H400 M370 140 L366 132 H360"/>
        </g>
        <rect x="370" y="160" width="20" height="5" rx="1" fill="#FBBF24"/>
        ${person(330, 174, { color: '#0F766E', hair: '#3F2A1D', extra: '<circle cx="15" cy="-22" r="3" fill="#FBBF24"/>' })}`;
    } else if (sc.actor === 'paws') {
      actor = [[300, 178], [318, 172], [338, 178], [356, 172], [376, 178], [394, 172]]
        .map(([px, py]) => `<g fill="#64748B" opacity="0.75"><ellipse cx="${px}" cy="${py}" rx="3" ry="2.2"/><circle cx="${px - 3}" cy="${py - 3.5}" r="1.1"/><circle cx="${px}" cy="${py - 4.2}" r="1.1"/><circle cx="${px + 3}" cy="${py - 3.5}" r="1.1"/></g>`).join('') +
        `<g transform="translate(420,128)"><circle r="15" fill="#0E141A" stroke="#475569" stroke-width="1.5"/><path d="M0 -9 V0 L6 4" stroke="#FBBF24" stroke-width="2" fill="none" stroke-linecap="round"/></g>${txt(420, 158, '+10 MIN', { fill: '#94A3B8', size: 9, anchor: 'middle' })}`;
    }

    const coneOpacity = night ? 1 : 0.3;
    const light = on ? `
      <polygon points="204,72 204,88 480,${STRIP_Y} 236,${STRIP_Y}" fill="url(#g3-cone)" opacity="${coneOpacity}" class="g3-fade-in"/>
      <ellipse cx="360" cy="180" rx="120" ry="9" fill="url(#g3-glow)" opacity="${night ? 0.55 : 0.15}"/>
      <circle cx="204" cy="80" r="26" fill="url(#g3-glow)" opacity="${night ? 1 : 0.5}"/>` : '';

    const wasteNote = on && !night ? `<rect x="226" y="108" width="104" height="18" rx="4" fill="#7F1D1D"/>${txt(278, 121, '50 W VERSPILD!', { fill: '#FEE2E2', size: 9.5, weight: 700, anchor: 'middle' })}` : '';

    return `
      ${sky(sc.sky)}
      ${celestial(sc.sky, 480, 52)}
      <rect x="0" y="146" width="${W}" height="8" fill="${sc.sky === 'day' ? '#4D7A50' : '#1C3325'}"/>
      <rect x="0" y="152" width="${W}" height="${STRIP_Y - 152}" fill="${groundFill}"/>
      <polygon points="196,152 ${W},152 ${W},${STRIP_Y} 170,${STRIP_Y}" fill="${paving}"/>
      ${[230, 290, 350, 410, 470, 530].map((lx) => `<line x1="${lx}" y1="152" x2="${lx - 14}" y2="${STRIP_Y}" stroke="${groundFill}" stroke-width="1.2" opacity="0.7"/>`).join('')}
      <line x1="190" y1="168" x2="${W}" y2="168" stroke="${groundFill}" stroke-width="1.2" opacity="0.7"/>

      <polygon points="8,66 100,20 192,66" fill="#121820" stroke="#3B4856" stroke-width="2"/>
      <rect x="20" y="64" width="160" height="88" fill="${houseFill}" stroke="#3B4856" stroke-width="2"/>
      <rect x="38" y="100" width="30" height="52" rx="2" fill="#33404E" stroke="#4B5A6A"/>
      <circle cx="62" cy="128" r="2" fill="#CBD5E1"/>
      <rect x="92" y="82" width="68" height="38" rx="2" fill="${night ? '#0E1620' : '#8FB2C8'}" stroke="#4B5A6A" stroke-width="2"/>
      <line x1="126" y1="82" x2="126" y2="120" stroke="#4B5A6A" stroke-width="2"/>
      <rect x="74" y="96" width="12" height="8" rx="1" fill="#0E141A"/>${txt(80, 103, '12', { fill: '#E2E8F0', size: 6.5, anchor: 'middle' })}

      ${light}
      <rect x="180" y="74" width="14" height="10" rx="2" fill="#475569"/>
      <polygon points="194,71 205,68 205,90 194,87" fill="${on ? '#FEF3C7' : '#334155'}" stroke="#64748B" stroke-width="1"/>
      <path d="M180 104 a7 7 0 0 1 14 0 Z" fill="#E2E8F0"/>
      ${motionArcs(194, 100, actorPresent, 1)}
      ${wasteNote}
      ${actor}`;
  }

  /* ---------- Scène 2: De woonkamer (stilzitten-bug) ---------- */
  function sceneLiving(sc, state, outcome) {
    const lightLevel = state === 'on' ? 1 : (state === 'dim' ? 0.3 : 0);
    let people = '';
    if (sc.people === 'family') {
      people = seated(286, 136, { color: '#0F766E', hair: '#3F2A1D' }) + seated(330, 136, { color: '#B45309', hair: '#111827' }) + seated(372, 136, { color: '#1D4ED8', hair: '#78350F', skin: '#C9946A' });
    } else if (sc.people === 'oma') {
      people = seated(170, 132, { color: '#9F1239', hair: '#E5E7EB', extra: '<rect x="4" y="-24" width="14" height="10" rx="1" fill="#F4F1EA" stroke="#94A3B8" stroke-width="0.8" transform="rotate(-15 11 -19)"/>' });
    } else if (sc.people === 'counter') {
      people = person(118, 172, { color: '#0F766E', hair: '#111827', extra: '<path d="M-10 -40 L-4 -46" stroke="#0F766E" stroke-width="5" stroke-linecap="round"/>' }) +
        `<g class="g3-think">${txt(140, 92, '…?', { fill: '#E2E8F0', size: 12, weight: 700 })}</g>`;
    } else if (sc.people === 'guest') {
      people = seated(320, 136, { color: '#475569', hair: '#3F2A1D', extra: '<rect x="8" y="-31" width="6" height="10" rx="1.2" fill="#0B1220" stroke="#60A5FA" stroke-width="1"/><circle cx="11" cy="-26" r="12" fill="url(#g3-tvglow)" opacity="0.7"/>' });
    }

    const tvOn = sc.tv;
    const tvScreen = tvOn
      ? `<rect x="456" y="76" width="78" height="44" fill="#1E3A5F"/><g class="g3-tv"><rect x="456" y="76" width="78" height="44" fill="#3B82F6" opacity="0.55"/><path d="M462 112 L480 94 L494 106 L506 90 L528 112 Z" fill="#93C5FD" opacity="0.7"/></g>`
      : '<rect x="456" y="76" width="78" height="44" fill="#0B0F14"/>';
    const tvGlow = tvOn ? '<ellipse cx="420" cy="120" rx="150" ry="70" fill="url(#g3-tvglow)" class="g3-tv"/>' : '';

    const readingLamp = sc.reading
      ? `<polygon points="198,82 226,82 252,140 172,140" fill="url(#g3-cone)" opacity="0.55"/><circle cx="212" cy="80" r="20" fill="url(#g3-glow)" opacity="0.8"/>`
      : '';

    const darkness = lightLevel < 1 ? `<rect x="0" y="0" width="${W}" height="${STRIP_Y}" fill="#04070A" opacity="${lightLevel === 0 ? 0.62 : 0.3}" class="g3-fade-in"/>` : '';
    const ceilingCone = lightLevel > 0
      ? `<polygon points="298,38 342,38 480,166 160,166" fill="url(#g3-cone)" opacity="${lightLevel === 1 ? 0.45 : 0.16}"/><circle cx="320" cy="40" r="${lightLevel === 1 ? 34 : 18}" fill="url(#g3-glow)"/>`
      : '';
    const warm = lightLevel === 1 ? `<rect x="0" y="0" width="${W}" height="166" fill="#FBBF24" opacity="0.07"/>` : '';

    return `
      <rect x="0" y="0" width="${W}" height="166" fill="#28323D"/>
      <rect x="0" y="144" width="${W}" height="22" fill="#222B34"/>
      <rect x="0" y="166" width="${W}" height="${STRIP_Y - 166}" fill="url(#g3-wood)"/>
      ${[60, 150, 240, 330, 420, 510].map((px) => `<line x1="${px}" y1="166" x2="${px - 10}" y2="${STRIP_Y}" stroke="#2A2018" stroke-width="1.2"/>`).join('')}

      <rect x="362" y="40" width="70" height="54" rx="2" fill="#0B1220" stroke="#4B5A6A" stroke-width="3"/>
      <line x1="397" y1="40" x2="397" y2="94" stroke="#4B5A6A" stroke-width="2"/>
      <circle cx="418" cy="54" r="5" fill="#E2E8F0" opacity="0.8"/><circle cx="421" cy="52" r="4.5" fill="#0B1220"/>
      <circle cx="374" cy="52" r="0.9" fill="#E2E8F0"/><circle cx="386" cy="74" r="0.9" fill="#E2E8F0"/>

      <rect x="10" y="30" width="92" height="32" rx="2" fill="#323C47" stroke="#3E4A57"/>
      <line x1="56" y1="30" x2="56" y2="62" stroke="#3E4A57"/>
      <rect x="10" y="112" width="92" height="54" fill="#3B4552" stroke="#4B5563"/>
      <rect x="6" y="106" width="100" height="7" rx="1" fill="#CBD5E1"/>
      <path d="M74 106 V94 H84" stroke="#94A3B8" stroke-width="2.5" fill="none"/>
      <line x1="56" y1="118" x2="56" y2="160" stroke="#4B5563"/>

      <rect x="142" y="98" width="54" height="40" rx="8" fill="#4B5563"/>
      <rect x="136" y="128" width="66" height="16" rx="5" fill="#5B6573"/>
      <rect x="132" y="112" width="12" height="34" rx="5" fill="#4B5563"/><rect x="194" y="112" width="12" height="34" rx="5" fill="#4B5563"/>
      <line x1="212" y1="82" x2="212" y2="164" stroke="#64748B" stroke-width="2.5"/>
      <ellipse cx="212" cy="165" rx="10" ry="2.5" fill="#64748B"/>
      <polygon points="200,66 224,66 230,82 194,82" fill="${sc.reading ? '#FDE68A' : '#94A3B8'}"/>
      ${readingLamp}

      <rect x="240" y="108" width="172" height="32" rx="9" fill="#8B2335"/>
      <rect x="236" y="132" width="180" height="18" rx="6" fill="#A52A40"/>
      <rect x="228" y="116" width="16" height="40" rx="6" fill="#8B2335"/><rect x="408" y="116" width="16" height="40" rx="6" fill="#8B2335"/>
      <line x1="326" y1="112" x2="326" y2="140" stroke="#7A1E2F" stroke-width="1.5"/>
      <rect x="246" y="156" width="6" height="10" fill="#2A2018"/><rect x="400" y="156" width="6" height="10" fill="#2A2018"/>

      <rect x="440" y="140" width="110" height="26" rx="2" fill="#2B2520" stroke="#3E342C"/>
      <rect x="452" y="72" width="86" height="52" rx="3" fill="#0A0D11" stroke="#475569" stroke-width="1.5"/>
      ${tvScreen}
      <rect x="490" y="124" width="10" height="16" fill="#1E242B"/>
      <rect x="520" y="150" width="16" height="10" rx="2" fill="#1F2937"/>
      <circle cx="532" cy="155" r="1.8" fill="${tvOn ? '#22C55E' : '#475569'}"/>
      ${txt(495, 178, tvOn ? 'STEKKER 85 W' : 'STEKKER 0 W', { fill: tvOn ? '#86EFAC' : '#8A99A8', size: 8.5, anchor: 'middle' })}

      ${warm}
      ${people}
      ${darkness}
      ${ceilingCone}
      <line x1="320" y1="0" x2="320" y2="22" stroke="#94A3B8" stroke-width="1.5"/>
      <path d="M302 22 H338 L346 36 H294 Z" fill="#CBD5E1"/>
      <circle cx="320" cy="39" r="5" fill="${lightLevel > 0 ? '#FEF3C7' : '#475569'}"/>
      ${tvGlow}
      <path d="M534 12 a8 8 0 0 0 16 0 Z" fill="#E2E8F0"/>
      ${txt(526, 16, 'PIR', { fill: '#94A3B8', size: 8, anchor: 'end' })}
      ${outcome === false && state === 'off' ? warnPill(104, 46, 'HÉ! WIE DOET HET LICHT UIT?!') : ''}
      ${outcome === false && state === 'on' ? warnPill(104, 46, 'LEGE KAMER, LICHT BRANDT DOOR') : ''}`;
  }

  /* ---------- Scène 3: Inbraakalarm met kat Minoes ---------- */
  function sceneAlarm(sc, state) {
    const sirenOn = state === 'on';
    const night = sc.sky === 'night';
    const wallFill = night ? '#161D25' : '#222B34';
    const doorOpen = sc.door === 'open';

    let actor = '';
    if (sc.actor === 'burglar-door') {
      actor = person(500, 172, { color: '#111827', legs: '#0B0F14', skin: '#C9946A', cap: '#0B0F14', extra: '<rect x="-4" y="-56" width="8" height="3" fill="#0B0F14"/><line x1="12" y1="-24" x2="22" y2="-46" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>' });
    } else if (sc.actor === 'burglar-window') {
      actor = person(46, 172, { color: '#111827', legs: '#0B0F14', skin: '#C9946A', cap: '#0B0F14', extra: '<line x1="12" y1="-24" x2="24" y2="-50" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/><rect x="18" y="-56" width="12" height="7" rx="1" fill="#64748B" transform="rotate(-25 24 -52)"/>' });
    } else if (sc.actor === 'cat') {
      actor = `${cat(270, 134, '#F59E0B')}${txt(270, 98, 'MIAUW', { fill: '#FBBF24', size: 9, weight: 700, anchor: 'middle' })}`;
    } else if (sc.actor === 'resident-door') {
      actor = person(430, 170, { color: '#0F766E', hair: '#3F2A1D', extra: '<rect x="-20" y="-30" width="10" height="4" rx="1" fill="#475569"/><ellipse cx="-24" cy="-28" rx="7" ry="3" fill="#334155"/>' });
    } else if (sc.actor === 'resident-keypad') {
      actor = person(392, 170, { color: '#1D4ED8', hair: '#111827', extra: '<path d="M-10 -40 L-18 -56" stroke="#1D4ED8" stroke-width="5" stroke-linecap="round"/>' }) +
        `<g transform="translate(332,64)"><rect x="-26" y="-12" width="52" height="20" rx="5" fill="#F4F1EA"/><polygon points="16,8 26,8 30,16" fill="#F4F1EA"/>${txt(0, 2, 'PIN · 9 s', { fill: '#151C24', size: 9, weight: 700, anchor: 'middle' })}</g>`;
    }

    const windowGlass = sc.glass
      ? `<rect x="98" y="86" width="66" height="46" fill="#0E1620"/>
         <path d="M98 86 L120 108 L104 132 M120 108 L150 92 M120 108 L142 132 M120 108 L164 112" stroke="#CBD5E1" stroke-width="1.4" fill="none"/>
         <polygon points="112,104 126,100 130,116 116,118" fill="#05080B"/>
         <g fill="#CBD5E1" opacity="0.8"><polygon points="84,170 90,166 92,171"/><polygon points="70,172 78,169 74,174"/><polygon points="96,174 102,171 101,176"/></g>`
      : `<rect x="98" y="86" width="66" height="46" fill="${night ? '#0E1620' : '#8FB2C8'}"/><line x1="131" y1="86" x2="131" y2="132" stroke="#4B5A6A" stroke-width="2"/>`;

    const door = doorOpen
      ? `<rect x="414" y="100" width="40" height="70" fill="#05080B"/><polygon points="414,100 428,106 428,176 414,170" fill="#4B3A2C" stroke="#6B5444"/>`
      : `<rect x="414" y="100" width="40" height="70" fill="#4B3A2C" stroke="#6B5444"/><circle cx="446" cy="138" r="2" fill="#CBD5E1"/>`;

    const siren = `
      ${sirenOn ? `<rect x="0" y="0" width="${W}" height="${STRIP_Y}" fill="#EF4444" opacity="0.14" class="g3-blink-soft"/>` : ''}
      ${sirenOn ? `<circle cx="96" cy="72" r="40" fill="url(#g3-redglow)" class="g3-blink"/>` : ''}
      <rect x="84" y="64" width="24" height="18" rx="3" fill="${sirenOn ? '#EF4444' : '#4B1D1D'}" stroke="#7F1D1D" class="${sirenOn ? 'g3-blink' : ''}"/>
      ${sirenOn ? `<g class="g3-pulse" stroke="#FCA5A5" stroke-width="2" fill="none"><path d="M76 62 Q70 73 76 84"/><path d="M68 56 Q58 73 68 90"/><path d="M116 62 Q122 73 116 84"/><path d="M124 56 Q134 73 124 90"/></g>${txt(96, 52, '110 dB', { fill: '#FEE2E2', size: 10, weight: 700, anchor: 'middle' })}` : ''}`;

    const panel = `
      <rect x="350" y="96" width="30" height="40" rx="3" fill="#0E141A" stroke="#475569"/>
      <rect x="354" y="100" width="22" height="10" rx="1" fill="${sc.armed ? '#3F1A1A' : '#14301F'}"/>
      ${txt(365, 108, sc.armed ? 'ARM' : 'OFF', { fill: sc.armed ? '#FCA5A5' : '#86EFAC', size: 7, weight: 700, anchor: 'middle' })}
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${358 + c * 7}" cy="${116 + r * 6}" r="1.6" fill="#64748B"/>`).join('')).join('')}`;

    return `
      ${sky(sc.sky)}
      ${celestial(sc.sky, 520, 40)}
      <rect x="0" y="170" width="${W}" height="${STRIP_Y - 170}" fill="${night ? '#1C2A20' : '#3F6B45'}"/>
      <polygon points="56,62 270,16 484,62" fill="#121820" stroke="#3B4856" stroke-width="2"/>
      <rect x="70" y="60" width="400" height="110" fill="${wallFill}" stroke="#3B4856" stroke-width="4"/>
      <line x1="70" y1="170" x2="470" y2="170" stroke="#3B4856" stroke-width="4"/>
      <rect x="94" y="82" width="74" height="54" rx="2" fill="none" stroke="#4B5A6A" stroke-width="4"/>
      ${windowGlass}
      ${door}
      ${txt(434, 94, sc.actor === 'resident-keypad' ? 'VOORDEUR' : (sc.actor === 'resident-door' ? 'TUINDEUR' : 'ACHTERDEUR'), { fill: '#8A99A8', size: 8, anchor: 'middle' })}

      <rect x="226" y="134" width="96" height="6" rx="1" fill="#6B5444"/>
      <line x1="234" y1="140" x2="234" y2="170" stroke="#6B5444" stroke-width="3"/><line x1="314" y1="140" x2="314" y2="170" stroke="#6B5444" stroke-width="3"/>
      <rect x="194" y="120" width="22" height="50" rx="3" fill="#2B3644"/><rect x="332" y="120" width="22" height="50" rx="3" fill="#2B3644"/>
      <path d="M454 66 a8 8 0 0 0 16 0 Z" fill="#E2E8F0" transform="translate(-8,0)"/>
      ${txt(442, 70, 'PIR', { fill: '#94A3B8', size: 8, anchor: 'end' })}
      ${motionArcs(454, 68, sc.actor === 'cat' || sc.actor === 'resident-keypad', -1)}
      ${panel}
      ${actor}
      ${siren}`;
  }

  /* ---------- Scène 4: Gevel met knikarm-zonnescherm ---------- */
  function cloud(x, y, s, cls) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="${cls || ''}"><path d="M0 18 Q-2 4 12 4 Q16 -8 30 -4 Q40 -12 50 0 Q64 0 62 18 Z" fill="#F1F5F9" opacity="0.95"/></g>`;
  }

  function sceneAwning(sc, state) {
    const dark = sc.rain || sc.clouds >= 2;
    let weather = '';
    if (sc.clouds >= 1) weather += cloud(410, 26, 1.1, 'g3-cloud');
    if (sc.clouds >= 2) weather += cloud(300, 46, 0.8, 'g3-cloud g3-cloud-b');
    if (sc.wind) {
      weather += `<g stroke="#E2E8F0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.85">
        <path class="g3-wind" d="M250 70 H420 Q440 70 436 58"/>
        <path class="g3-wind g3-wind-b" d="M220 100 H470"/>
        <path class="g3-wind" d="M280 128 H400 Q420 128 418 140"/>
      </g>${txt(500, 104, `${sc.wind} Bft`, { fill: '#F4F6F8', size: 12, weight: 700, anchor: 'middle' })}`;
    }
    if (sc.rain) {
      const drops = [];
      for (let i = 0; i < 26; i++) {
        const rx = 214 + ((i * 53) % 340);
        const ry = 30 + ((i * 37) % 120);
        drops.push(`<line x1="${rx}" y1="${ry}" x2="${rx - 4}" y2="${ry + 12}"/>`);
      }
      weather += `<g stroke="#BFDBFE" stroke-width="1.6" stroke-linecap="round" class="g3-rain">${drops.join('')}</g>`;
    }

    const awningOut = `
      <polygon points="204,56 432,90 432,98 204,64" fill="url(#g3-stripes)" stroke="#9F0019" stroke-width="1"/>
      <path d="M432 90 V106 ${[0, 1, 2, 3, 4].map((i) => `L${428 - i * 10} 110 L${424 - i * 10} 106`).join(' ')} L384 106 V96 Z" fill="#E50124"/>
      <path d="M204 112 L316 124 L430 98" stroke="#94A3B8" stroke-width="3" fill="none" stroke-linejoin="round"/>
      <circle cx="316" cy="124" r="3" fill="#CBD5E1"/>`;
    const shade = `<polygon points="226,166 470,166 440,182 250,182" fill="#000" opacity="0.18"/>`;

    let awning = '';
    let extra = '';
    if (state === 'out') {
      awning = shade + awningOut;
    } else if (state === 'flap') {
      awning = `<g class="g3-flap">${awningOut}</g>`;
      extra = warnPill(214, 130, 'KLAPPERT 60×/UUR');
    } else if (state === 'broken') {
      awning = `
        <polygon points="204,58 300,158 290,164 204,66" fill="url(#g3-stripes)" stroke="#9F0019"/>
        <path d="M204 112 L240 150 L262 176" stroke="#94A3B8" stroke-width="3" fill="none"/>
        <path d="M196 50 L210 60 M210 50 L196 60 M196 106 L210 116 M210 106 L196 116" stroke="#EF4444" stroke-width="2.5"/>`;
      extra = warnPill(318, 90, 'KRAK! UIT DE GEVEL');
    } else if (state === 'wet') {
      awning = awningOut + `<g stroke="#93C5FD" stroke-width="2" stroke-linecap="round" class="g3-rain">${[388, 400, 412, 424].map((dx) => `<line x1="${dx}" y1="114" x2="${dx}" y2="124"/>`).join('')}</g>`;
      extra = warnPill(214, 130, 'NAT → SCHIMMEL');
    } else {
      awning = `<path d="M204 112 L214 66" stroke="#94A3B8" stroke-width="3"/>`;
    }

    const hot = state === 'in-hot'
      ? `<rect x="40" y="76" width="84" height="64" fill="#F59E0B" opacity="0.35" class="g3-blink-soft"/>
         <g transform="translate(150,96)"><rect x="-6" y="-22" width="12" height="38" rx="6" fill="#F4F1EA" stroke="#94A3B8"/><rect x="-2.5" y="-14" width="5" height="26" rx="2.5" fill="#EF4444"/><circle cx="0" cy="16" r="7" fill="#EF4444"/></g>
         ${txt(150, 136, '29 °C', { fill: '#B91C1C', size: 11, weight: 700, anchor: 'middle' })}`
      : '';

    return `
      ${sky(dark ? 'dusk' : 'day')}
      ${sc.rain ? `<rect x="0" y="0" width="${W}" height="${STRIP_Y}" fill="#334155" opacity="0.45"/>` : ''}
      ${celestial('day', 500, 48)}
      ${weather}
      <rect x="0" y="22" width="204" height="${STRIP_Y - 22}" fill="#D8CDBB"/>
      ${[40, 58, 76, 94, 112, 130, 148].map((ly) => `<line x1="0" y1="${ly + 40}" x2="204" y2="${ly + 40}" stroke="#C9BCA7" stroke-width="1"/>`).join('')}
      <rect x="0" y="16" width="210" height="8" fill="#5A4E42"/>
      <rect x="36" y="72" width="92" height="72" fill="#F4F1EA"/>
      <rect x="42" y="78" width="80" height="60" fill="#9FC2D6"/>
      <line x1="82" y1="78" x2="82" y2="138" stroke="#F4F1EA" stroke-width="4"/>
      ${hot}
      <rect x="194" y="50" width="16" height="14" rx="2" fill="#334155"/>
      <rect x="198" y="108" width="8" height="8" fill="#334155"/>
      <rect x="204" y="166" width="${W - 204}" height="${STRIP_Y - 166}" fill="#9C8B76"/>
      ${[244, 284, 324, 364, 404, 444, 484, 524].map((tx) => `<line x1="${tx}" y1="166" x2="${tx}" y2="${STRIP_Y}" stroke="#86766254" stroke-width="1"/>`).join('')}
      <rect x="0" y="166" width="204" height="${STRIP_Y - 166}" fill="#7D6E5D"/>
      ${awning}
      <rect x="380" y="140" width="56" height="5" rx="1" fill="#F4F1EA"/>
      <line x1="408" y1="145" x2="408" y2="166" stroke="#E2E8F0" stroke-width="3"/>
      <path d="M360 166 V146 H372 V166 M444 166 V146 H456 V166" stroke="#475569" stroke-width="2.5" fill="none"/>
      <g transform="translate(512,140)"><rect x="-3" y="0" width="6" height="26" fill="#64748B"/><circle cx="0" cy="-2" r="6" fill="#0E141A" stroke="#94A3B8"/><circle cx="0" cy="-2" r="2" fill="#FBBF24"/></g>
      ${txt(512, 128, 'METEO', { fill: dark ? '#E2E8F0' : '#1E293B', size: 8, anchor: 'middle' })}
      ${extra}`;
  }

  /* ---------- Publieke API ---------- */
  function ledFor(state) {
    if (state === 'on' || state === 'out') return '#22C55E';
    if (state === 'dim') return '#FBBF24';
    if (state === 'flap' || state === 'broken' || state === 'wet' || state === 'in-hot') return '#EF4444';
    return '#64748B';
  }

  function render(chIdx, scIdx, outcome) {
    const data = SCENE_DATA[chIdx];
    if (!data) return '';
    const sc = data.scenarios[scIdx] || data.scenarios[0];
    const state = outcome === null || outcome === undefined ? data.idle : (outcome ? sc.good : sc.bad);
    const resolvedOutcome = outcome === null || outcome === undefined ? null : Boolean(outcome);

    let body = '';
    if (data.kind === 'driveway') body = sceneDriveway(sc, state);
    else if (data.kind === 'living') body = sceneLiving(sc, state, resolvedOutcome);
    else if (data.kind === 'alarm') body = sceneAlarm(sc, state);
    else body = sceneAwning(sc, state);

    const ledColor = data.kind === 'alarm' && state === 'on' ? '#EF4444' : ledFor(state);

    return `
      <svg class="g3-scene-svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Scenario ${scIdx + 1}: ${sc.label}">
        ${defs()}
        ${body}
        ${caption(sc, scIdx)}
        ${stamp(resolvedOutcome)}
        ${strip(data.states[state] || state, ledColor, sc.sensors)}
      </svg>`;
  }

  window.G3Scenes = {
    render,
    count: (chIdx) => (SCENE_DATA[chIdx] ? SCENE_DATA[chIdx].scenarios.length : 0)
  };
})();
