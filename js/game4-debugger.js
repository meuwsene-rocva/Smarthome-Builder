/* ==========================================================================
   GAME 04: BUG JAGER — Live Event-Bus Diagnostics, Loops & Cloud Outages
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('debugger', true);

  const CASES = [
    {
      id: 0,
      title: 'STORING 1 · DE DISCO-GANG OM 20:00 UUR',
      klacht: '"Zodra het \'s avonds donker wordt, verandert onze gang in een discotheek! De slimme plafondlamp knippert eindeloos elke seconde AAN — UIT — AAN — UIT!"',
      pokeLabel: '✋ Houd hand voor Lichtsensor',
      hint: 'Kijk in de Event-Bus wat de lichtsensor meet vlak nadat de ganglamp AAN gaat (440 lux!). De lichtsensor hangt in dezelfde gang onder de lamp en meet zijn eigen kunstlicht!',
      lesson: 'Dit heet een <strong>Positieve/Negatieve Feedback-Loop (Oscillatie)</strong>: een actuator beïnvloedt de sensor die hem zelf aanstuurt! In professionele domotica gebruik je voor dag/nacht-detectie de astronomische zonnestand of een <em>buitensensor</em>, of negeer je de binnen-luxwaarde zolang de lamp al brandt.',
      brokenRules: [
        'REGEL_A: ALS sensor.gang_binnen_lux < 50 lux  → ZET light.gang_plafond = AAN',
        'REGEL_B: ALS sensor.gang_binnen_lux > 200 lux → ZET light.gang_plafond = UIT'
      ],
      patchedRules: [
        'REGEL_A: ALS binary_sensor.gang_pir == AAN EN sun.buiten_lux < 60 → ZET light.gang_plafond = AAN',
        'REGEL_B: ALS binary_sensor.gang_pir == 3_MIN_UIT → ZET light.gang_plafond = UIT'
      ],
      causes: [
        { id: 'c_bulb_broken', text: 'De LED-driver in de slimme lamp is kapot en kan zijn spanning niet vasthouden.' },
        { id: 'c_self_lux_loop', text: 'De binnen-lichtsensor hangt onder de ganglamp, meet zijn eigen lamplicht (440 lux) en triggert direct Regel B (UIT).' },
        { id: 'c_wifi_drop', text: 'Het Wi-Fi-signaal in de gang valt elke seconde weg waardoor de lamp reset.' }
      ],
      correctCause: 'c_self_lux_loop',
      fixes: [
        { id: 'f_bigger_bulb', text: 'Vervang de lamp door een zwaardere 20W lamp zodat hij boven 800 lux blijft.' },
        { id: 'f_decouple_lux', text: 'Gebruik buitenlicht/zonnestand + PIR-beweging voor inschakelen, en schakel uit op PIR-nalooptijd i.p.v. binnen-lux.' },
        { id: 'f_reboot_cron', text: 'Herstart de smarthome-hub automatisch elke nacht om 04:00 uur.' }
      ],
      correctFix: 'f_decouple_lux'
    },
    {
      id: 1,
      title: 'STORING 2 · DE €400/MAAND THERMOSTAAT-OORLOG',
      klacht: '"Onze energierekening is geëxplodeerd! In de woonkamer is het weliswaar 21,5 °C, maar zowel de warmtepomp-vloerverwarming als de airco aan het plafond staan de hele dag voluit te loeien!"',
      pokeLabel: '🌡️ Open tuindeur (-1 °C tocht)',
      hint: 'Vergelijk de grenswaarden van Regel 1 (Verwarmen zodra < 22,0 °C) en Regel 2 (Koelen zodra > 21,0 °C). Wat gebeurt er bij 21,5 °C? Ze zijn ALLEBEI tegelijk waar!',
      lesson: 'Wanneer twee onafhankelijke automatiseringen dezelfde fysische grootheid (temperatuur) sturen zonder onderlinge afstemming en zonder <strong>Deadband (dode zone, bijv. verwarmen < 20 °C en koelen > 24 °C)</strong>, ontstaat een kostbare <strong>Actuator-Conflict / Thermostat War</strong>.',
      brokenRules: [
        'KLIMAAT_WARM: ALS sensor.woonkamer_temp < 22.0 °C → ZET climate.vloerverwarming = VERWARMEN (2.1 kW)',
        'KLIMAAT_KOEL: ALS sensor.woonkamer_temp > 21.0 °C → ZET climate.split_airco = KOELEN (1.8 kW)'
      ],
      patchedRules: [
        'KLIMAAT_WARM: ALS temp < 20.0 °C EN airco == UIT → ZET vloerverwarming = AAN (tot 20.5 °C)',
        'KLIMAAT_KOEL: ALS temp > 24.5 °C EN verwarming == UIT → ZET split_airco = AAN (Deadband: 4.0 °C)'
      ],
      causes: [
        { id: 'c_sensor_drift', text: 'De temperatuursensor is stuk en geeft -40 °C door aan de meterkast.' },
        { id: 'c_overlap_setpoint', text: 'Overlappende setpoints zonder deadband: tussen 21,0 °C en 22,0 °C willen verwarming én airco tegelijk draaien.' },
        { id: 'c_zigbee_jam', text: 'De airco gebruikt infrarood dat stoort op de vloerverwarmingspomp.' }
      ],
      correctCause: 'c_overlap_setpoint',
      fixes: [
        { id: 'f_deadband_mutex', text: 'Stel een ruime Deadband in (verwarmen < 20 °C, koelen > 24,5 °C) met onderlinge vergrendeling (nooit tegelijk actief).' },
        { id: 'f_turn_off_meter', text: 'Koppel de slimme energiemeter los zodat de pieken niet meer gemeten worden.' },
        { id: 'f_add_fan', text: 'Plaats een plafondventilator om de warme en koude lucht sneller te mengen.' }
      ],
      correctFix: 'f_deadband_mutex'
    },
    {
      id: 2,
      title: 'STORING 3 · HET RAADSEL VAN DE DODE ZOLDER',
      klacht: '"Elke keer nadat Oma beneden heeft opgepast, zijn ineens de rookmelder én lekkagesensor op zolder OFFLINE in onze app! Terwijl Oma nooit op zolder komt!"',
      pokeLabel: '🔘 Klik Wandschakelaar Overloop',
      hint: 'Klik eens op de testknop "Klik Wandschakelaar Overloop"! Op de overloop hangt een slimme 230V Zigbee-lamp die het mesh-signaal naar zolder doorstuurt. Wat gebeurt er als iemand de ouderwetse wandschakelaar uitzet?',
      lesson: 'De beruchte klassieker: <strong>"Slimme lamp achter een domme schakelaar"</strong>! Als een bewoner of gast uit gewoonte de fysieke wipschakelaar omzet, wordt de 230V fasedraad onderbroken. De slimme lamp valt stroomloos uit én je verliest direct een cruciale <strong>Zigbee/Thread Mesh-Router</strong> voor de verdieping erboven!',
      brokenRules: [
        'HARDWARE: Ouderwetse wipschakelaar onderbreekt 230V fasedraad naar zigbee.overloop_lamp',
        'MESH_ROUTE: Hub (BG) ──► zigbee.overloop_lamp (1e verd.) ──► Rookmelder & Lek-sensor (Zolder)'
      ],
      patchedRules: [
        'HARDWARE: Slimme Zigbee Inbouwmodule (Decoupled Mode) houdt continu 230V op overloop_lamp',
        'WANDKNOP: Pulsdrukker stuurt draadloos commando zonder de 230V mesh-router stroomloos te maken!'
      ],
      causes: [
        { id: 'c_oma_wifi', text: 'Oma zet op haar telefoon per ongeluk Bluetooth aan waardoor zolder crasht.' },
        { id: 'c_dumb_switch_mesh', text: 'Oma zet de fysieke wandschakelaar op de overloop uit, waardoor de slimme 230V Zigbee-lamp stroomloos raakt en de enige mesh-brug naar zolder wegvalt.' },
        { id: 'c_attic_cold', text: 'Op zolder lopen de batterijen elke avond leeg en laden overdag weer op.' }
      ],
      correctCause: 'c_dumb_switch_mesh',
      fixes: [
        { id: 'f_tape_switch', text: 'Plak ducttape met een boos briefje over alle lichtschakelaars in huis.' },
        { id: 'f_smart_relay_decoupled', text: 'Installeer een slimme inbouwmodule met permanente 230V voeding (ontkoppelde drukknop-modus) of vaste 230V mesh-router.' },
        { id: 'f_more_batteries', text: 'Plaats extra batterij-sensoren op de trap; die versterken het mesh-signaal vanzelf.' }
      ],
      correctFix: 'f_smart_relay_decoupled'
    },
    {
      id: 3,
      title: 'STORING 4 · BUITENGESLOTEN TIJDENS GLASVEZEL-STORING',
      klacht: '"Er zijn graafwerkzaamheden in de straat waardoor het internet plat ligt. Nu reageert onze slimme voordeur-ontgrendeling niet meer op de wandknop/tag én gaan geen enkele van onze automatiseringen nog aan!"',
      pokeLabel: '🔑 Druk op Deur-Tag bij Voordeur',
      hint: 'Kijk in de Event-Bus: de lokale hub ontvangt de RFID-tag wél binnen 12 ms, maar probeert daarna api.tuya-cloud-eu.example aan te roepen over het kapotte internet (WAN OFFLINE)!',
      lesson: '<strong>Cloud-afhankelijkheid is een enorm kwetsbaarheidspunt!</strong> Als jouw schakelaar eerst naar een server in Azië of Amerika moet reizen om een lamp of slot op 2 meter afstand te schakelen, ben je hulpeloos bij internetstoring, server-onderhoud of wanneer een fabrikant failliet gaat. Bouw kritieke functies altijd <strong>Local-First</strong> mét mechanische noodsleutel.',
      brokenRules: [
        'DEUR_FLOW: RFID_Tag (Lokaal) ──► Internet WAN (OFFLINE!) ──► Fabrikant Cloud API ──► Voordeurslot',
        'NOODSLOT: Buitencilinder dichtgemaakt (geen fysieke sleutel aanwezig!)'
      ],
      patchedRules: [
        'DEUR_FLOW: RFID_Tag ──► Lokale Hub (LAN / Matter / Zigbee Direct, 14 ms) ──► Voordeurslot',
        'FAIL_SAFE: Mechanische SKG*** noodcilinder blijft altijd met fysieke sleutel te openen'
      ],
      causes: [
        { id: 'c_cloud_roundtrip', text: 'De sturing loopt via een externe Cloud-server i.p.v. lokaal op het thuisnetwerk, en er ontbreekt een mechanische noodsleutel.' },
        { id: 'c_power_outage', text: 'Door de graafwerkzaamheden is er geen 230V elektriciteit meer in de meterkast.' },
        { id: 'c_rfid_wet', text: 'RFID-tags werken natuurkundig niet als het buiten bewolkt is.' }
      ],
      correctCause: 'c_cloud_roundtrip',
      fixes: [
        { id: 'f_5g_only', text: 'Koop een tweede glasvezel-abonnement bij dezelfde provider in dezelfde geul.' },
        { id: 'f_local_first_mech', text: 'Vervang cloud-koppeling door 100% lokale aansturing (Local API / Matter / Zigbee) én behoud een mechanische noodsleutel.' },
        { id: 'f_leave_unlocked', text: 'Laat de voordeur voortaan altijd van het slot zodat niemand buitengesloten raakt.' }
      ],
      correctFix: 'f_local_first_mech'
    }
  ];

  let currentCaseIdx = 0;
  let tick = 0;
  let busPaused = false;
  let isPatched = false;
  let pokeState = false;
  let selectedCause = '';
  let selectedFix = '';
  let hintUsedThisLevel = false;
  let loopTimer = null;

  function renderTabs() {
    const st = SHCore.getState().games.debugger;
    const container = document.getElementById('g4-level-tabs');
    container.innerHTML = CASES.map((c, idx) => {
      const done = st.completedLevels.includes(idx);
      return `
        <button type="button" class="level-tab ${idx === currentCaseIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-idx="${idx}">
          <span>Storing ${idx + 1}</span>
          ${done ? '<span class="check">✓</span>' : ''}
        </button>
      `;
    }).join('');

    container.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        SHCore.SHAudio.click();
        currentCaseIdx = Number(btn.dataset.idx);
        hintUsedThisLevel = false;
        loadCase();
      });
    });
  }

  function appendBus(tagType, topic, payload) {
    if (busPaused) return;
    const log = document.getElementById('g4-event-log');
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    const row = document.createElement('div');
    row.className = 'log-entry';
    row.innerHTML = `
      <span class="log-time">[${ts}]</span>
      <span class="log-tag ${tagType}">${topic}</span>
      <span>${payload}</span>
    `;
    log.appendChild(row);
    while (log.children.length > 35) {
      log.removeChild(log.firstChild);
    }
    log.scrollTop = log.scrollHeight;
  }

  function renderCaseSvg() {
    const svg = document.getElementById('g4-house-svg');

    const sharedDefs = `
      <defs>
        <linearGradient id="g4-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FEF08A" stop-opacity="0.65"/>
          <stop offset="1" stop-color="#FBBF24" stop-opacity="0.03"/>
        </linearGradient>
        <radialGradient id="g4-bulb-glow">
          <stop offset="0" stop-color="#FEF3C7" stop-opacity="0.85"/>
          <stop offset="1" stop-color="#FBBF24" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="g4-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3E2F23"/>
          <stop offset="1" stop-color="#271D15"/>
        </linearGradient>
      </defs>
    `;

    if (currentCaseIdx === 0) {
      // STORING 1: DE DISCO-GANG (Zelf-verblindende Lux feedback-loop)
      const lampOn = isPatched ? true : (pokeState ? true : (tick % 2 === 0));
      const luxRead = isPatched ? 12 : (pokeState ? 18 : (lampOn ? 440 : 14));
      // Analoge lux-wijzer hoek (-72deg bij 0 lux tot +72deg bij 500 lux)
      const luxFrac = Math.min(1, (isPatched ? 420 : luxRead) / 500);
      const needleDeg = -72 + luxFrac * 144;

      svg.innerHTML = sharedDefs + `
        <!-- Gang doorsnede links + Diagnose-meter rechts -->
        <rect x="24" y="22" width="366" height="216" rx="8" fill="#151E28" stroke="#3B4A5A" stroke-width="2.5"/>
        <rect x="26" y="224" width="362" height="12" fill="url(#g4-floor)"/>

        <!-- Nachtraam buiten (echte duisternis: 12 lux) -->
        <rect x="44" y="54" width="66" height="74" rx="4" fill="#080D14" stroke="#526273" stroke-width="2.5"/>
        <line x1="77" y1="54" x2="77" y2="128" stroke="#526273" stroke-width="2"/>
        <circle cx="62" cy="74" r="7" fill="#E2E8F0"/><circle cx="65" cy="71" r="6" fill="#080D14"/>
        <text x="77" y="143" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.2">BUITEN: 12 lux</text>
        ${isPatched ? `
          <rect x="44" y="150" width="66" height="18" rx="4" fill="#0F766E" stroke="#2DD4BF" stroke-width="1.4"/>
          <text x="77" y="162" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8" font-weight="700">BUITEN-LDR</text>
          <path d="M110,159 C155,159 155,34 214,34" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-dasharray="5 3" class="svg-flow-forward"/>
        ` : ''}

        <!-- Kapstok & gangdeur -->
        <line x1="336" y1="92" x2="336" y2="224" stroke="#64748B" stroke-width="3"/>
        <path d="M326,102 Q336,94 346,102 M324,224 L336,210 L348,224" fill="none" stroke="#64748B" stroke-width="2.5"/>
        <path d="M326,106 L318,148 H334 Z" fill="#0F766E" opacity="0.8"/>

        <!-- Plafondlamp + Lichtkegel recht op binnen-sensor -->
        <line x1="234" y1="22" x2="234" y2="38" stroke="#94A3B8" stroke-width="2"/>
        <path d="M210,38 H258 L266,50 H202 Z" fill="#475569" stroke="#94A3B8" stroke-width="1.2"/>
        <ellipse cx="234" cy="51" rx="14" ry="4" fill="${lampOn ? '#FEF08A' : '#1E293B'}"/>
        ${lampOn ? `
          <polygon points="206,50 262,50 318,224 150,224" fill="url(#g4-cone)"/>
          <circle cx="234" cy="68" r="46" fill="url(#g4-bulb-glow)"/>
        ` : `
          <rect x="27" y="25" width="360" height="199" fill="#05080C" opacity="0.48"/>
        `}

        <!-- Binnen-Lichtsensor (LDR) recht onder de lamp -->
        <rect x="211" y="152" width="46" height="24" rx="4" fill="${isPatched ? '#1E293B' : '#0F766E'}" stroke="${isPatched ? '#475569' : '#5EEAD4'}" stroke-width="1.6"/>
        <circle cx="234" cy="160" r="3.5" fill="${lampOn && !pokeState && !isPatched ? '#FEF08A' : '#38BDF8'}"/>
        <text x="234" y="172" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5" font-weight="700">LDR GANG</text>

        <!-- Hand boven sensor bij interactieve test -->
        ${pokeState && !isPatched ? `
          <g transform="translate(234, 138)">
            <rect x="-28" y="-6" width="56" height="11" rx="5.5" fill="#E5BE98" stroke="#A16207" stroke-width="1.2"/>
            <text x="0" y="-11" text-anchor="middle" fill="#FDE68A" font-family="JetBrains Mono" font-size="8.5" font-weight="700">✋ SCHADUW (18 lux)</text>
          </g>
        ` : ''}

        <!-- Rode Feedback-lus pijl wanneer nog NIET gepatcht -->
        ${!isPatched && !pokeState ? `
          <path d="M258,164 C302,164 304,54 268,46" fill="none" stroke="#EF4444" stroke-width="2.2" stroke-dasharray="5 3" class="svg-flow-forward"/>
          <rect x="148" y="188" width="172" height="20" rx="4" fill="#7F1D1D" stroke="#F87171" stroke-width="1"/>
          <text x="234" y="201" text-anchor="middle" fill="#FEE2E2" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
            ${lampOn ? '440 LUX! → REGEL B ZET UIT!' : '14 LUX! → REGEL A ZET AAN!'}
          </text>
        ` : ''}

        <!-- Rechter Diagnose-paneel: Analoge Lux-Meter -->
        <rect x="406" y="22" width="170" height="216" rx="8" fill="#121921" stroke="#2D3B4A" stroke-width="2"/>
        <text x="491" y="44" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="9" font-weight="700">LUX-METER DIAGNOSE</text>
        <!-- Wijzerplaat -->
        <path d="M435,126 A56,56 0 0 1 547,126" fill="none" stroke="#263341" stroke-width="10" stroke-linecap="round"/>
        <path d="M435,126 A56,56 0 0 1 464,77" fill="none" stroke="#38BDF8" stroke-width="4"/>
        <path d="M512,74 A56,56 0 0 1 547,126" fill="none" stroke="${isPatched ? '#22C55E' : '#EF4444'}" stroke-width="4"/>
        <g transform="translate(491, 126) rotate(${needleDeg})">
          <line x1="0" y1="0" x2="0" y2="-46" stroke="#F4F1EA" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <circle cx="491" cy="126" r="5" fill="#E50124"/>
        <text x="434" y="142" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono" font-size="8">0</text>
        <text x="548" y="142" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono" font-size="8">500</text>
        <text x="491" y="164" text-anchor="middle" fill="${isPatched ? '#4ADE80' : '#FBBF24'}" font-family="JetBrains Mono" font-size="14" font-weight="700">
          ${isPatched ? '420 lux' : `${luxRead} lux`}
        </text>
        <rect x="420" y="180" width="142" height="42" rx="5" fill="${isPatched ? '#113A28' : '#2A1418'}" stroke="${isPatched ? '#22C55E' : '#7F1D1D'}"/>
        <text x="491" y="197" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
          ${isPatched ? '✓ ONTKOPPELD (PIR)' : `LAMP: ${lampOn ? 'FEL AAN' : 'DONKER UIT'}`}
        </text>
        <text x="491" y="212" text-anchor="middle" fill="${isPatched ? '#86EFAC' : '#FCA5A5'}" font-family="JetBrains Mono" font-size="8">
          ${isPatched ? 'Geen disco-lus meer' : '1x per sec AAN/UIT!'}
        </text>
      `;
    } else if (currentCaseIdx === 1) {
      // STORING 2: THERMOSTAAT-OORLOG (Vloerverwarming vs Split-Airco zonder Deadband)
      const fighting = !isPatched;
      const tempNum = pokeState ? 19.4 : 21.5;
      const heatActive = fighting || pokeState;
      const coolActive = fighting && !pokeState;

      svg.innerHTML = sharedDefs + `
        <!-- Woonkamer Klimaat-doorsnede -->
        <rect x="24" y="22" width="372" height="176" rx="8" fill="#151E28" stroke="#3B4A5A" stroke-width="2.5"/>

        <!-- Tuindeur links (opent bij tocht-test) -->
        <rect x="38" y="64" width="44" height="122" fill="${pokeState ? '#0B253C' : '#1E293B'}" stroke="#64748B" stroke-width="2"/>
        ${pokeState ? `
          <polygon points="38,64 60,72 60,178 38,186" fill="#334155" stroke="#94A3B8" stroke-width="1.5"/>
          <path d="M64,104 H116 M64,128 H108" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3" class="svg-flow-forward"/>
          <text x="90" y="94" text-anchor="middle" fill="#7DD3FC" font-family="JetBrains Mono" font-size="8.5">-1 °C TOCHT</text>
        ` : `<circle cx="74" cy="126" r="2.5" fill="#CBD5E1"/>`}

        <!-- Split-unit Airco rechtsboven -->
        <rect x="240" y="34" width="138" height="34" rx="6" fill="${coolActive ? '#172E54' : '#1E293B'}" stroke="${coolActive ? '#60A5FA' : '#64748B'}" stroke-width="2"/>
        <line x1="252" y1="60" x2="366" y2="60" stroke="#93C5FD" stroke-width="2"/>
        <text x="309" y="51" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="9" font-weight="700">
          AIRCO: ${coolActive ? 'KOELEN 1.8 kW' : 'UIT (0 W)'}
        </text>
        ${coolActive ? `
          <g stroke="#38BDF8" stroke-width="2.4" stroke-dasharray="5 5" fill="none" class="g4-cool-stream">
            <path d="M262,70 C256,98 242,112 232,134"/>
            <path d="M308,70 C304,98 296,114 288,136"/>
            <path d="M352,70 C348,98 340,114 332,136"/>
          </g>
        ` : ''}

        <!-- Vloerverwarming serpentines onder de vloer + opstijgende hitte -->
        <path d="M46,190 H376" stroke="#475569" stroke-width="2"/>
        <path d="M56,184 Q74,176 92,184 T128,184 T164,184 T200,184 T236,184 T272,184 T308,184 T344,184 T376,184"
              fill="none" stroke="${heatActive ? '#EF4444' : '#475569'}" stroke-width="5" stroke-linecap="round"/>
        ${heatActive ? `
          <g stroke="#F87171" stroke-width="2.2" stroke-dasharray="5 5" fill="none" class="g4-heat-stream">
            <path d="M140,176 C136,154 146,142 140,122"/>
            <path d="M210,176 C206,154 216,142 210,122"/>
            <path d="M280,176 C276,154 286,142 280,122"/>
          </g>
        ` : ''}

        <!-- Botsingswolk in het midden bij conflict -->
        ${fighting && !pokeState ? `
          <g class="g4-spark">
            <rect x="134" y="102" width="186" height="26" rx="13" fill="#7F1D1D" stroke="#F87171" stroke-width="1.5"/>
            <text x="227" y="119" text-anchor="middle" fill="#FEF2F2" font-family="JetBrains Mono" font-size="9" font-weight="700">⚡ 3.9 kW ENERGIE-OORLOG!</text>
          </g>
        ` : ''}

        <!-- Rechter Paneel: Kamertemperatuur & kW-meter -->
        <rect x="410" y="22" width="166" height="176" rx="8" fill="#121921" stroke="#2D3B4A" stroke-width="2"/>
        <text x="493" y="44" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5" font-weight="700">KLIMAAT & VERBRUIK</text>
        <text x="493" y="74" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="20" font-weight="700">${tempNum.toFixed(1)} °C</text>
        <rect x="426" y="90" width="134" height="44" rx="6" fill="${fighting ? '#2A1418' : '#113A28'}" stroke="${fighting ? '#EF4444' : '#22C55E'}"/>
        <text x="493" y="108" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8">ACTUEEL VERMOGEN</text>
        <text x="493" y="125" text-anchor="middle" fill="${fighting ? '#FCA5A5' : '#86EFAC'}" font-family="JetBrains Mono" font-size="12" font-weight="700">
          ${fighting ? '3.9 kW (€400/mnd)' : (pokeState ? '2.1 kW (Bijwarmen)' : '0.0 kW (Rust)')}
        </text>
        <text x="493" y="156" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="8">
          ${isPatched ? 'Deadband: 4.5 °C breed' : 'Overlap: 21.0–22.0 °C!'}
        </text>
        <text x="493" y="172" text-anchor="middle" fill="${isPatched ? '#4ADE80' : '#FBBF24'}" font-family="JetBrains Mono" font-size="8" font-weight="700">
          ${isPatched ? '✓ Mutex Vergrendeld' : '⚠ Geen Deadband!'}
        </text>

        <!-- Onderbalk: Visuele Setpoint- & Deadband-schaal (18°C .. 26°C) -->
        <rect x="24" y="208" width="552" height="38" rx="6" fill="#0B1016" stroke="#263341"/>
        ${isPatched ? `
          <rect x="40" y="216" width="135" height="12" rx="3" fill="#EF4444" opacity="0.75"/>
          <rect x="175" y="216" width="235" height="12" rx="3" fill="#14532D" stroke="#22C55E" stroke-width="1"/>
          <rect x="410" y="216" width="150" height="12" rx="3" fill="#3B82F6" opacity="0.75"/>
          <text x="107" y="225" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5" font-weight="700">WARM &lt; 20°C</text>
          <text x="292" y="225" text-anchor="middle" fill="#86EFAC" font-family="JetBrains Mono" font-size="7.8" font-weight="700">✓ DEADBAND 20.0–24.5°C (RUST)</text>
          <text x="485" y="225" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5" font-weight="700">KOEL &gt; 24.5°C</text>
        ` : `
          <rect x="40" y="216" width="295" height="12" rx="3" fill="#EF4444" opacity="0.7"/>
          <rect x="255" y="216" width="305" height="12" rx="3" fill="#3B82F6" opacity="0.65"/>
          <rect x="255" y="215" width="80" height="14" rx="2" fill="#991B1B" stroke="#FBBF24" stroke-width="1.4"/>
          <text x="140" y="225" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5">VERWARMEN &lt; 22°C</text>
          <text x="295" y="225" text-anchor="middle" fill="#FEF08A" font-family="JetBrains Mono" font-size="7.5" font-weight="700">BOTSING!</text>
          <text x="450" y="225" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5">KOELEN &gt; 21°C</text>
        `}
        <text x="300" y="241" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="7.5">Huidige kamertemperatuur: ${tempNum.toFixed(1)} °C</text>
      `;
    } else if (currentCaseIdx === 2) {
      // STORING 3: DODE ZOLDER DOOR SLIMME LAMP ACHTER DOMME WANDSCHAKELAAR
      const switchOn = isPatched ? true : pokeState;
      svg.innerHTML = sharedDefs + `
        <!-- 3-laags Woonhuis Doorsnede met Schuine Kap -->
        <polygon points="34,74 214,14 394,74" fill="#16202B" stroke="#475569" stroke-width="2.5"/>
        <rect x="46" y="74" width="336" height="58" fill="#151E28" stroke="#3B4A5A" stroke-width="2"/>
        <rect x="46" y="132" width="336" height="58" fill="#131B24" stroke="#3B4A5A" stroke-width="2"/>
        <rect x="46" y="190" width="336" height="54" fill="#10171F" stroke="#3B4A5A" stroke-width="2"/>

        <text x="58" y="68" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5" font-weight="700">2e · ZOLDER</text>
        <text x="58" y="90" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5" font-weight="700">1e · OVERLOOP</text>
        <text x="58" y="206" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5" font-weight="700">BG · METERKAST &amp; WOONKAMER</text>

        <!-- Trap tussen BG -> 1e -> Zolder -->
        <path d="M138,244 L168,190 M168,190 L198,132" stroke="#334155" stroke-width="3"/>

        <!-- Hub op Begane Grond -->
        <rect x="74" y="212" width="54" height="24" rx="4" fill="#0F766E" stroke="#5EEAD4" stroke-width="1.6"/>
        <text x="101" y="227" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8.5" font-weight="700">HUB</text>

        <!-- Slimme Zigbee-lamp op Overloop (enige 230V Mesh-router in het midden!) -->
        ${switchOn ? '<circle cx="234" cy="100" r="28" fill="url(#g4-bulb-glow)"/>' : ''}
        <circle cx="234" cy="100" r="14" fill="${switchOn ? '#0F766E' : '#3F171A'}" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2"/>
        <text x="234" y="98" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5" font-weight="700">LAMP</text>
        <text x="234" y="108" text-anchor="middle" fill="${switchOn ? '#99F6E4' : '#FCA5A5'}" font-family="JetBrains Mono" font-size="6.8">${switchOn ? '230V' : '0V!'}</text>

        <!-- Zolder Rookmelder & Lekkagesensor -->
        <rect x="218" y="38" width="128" height="26" rx="5" fill="${switchOn ? '#113A28' : '#3F171A'}" stroke="${switchOn ? '#4ADE80' : '#EF4444'}" stroke-width="1.8"/>
        <text x="282" y="54" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
          ZOLDER: ${switchOn ? 'ONLINE ✓' : 'OFFLINE ✗'}
        </text>

        <!-- Mesh-paden (BG -> Overloop -> Zolder) -->
        <line x1="128" y1="216" x2="222" y2="112" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2.4" stroke-dasharray="5 3" class="${switchOn ? 'svg-flow-forward' : ''}"/>
        <line x1="244" y1="88" x2="274" y2="64" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2.4" stroke-dasharray="5 3" class="${switchOn ? 'svg-flow-forward' : ''}"/>
        ${!switchOn ? `
          <circle cx="260" cy="76" r="7" fill="#7F1D1D" stroke="#F87171" stroke-width="1.4"/>
          <text x="260" y="79" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8" font-weight="700">✕</text>
        ` : ''}

        <!-- Rechter Detail-loep: De Fysieke Wandschakelaar & 230V Fasedraad -->
        <rect x="402" y="22" width="174" height="222" rx="8" fill="#121921" stroke="#2D3B4A" stroke-width="2"/>
        <text x="489" y="42" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8.5" font-weight="700">DETAIL: OVERLOOP WANDDOOS</text>

        <!-- Bruine 230V Fasedraad + Schakelcontact -->
        <line x1="426" y1="104" x2="466" y2="104" stroke="#D97706" stroke-width="3.5"/>
        <circle cx="466" cy="104" r="3.5" fill="#FBBF24"/>
        <circle cx="512" cy="104" r="3.5" fill="${switchOn ? '#FBBF24' : '#64748B'}"/>
        ${isPatched ? `
          <!-- Permanente 230V doorverbinding via slimme inbouwmodule -->
          <path d="M466,104 H512" stroke="#22C55E" stroke-width="4"/>
          <rect x="450" y="64" width="78" height="24" rx="4" fill="#0F766E" stroke="#2DD4BF" stroke-width="1.5"/>
          <text x="489" y="79" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.8" font-weight="700">INBOUWMODULE</text>
        ` : (switchOn ? `
          <line x1="466" y1="104" x2="512" y2="104" stroke="#FBBF24" stroke-width="3.5"/>
        ` : `
          <!-- OPEN wipschakelaar onderbreekt 230V! -->
          <line x1="466" y1="104" x2="506" y2="82" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>
          <text x="489" y="74" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="8" font-weight="700">STROOMONDERBREKING!</text>
        `)}
        <line x1="512" y1="104" x2="552" y2="104" stroke="${switchOn ? '#D97706' : '#475569'}" stroke-width="3.5"/>
        <text x="430" y="120" fill="#FBBF24" font-family="JetBrains Mono" font-size="7.5">230V L</text>
        <text x="550" y="120" text-anchor="end" fill="${switchOn ? '#86EFAC' : '#F87171'}" font-family="JetBrains Mono" font-size="7.5">${switchOn ? '230V NAAR LAMP' : '0V DOOD!'}</text>

        <!-- Wandschakelaar Icoon -->
        <rect x="459" y="140" width="60" height="60" rx="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
        <rect x="471" y="152" width="36" height="36" rx="3" fill="${switchOn ? '#CBD5E1' : '#94A3B8'}" stroke="#64748B" stroke-width="1.5"/>
        <circle cx="489" cy="${switchOn ? 160 : 180}" r="3" fill="${switchOn ? '#15803D' : '#B91C1C'}"/>
        <text x="489" y="218" text-anchor="middle" fill="${switchOn ? '#86EFAC' : '#FCA5A5'}" font-family="JetBrains Mono" font-size="8.2" font-weight="700">
          ${isPatched ? '230V VAST (DECOUPLED)' : `WIP: ${switchOn ? 'AAN (MESH OK)' : 'UIT DOOR OMA'}`}
        </text>
      `;
    } else {
      // STORING 4: GLASVEZEL-BREUK VOORDEUR LOCKOUT VS LOCAL-FIRST
      svg.innerHTML = sharedDefs + `
        <!-- Links: Woning met Voordeurslot, RFID-lezer & Lokale Hub -->
        <rect x="22" y="24" width="246" height="214" rx="8" fill="#151E28" stroke="#3B4A5A" stroke-width="2.5"/>
        <text x="36" y="44" fill="#94A3B8" font-family="JetBrains Mono" font-size="9" font-weight="700">WONING · LOKAAL LAN (ACTIEF)</text>

        <!-- Voordeur + Slim Slot + SKG Noodcilinder -->
        <rect x="38" y="62" width="76" height="158" rx="3" fill="#4A3525" stroke="#7C5A3F" stroke-width="2"/>
        <rect x="92" y="114" width="34" height="54" rx="5" fill="${isPatched ? '#113A28' : '#3F171A'}" stroke="${isPatched ? '#4ADE80' : '#F87171'}" stroke-width="2"/>
        <text x="109" y="135" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8" font-weight="700">${isPatched ? 'OPEN' : 'VAST!'}</text>
        <!-- Sleutelgat indien gepatcht -->
        ${isPatched ? `<circle cx="109" cy="150" r="3" fill="#FBBF24"/><rect x="108" y="152" width="2" height="6" fill="#FBBF24"/>` : `<line x1="104" y1="148" x2="114" y2="156" stroke="#EF4444" stroke-width="2"/>`}

        <!-- Bewoner met RFID-tag buiten voor de dichte deur -->
        <circle cx="62" cy="118" r="9" fill="#E5BE98"/>
        <path d="M50,162 Q62,130 74,162 Z" fill="#0284C7"/>
        <rect x="74" y="128" width="14" height="10" rx="2" fill="#FBBF24"/>
        <text x="64" y="182" text-anchor="middle" fill="#FDE68A" font-family="JetBrains Mono" font-size="7.8">${pokeState ? 'TAG GEHOUDEN!' : 'RFID TAG'}</text>

        <!-- Lokale Smarthome Hub in de hal -->
        <rect x="176" y="114" width="76" height="54" rx="6" fill="#0F766E" stroke="#5EEAD4" stroke-width="2"/>
        <text x="214" y="137" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">HUB LAN</text>
        <text x="214" y="152" text-anchor="middle" fill="#99F6E4" font-family="JetBrains Mono" font-size="7.5">192.168.1.10</text>

        ${isPatched ? `
          <!-- Directe 14ms lokale verbinding Hub -> Slot! -->
          <path d="M176,140 H128" stroke="#4ADE80" stroke-width="3.5" stroke-dasharray="5 3" class="svg-flow-forward"/>
          <rect x="122" y="76" width="134" height="24" rx="5" fill="#113A28" stroke="#22C55E"/>
          <text x="189" y="92" text-anchor="middle" fill="#86EFAC" font-family="JetBrains Mono" font-size="8.5" font-weight="700">✓ LOKAAL IN 14 ms!</text>
        ` : `
          <!-- Mislukte omweg naar kapotte buitenkabel -->
          <path d="M252,140 H318" stroke="#EF4444" stroke-width="2.6" stroke-dasharray="4 4"/>
          <text x="192" y="196" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="8">Wacht op Cloud-antwoord...</text>
        `}

        <!-- Midden: Straatgeul met doorgegraven glasvezelkabel -->
        <rect x="286" y="78" width="96" height="128" rx="6" fill="#1A1617" stroke="#52525B" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="334" y="96" text-anchor="middle" fill="#FBBF24" font-family="JetBrains Mono" font-size="8" font-weight="700">⚠ GRAAFWERK</text>
        <!-- Geel-zwart afzethek -->
        <rect x="298" y="106" width="72" height="10" rx="2" fill="#FBBF24"/>
        <path d="M306,106 L300,116 M322,106 L316,116 M338,106 L332,116 M354,106 L348,116" stroke="#18181B" stroke-width="3"/>
        <!-- Gebroken glasvezel + vonk -->
        <line x1="286" y1="140" x2="322" y2="140" stroke="#EF4444" stroke-width="3"/>
        <line x1="346" y1="148" x2="382" y2="140" stroke="#475569" stroke-width="3"/>
        <g class="g4-spark">
          <circle cx="334" cy="143" r="10" fill="#7F1D1D" stroke="#F87171" stroke-width="1.5"/>
          <text x="334" y="147" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">✕</text>
        </g>
        <text x="334" y="176" text-anchor="middle" fill="#F87171" font-family="JetBrains Mono" font-size="8" font-weight="700">GLASVEZEL BREUK</text>
        <text x="334" y="190" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="7.5">WAN OFFLINE</text>

        <!-- Rechts: Onbereikbare Fabrikant Cloud -->
        <rect x="400" y="48" width="178" height="168" rx="10" fill="${isPatched ? '#121921' : '#261317'}" stroke="${isPatched ? '#334155' : '#EF4444'}" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="M454,96 Q450,82 464,80 Q470,68 486,72 Q498,66 506,80 Q518,82 514,96 Z" fill="#334155" stroke="#94A3B8" stroke-width="1.4"/>
        <text x="489" y="120" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="9.5" font-weight="700">EXTERNE CLOUD API</text>
        <text x="489" y="140" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="8">iot-cloud.example</text>
        <rect x="420" y="154" width="138" height="42" rx="5" fill="#0D1319" stroke="#475569"/>
        <text x="489" y="172" text-anchor="middle" fill="${isPatched ? '#94A3B8' : '#F87171'}" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
          ${isPatched ? 'NIET MEER NODIG ✓' : 'HTTP 503 TIMEOUT'}
        </text>
        <text x="489" y="186" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono" font-size="7.5">
          ${isPatched ? 'Slot werkt zonder internet' : '5000 ms verstreken'}
        </text>
      `;
    }
  }

  function stepSimulation() {
    if (document.hidden) return; // Zero CPU usage when tab is in background!
    tick++;
    renderCaseSvg();

    if (isPatched) {
      if (tick % 3 === 0) {
        appendBus('ok', 'SYS/HEALTH', 'Alle actoren en sensoren stabiel — geen foutmeldingen.');
      }
      return;
    }

    if (currentCaseIdx === 0) {
      if (pokeState) {
        appendBus('info', 'sensor/gang_lux', '{"lux": 18} (hand blokkeert lamplicht → lamp blijft nu even AAN!)');
      } else if (tick % 2 === 0) {
        appendBus('info', 'sensor/gang_lux', '{"lux": 14} → REGEL_A triggert: light.gang_plafond = AAN');
      } else {
        appendBus('err', 'sensor/gang_lux', '{"lux": 440} (meet eigen lamplicht!) → REGEL_B triggert: light.gang_plafond = UIT!');
      }
    } else if (currentCaseIdx === 1) {
      if (tick % 2 === 0) {
        appendBus('warn', 'climate/vloer', 'Temp 21.5 °C < 22.0 °C → Vloerverwarming AAN (2100 W)');
      } else {
        appendBus('err', 'climate/airco', 'Temp 21.5 °C > 21.0 °C → Split-Airco KOELEN AAN (1800 W) — CONFLICT!');
      }
    } else if (currentCaseIdx === 2) {
      if (pokeState) {
        appendBus('ok', 'zigbee/mesh', 'Wandschakelaar AAN → overloop_lamp heeft 230V → Zolder rookmelder weer ONLINE (LQI 142)!');
      } else {
        appendBus('err', 'zigbee/zolder', 'TIMEOUT: rookmelder_zolder onbereikbaar! Laatste router zigbee.overloop_lamp reageert niet (0V).');
      }
    } else {
      appendBus('err', 'cloud/webhook', 'RFID Tag OK (12ms), POST https://cloud-iot.example/unlock → ERR_INTERNET_DISCONNECTED (Timeout 5000ms)');
    }
  }

  function renderRulesAndForm() {
    const c = CASES[currentCaseIdx];
    const rulesArr = isPatched ? c.patchedRules : c.brokenRules;
    document.getElementById('g4-rules-code').innerHTML = rulesArr.map((r) =>
      `<div class="code-rule" style="border-color:${isPatched ? '#22C55E' : '#2E3D4D'}">${r}</div>`
    ).join('');

    document.getElementById('g4-cause-options').innerHTML = c.causes.map((opt) => `
      <label class="radio-option">
        <input type="radio" name="g4-cause" value="${opt.id}" ${selectedCause === opt.id ? 'checked' : ''} />
        <span>${opt.text}</span>
      </label>
    `).join('');

    document.getElementById('g4-fix-options').innerHTML = c.fixes.map((opt) => `
      <label class="radio-option">
        <input type="radio" name="g4-fix" value="${opt.id}" ${selectedFix === opt.id ? 'checked' : ''} />
        <span>${opt.text}</span>
      </label>
    `).join('');

    document.querySelectorAll('input[name="g4-cause"]').forEach((el) => {
      el.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        selectedCause = e.target.value;
      });
    });

    document.querySelectorAll('input[name="g4-fix"]').forEach((el) => {
      el.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        selectedFix = e.target.value;
      });
    });
  }

  function setFeedback(type, html) {
    SHCore.notifyFeedback(document.getElementById('g4-feedback'), type, html);
  }

  let wrongDiagnoses = 0;

  function applyAndVerifyFix() {
    const c = CASES[currentCaseIdx];
    if (!selectedCause || !selectedFix) {
      SHCore.SHAudio.error();
      setFeedback('warn', 'Selecteer eerst zowel bij <strong>Stap 1 (Hoofdoorzaak)</strong> als bij <strong>Stap 2 (Structurele ingreep)</strong> een antwoord.');
      return;
    }

    if (selectedCause !== c.correctCause) {
      wrongDiagnoses++;
      SHCore.SHAudio.error();
      setFeedback('error', '<strong>Diagnose (Stap 1) klopt nog niet!</strong> Bestudeer de berichten in de Live Event-Bus en gebruik de testknop onder het huis om te zien wat de sensoren precies doen.');
      return;
    }

    if (selectedFix !== c.correctFix) {
      wrongDiagnoses++;
      SHCore.SHAudio.error();
      setFeedback('error', '<strong>Je hebt de juiste oorzaak gevonden, maar je gekozen oplossing (Stap 2) is een schijnoplossing of gevaarlijk!</strong> Kies een echte technische oplossing.');
      return;
    }

    // Success — stop de storings-timer voor 0% achtergrond-CPU!
    isPatched = true;
    if (loopTimer) { clearInterval(loopTimer); loopTimer = null; }
    const sharpBonus = wrongDiagnoses === 0 && !hintUsedThisLevel;
    document.getElementById('g4-sys-led').className = 'led-dot green';
    const badge = document.getElementById('g4-live-badge');
    badge.textContent = 'STATUS: GEPATCHT & STABIEL ✓';
    badge.style.color = '#34D399';
    document.getElementById('g4-bus-rate').textContent = 'Systeem stabiel';
    renderRulesAndForm();
    renderCaseSvg();
    appendBus('ok', 'PATCH/APPLIED', 'Nieuwe systeemconfiguratie geladen — storing blijvend verholpen!');

    setFeedback('success', `<strong>✓ Storing blijvend opgelost! ${sharpBonus ? '(+50 XP Scherpe Diagnose Bonus!)' : ''}</strong>`);
    SHCore.completeLevel('debugger', currentCaseIdx, { hintUsed: hintUsedThisLevel, bonus: sharpBonus });
    renderTabs();

    const isLast = currentCaseIdx >= CASES.length - 1;
    const qs = window.location.search.includes('embed=1') ? '?embed=1' : '';
    SHCore.showDebriefModal({
      kicker: `Storing ${currentCaseIdx + 1} Opgelost`,
      title: 'Systeemstoring Vakkundig Verholpen!',
      bodyHtml: `<p>Je hebt de onderliggende systeeminteractie opgespoord in de Event-Bus en verholpen zonder lapmiddelen.</p>`,
      lessonHtml: c.lesson,
      nextLabel: isLast ? 'Naar de Finale: Game 05 Energie Architect →' : `Volgende Storing (Storing ${currentCaseIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = `./energie.html${qs}`;
        } else {
          currentCaseIdx++;
          hintUsedThisLevel = false;
          loadCase();
        }
      }
    });
  }

  function loadCase() {
    const c = CASES[currentCaseIdx];
    isPatched = false;
    pokeState = false;
    busPaused = false;
    selectedCause = '';
    selectedFix = '';
    wrongDiagnoses = 0;
    tick = 0;

    document.getElementById('g4-case-title').textContent = c.title;
    document.getElementById('g4-klacht-kicker').textContent = `KLANTKLACHT · STORING ${currentCaseIdx + 1} VAN ${CASES.length}`;
    document.getElementById('g4-klacht-desc').textContent = c.klacht;
    document.getElementById('g4-sys-led').className = 'led-dot red';
    const badge = document.getElementById('g4-live-badge');
    badge.textContent = 'STATUS: SYSTEEMFOUT ACTIEF';
    badge.style.color = '#F87171';
    document.getElementById('btn-pause-bus').textContent = '⏸ Pauzeer Log';
    document.getElementById('g4-bus-rate').textContent = 'Live stream actief';
    document.getElementById('btn-poke-action').textContent = c.pokeLabel;
    document.getElementById('g4-event-log').innerHTML = '';

    setFeedback('', '');
    renderTabs();
    renderRulesAndForm();
    renderCaseSvg();
    stepSimulation();

    if (loopTimer) clearInterval(loopTimer);
    loopTimer = setInterval(stepSimulation, 1150);
  }

  document.getElementById('btn-pause-bus').addEventListener('click', () => {
    SHCore.SHAudio.click();
    busPaused = !busPaused;
    document.getElementById('btn-pause-bus').textContent = busPaused ? '▶ Hervat Log' : '⏸ Pauzeer Log';
    document.getElementById('g4-bus-rate').textContent = busPaused ? 'Gepauzeerd' : 'Live stream actief';
  });

  function togglePokeG4() {
    if (isPatched) return;
    SHCore.SHAudio.click();
    pokeState = !pokeState;
    renderCaseSvg();
    stepSimulation();
  }

  document.getElementById('btn-poke-action').addEventListener('click', togglePokeG4);
  const houseSvgEl = document.getElementById('g4-house-svg');
  if (houseSvgEl) {
    houseSvgEl.style.cursor = 'pointer';
    houseSvgEl.addEventListener('click', togglePokeG4);
  }

  document.getElementById('btn-apply-fix-g4').addEventListener('click', applyAndVerifyFix);

  document.getElementById('btn-reset-g4').addEventListener('click', () => {
    SHCore.SHAudio.click();
    loadCase();
  });

  function triggerHintG4() {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Diagnose-tip:</strong> ${CASES[currentCaseIdx].hint}`);
  }

  document.getElementById('btn-hint-g4').addEventListener('click', triggerHintG4);

  document.getElementById('btn-theory-g4').addEventListener('click', () => {
    SHCore.showTheoryModal('Systeemcomplexiteit, Loops & Local-First', [
      {
        term: 'Feedback-Loop (Oscillatie)',
        desc: 'Ontstaat wanneer de actie van een regel (bijv. lamp aan) de sensorwaarde verandert die een tegenovergestelde regel aanstuurt (bijv. lichtsensor ziet licht → lamp uit → donker → lamp aan).'
      },
      {
        term: 'Conflicterende Regels & Deadband',
        desc: 'Twee automatiseringen die hetzelfde klimaat of apparaat in tegengestelde richting sturen. Een Deadband (dode zone, bijv. 3 tot 4 °C tussen verwarmen en koelen) voorkomt dat systemen tegen elkaar vechten.'
      },
      {
        term: 'Decoupled Mode (Slimme Inbouwmodule)',
        desc: 'Houdt permanent 230V spanning op slimme lampen zodat hun radio en mesh-router functie altijd online blijven, terwijl de fysieke wandschakelaar alleen een digitaal signaal geeft.'
      },
      {
        term: 'Local-First vs Cloud-Afhankelijk',
        desc: 'Een goed smarthome draait zijn regels lokaal op een controller in de meterkast (bijv. Home Assistant, KNX, Matter/Zigbee). Als het internet uitvalt, werken alle schakelaars en sloten binnen 15 ms gewoon door.'
      }
    ]);
  });

  currentCaseIdx = SHCore.getInitialLevelIndex('debugger', CASES.length);
  SHCore.bindKeyboardShortcuts({
    onLevel: (idx) => {
      if (idx < CASES.length && idx !== currentCaseIdx) {
        SHCore.SHAudio.click();
        currentCaseIdx = idx;
        hintUsedThisLevel = false;
        loadCase();
      }
    },
    onPrimary: applyAndVerifyFix,
    onHint: triggerHintG4
  });

  loadCase();
})();
