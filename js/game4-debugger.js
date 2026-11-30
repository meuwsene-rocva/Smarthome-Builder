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

    if (currentCaseIdx === 0) {
      // Disco hallway
      const lampOn = isPatched ? true : (pokeState ? true : (tick % 2 === 0));
      const luxRead = isPatched ? 420 : (pokeState ? 18 : (lampOn ? 440 : 14));
      svg.innerHTML = `
        <rect x="70" y="35" width="460" height="175" rx="8" fill="#151E27" stroke="#3B4A5A" stroke-width="2.5"/>
        ${lampOn ? '<circle cx="300" cy="72" r="95" fill="rgba(251,191,36,0.28)"/>' : ''}
        <rect x="275" y="37" width="50" height="10" rx="3" fill="${lampOn ? '#FBBF24' : '#334155'}"/>
        <text x="300" y="26" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="10">
          GANGLAMP: ${lampOn ? 'AAN (100%)' : 'UIT (0%)'}
        </text>

        <!-- Lichtsensor recht onder lamp -->
        <rect x="285" y="128" width="30" height="22" rx="4" fill="#0F766E" stroke="#5EEAD4" stroke-width="1.5"/>
        <text x="300" y="143" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9">LUX</text>
        <text x="300" y="168" text-anchor="middle" fill="${isPatched ? '#86EFAC' : '#FBBF24'}" font-family="JetBrains Mono" font-size="11" font-weight="700">
          ${isPatched ? 'BUITEN-LUX: 12 lux · STABIEL AAN' : `BINNEN-LUX METING: ${luxRead} lux ${pokeState ? '(HAND ERVOOR)' : ''}`}
        </text>
      `;
    } else if (currentCaseIdx === 1) {
      // Thermostat war
      const fighting = !isPatched;
      const roomTemp = pokeState ? '19.4' : '21.5';
      svg.innerHTML = `
        <rect x="70" y="35" width="460" height="175" rx="8" fill="#151E27" stroke="#3B4A5A" stroke-width="2.5"/>
        <!-- Split Airco boven -->
        <rect x="370" y="48" width="125" height="32" rx="5" fill="${fighting ? '#1E3A8A' : '#1E293B'}" stroke="${fighting ? '#60A5FA' : '#64748B'}" stroke-width="2"/>
        <text x="432" y="68" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="9.5">
          AIRCO: ${fighting ? 'KOELEN 1.8 kW ❄️' : 'STANDBY (0 W)'}
        </text>
        ${fighting ? '<path d="M390,85 L370,130 M430,85 L420,130 M470,85 L465,130" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 4"/>' : ''}

        <!-- Vloerverwarming onder -->
        <line x1="90" y1="198" x2="510" y2="198" stroke="${fighting || pokeState ? '#EF4444' : '#475569'}" stroke-width="7" stroke-dasharray="14 6"/>
        <text x="300" y="185" text-anchor="middle" fill="${fighting ? '#FCA5A5' : '#86EFAC'}" font-family="JetBrains Mono" font-size="10">
          ${fighting ? '🔥 VLOERVERWARMING VOLUIT (2.1 kW) + ❄️ AIRCO VOLUIT (1.8 kW)!' : (pokeState ? 'Verwarming vangt koude tocht netjes op' : '✓ RUST IN DE WOONKAMER (0.0 kW · Binnen Deadband 20–24.5°C)')}
        </text>

        <rect x="120" y="95" width="150" height="52" rx="6" fill="#0F172A" stroke="#475569" stroke-width="1.5"/>
        <text x="195" y="116" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono" font-size="9">KAMERTEMPERATUUR</text>
        <text x="195" y="136" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="15" font-weight="700">${roomTemp} °C</text>
      `;
    } else if (currentCaseIdx === 2) {
      // Dead attic via wall switch
      const switchOn = isPatched ? true : pokeState;
      svg.innerHTML = `
        <!-- 3 woonlagen -->
        <rect x="80" y="25" width="440" height="62" fill="#161F28" stroke="#3B4A5A" stroke-width="2"/>
        <rect x="80" y="87" width="440" height="72" fill="#141C24" stroke="#3B4A5A" stroke-width="2"/>
        <rect x="80" y="159" width="440" height="62" fill="#121920" stroke="#3B4A5A" stroke-width="2"/>

        <text x="94" y="44" fill="#94A3B8" font-family="JetBrains Mono" font-size="9.5">ZOLDER</text>
        <text x="94" y="106" fill="#94A3B8" font-family="JetBrains Mono" font-size="9.5">1e VERD. OVERLOOP</text>
        <text x="94" y="178" fill="#94A3B8" font-family="JetBrains Mono" font-size="9.5">BEGANE GROND</text>

        <!-- Hub BG -->
        <rect x="190" y="175" width="52" height="28" rx="4" fill="#0F766E" stroke="#5EEAD4" stroke-width="1.5"/>
        <text x="216" y="193" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">HUB</text>

        <!-- Overloop Slimme Lamp + Wandschakelaar -->
        <circle cx="305" cy="122" r="14" fill="${switchOn ? '#0F766E' : '#451A1A'}" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2"/>
        <text x="305" y="126" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="8">LAMP</text>

        <rect x="405" y="108" width="98" height="30" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
        <text x="454" y="127" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="8.5">
          ${isPatched ? 'INBOUW: 230V VAST' : `SCHAKELAAR: ${switchOn ? 'AAN' : 'UIT (0V!)'}`}
        </text>

        <!-- Zolder Rookmelder -->
        <rect x="370" y="40" width="125" height="30" rx="5" fill="${switchOn ? '#14532D' : '#451A1A'}" stroke="${switchOn ? '#4ADE80' : '#EF4444'}" stroke-width="2"/>
        <text x="432" y="59" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9">
          ZOLDER: ${switchOn ? 'ONLINE ✓' : 'OFFLINE ✗'}
        </text>

        <!-- Mesh lijnen -->
        <line x1="242" y1="185" x2="295" y2="132" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2.2" stroke-dasharray="4 3"/>
        <line x1="318" y1="115" x2="375" y2="62" stroke="${switchOn ? '#2DD4BF' : '#EF4444'}" stroke-width="2.2" stroke-dasharray="4 3"/>
      `;
    } else {
      // Cloud outage front door
      svg.innerHTML = `
        <rect x="65" y="38" width="235" height="170" rx="8" fill="#151E27" stroke="#3B4A5A" stroke-width="2.5"/>
        <text x="82" y="60" fill="#94A3B8" font-family="JetBrains Mono" font-size="10">THUISNETWERK (LAN ACTIEF)</text>

        <!-- Voordeurslot -->
        <rect x="85" y="105" width="82" height="46" rx="6" fill="${isPatched ? '#14532D' : '#451A1A'}" stroke="${isPatched ? '#4ADE80' : '#F87171'}" stroke-width="2"/>
        <text x="126" y="127" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">
          ${isPatched ? '🔓 OPEN (14ms)' : '🔒 GEBLOKKEERD'}
        </text>
        <text x="126" y="142" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono" font-size="8">VOORDEUR</text>

        <!-- Lokale Hub -->
        <rect x="210" y="110" width="68" height="38" rx="5" fill="#0F766E" stroke="#5EEAD4" stroke-width="2"/>
        <text x="244" y="133" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="9" font-weight="700">HUB LAN</text>

        <!-- Cloud rechts -->
        <rect x="365" y="68" width="180" height="110" rx="10" fill="#2A1418" stroke="#EF4444" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="455" y="102" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="10" font-weight="700">☁ EXTERNE CLOUD API</text>
        <text x="455" y="124" text-anchor="middle" fill="#F87171" font-family="JetBrains Mono" font-size="9.5">GLASVEZEL BREUK!</text>
        <text x="455" y="144" text-anchor="middle" fill="#FCA5A5" font-family="JetBrains Mono" font-size="8.5">HTTP 503 UNREACHABLE</text>

        ${isPatched
          ? `<line x1="210" y1="128" x2="167" y2="128" stroke="#4ADE80" stroke-width="3"/>
             <text x="188" y="96" text-anchor="middle" fill="#86EFAC" font-family="JetBrains Mono" font-size="9">100% LOKAAL PAD ✓</text>`
          : `<line x1="278" y1="128" x2="365" y2="128" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="4 4"/>
             <text x="322" y="115" text-anchor="middle" fill="#F87171" font-family="JetBrains Mono" font-size="12" font-weight="700">✗</text>`
        }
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
    const fb = document.getElementById('g4-feedback');
    if (!html) {
      fb.className = 'feedback-banner';
      fb.innerHTML = '';
      return;
    }
    fb.className = `feedback-banner visible ${type}`;
    fb.innerHTML = html;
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

    // Success!
    isPatched = true;
    const sharpBonus = wrongDiagnoses === 0 && !hintUsedThisLevel;
    document.getElementById('g4-sys-led').className = 'led-dot green';
    const badge = document.getElementById('g4-live-badge');
    badge.textContent = 'STATUS: GEPATCHT & STABIEL ✓';
    badge.style.color = '#34D399';
    renderRulesAndForm();
    renderCaseSvg();
    appendBus('ok', 'PATCH/APPLIED', 'Nieuwe systeemconfiguratie geladen — storing verholpen!');

    setFeedback('success', `<strong>✓ Storing blijvend opgelost! ${sharpBonus ? '(+50 XP Scherpe Diagnose Bonus!)' : ''}</strong>`);
    SHCore.completeLevel('debugger', currentCaseIdx, { hintUsed: hintUsedThisLevel, bonus: sharpBonus });
    renderTabs();

    const isLast = currentCaseIdx >= CASES.length - 1;
    SHCore.showDebriefModal({
      kicker: `Storing ${currentCaseIdx + 1} Opgelost`,
      title: 'Systeemstoring Vakkundig Verholpen!',
      bodyHtml: `<p>Je hebt de onderliggende systeeminteractie opgespoord in de Event-Bus en verholpen zonder lapmiddelen.</p>`,
      lessonHtml: c.lesson,
      nextLabel: isLast ? 'Naar de Finale: Game 05 Energie Architect →' : `Volgende Storing (Storing ${currentCaseIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = './energie.html';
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

  document.getElementById('btn-poke-action').addEventListener('click', () => {
    SHCore.SHAudio.click();
    pokeState = !pokeState;
    renderCaseSvg();
    stepSimulation();
  });

  document.getElementById('btn-apply-fix-g4').addEventListener('click', applyAndVerifyFix);

  document.getElementById('btn-reset-g4').addEventListener('click', () => {
    SHCore.SHAudio.click();
    loadCase();
  });

  document.getElementById('btn-hint-g4').addEventListener('click', () => {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Diagnose-tip:</strong> ${CASES[currentCaseIdx].hint}`);
  });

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

  loadCase();
})();
