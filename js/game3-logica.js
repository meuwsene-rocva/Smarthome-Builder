/* ==========================================================================
   GAME 03: LOGICA LAB — Triggers, EN/OF/NIET Condities, Timers & Hysterese
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('logica', true);

  const CHALLENGES = [
    {
      id: 0,
      title: 'UITDAGING 1 · DE 50W OPRITSCHIJNWERPER',
      mission: 'Ontwerp de automatisering voor de felle 50W schijnwerper boven de oprit. Hij moet aanspringen zodra iemand de oprit oploopt in het donker, lang genoeg aanblijven om je fiets te parkeren, en daarna vanzelf weer uitgaan.',
      hint: 'Kies als Trigger "PIR Oprit ziet beweging" (niet zonsondergang, anders brandt hij de hele avond zonder bezoek!). Voeg alleen de conditie "Buitenlicht < 80 lux" toe en stel de timer in op "Na 3 min zonder beweging UIT".',
      lesson: 'Het gouden onderscheid in elk smarthome: een <strong>Trigger (Gebeurtenis)</strong> is het exacte moment waarop iets verandert (<em>"er start beweging"</em>). Een <strong>Conditie (Toestand)</strong> controleert wat op dat moment waar is (<em>"het is nu donker"</em>). Draai je ze om, dan schakelt je lamp op het verkeerde moment.',
      schema: {
        triggerLabel: '1. WANNEER (Trigger — Gebeurtenis):',
        triggerType: 'select',
        triggers: [
          { id: 'sunset_event', text: 'Zon gaat onder (om 17:30)' },
          { id: 'pir_driveway', text: 'PIR Oprit detecteert beweging' },
          { id: 'door_open', text: 'Voordeur gaat van binnenuit open' }
        ],
        condLabel: '2. ALLEEN ALS (EN-Condities — vink aan wat moet gelden):',
        conditions: [
          { id: 'is_dark', text: 'Buitenlichtsensor < 80 lux (Het is donker)' },
          { id: 'someone_home', text: 'Er is al iemand thuis in de woning' },
          { id: 'is_raining', text: 'Regensensor = NAT' }
        ],
        timerLabel: '3. NALOOPTIJD / AUTO-UIT TIMER:',
        timers: [
          { id: 'none', text: 'Geen timer (blijft permanent AAN)' },
          { id: 'off_2s', text: 'Na 2 seconden direct weer UIT' },
          { id: 'off_3m', text: 'Na 3 minuten zonder beweging automatisch UIT' }
        ],
        actionText: 'Zet 50W Opritschijnwerper AAN'
      },
      defaults: {
        trigger: 'sunset_event',
        gate: 'AND',
        conds: [],
        timer: 'none'
      },
      scenarios: [
        {
          name: '21:30 · Pakketbezorger loopt oprit op (donker, niemand thuis)',
          evaluate(cfg) {
            if (cfg.trigger !== 'pir_driveway') return { ok: false, why: 'Bezorger opent de voordeur niet en zonsondergang was al uren geleden!' };
            if (cfg.conds.includes('someone_home')) return { ok: false, why: 'Je eist dat iemand thuis is, dus de bezorger staat in het pikkedonker!' };
            if (cfg.conds.includes('is_raining')) return { ok: false, why: 'Het is droog buiten, dus je regen-conditie blokkeert de lamp!' };
            return { ok: true, why: 'Lamp springt keurig aan bij beweging in het donker.' };
          }
        },
        {
          name: '13:00 · Postbode loopt oprit op in felle zon (18.000 lux)',
          evaluate(cfg) {
            if (cfg.trigger === 'pir_driveway' && !cfg.conds.includes('is_dark')) {
              return { ok: false, why: 'Zonder lichtconditie (< 80 lux) springt de 50W lamp midden op de dag aan!' };
            }
            return { ok: true, why: 'Lamp blijft overdag netjes uit.' };
          }
        },
        {
          name: '17:30 · Zon zakt onder de horizon, oprit is helemaal leeg',
          evaluate(cfg) {
            if (cfg.trigger === 'sunset_event') {
              return { ok: false, why: 'Omdat "Zon gaat onder" je trigger is, gaat de schijnwerper aan op een lege oprit!' };
            }
            return { ok: true, why: 'Geen beweging op de oprit, dus lamp blijft rustig uit.' };
          }
        },
        {
          name: '23:00 · Bewoner parkeert 45 sec zijn fiets op het slot',
          evaluate(cfg) {
            if (cfg.trigger !== 'pir_driveway') return { ok: false, why: 'Lamp ging überhaupt niet aan toen de fietser de oprit opreed.' };
            if (cfg.timer === 'off_2s') return { ok: false, why: 'Met 2 sec timer valt het licht uit terwijl de bewoner zijn fietssleutel zoekt!' };
            if (cfg.conds.includes('is_raining')) return { ok: false, why: 'Het regent niet, dus de lamp bleef uit.' };
            return { ok: true, why: 'Blijft stabiel aan tijdens het parkeren.' };
          }
        },
        {
          name: '01:15 · Tien minuten nadat een kat over de oprit liep',
          evaluate(cfg) {
            if (cfg.timer === 'none') {
              return { ok: false, why: 'Zonder auto-uit timer brandt de 50W schijnwerper nu de rest van de nacht!' };
            }
            return { ok: true, why: 'Na 3 minuten zonder beweging netjes uitgeschakeld.' };
          }
        }
      ]
    },
    {
      id: 1,
      title: 'UITDAGING 2 · DE "STILZITTEN OP DE BANK" BUG',
      mission: 'Bouw een slimme UITSCHAKEL-regel voor de woonkamerlampen! Bespaar stroom als iedereen de kamer verlaat, maar voorkom dat het gezin tijdens een spannende film of het lezen van een boek plotseling in het donker zit.',
      hint: 'Zet de trigger op "10 minuten geen beweging" (1 minuut is veel te kort!). Kies de EN-poort ("ALLE voorwaarden waar") en vink BEIDE NIET-condities aan (TV staat UIT én Leesmodus staat UIT). Kies tot slot "Dim eerst 15s naar 20%" als waarschuwing!',
      lesson: 'Een klassieke PIR-sensor ziet alléén <em>verplaatsing van lichaamswarmte</em>, geen stilzittende mensen! Door <strong>contextuele toestand (State)</strong> mee te nemen — zoals het stroomverbruik van de TV via een slimme stekker en een geleidelijke dim-waarschuwing — maak je een frustratievrij huis.',
      schema: {
        triggerLabel: '1. WANNEER (Trigger):',
        triggerType: 'select',
        triggers: [
          { id: 'pir_1m', text: 'PIR Woonkamer ziet 1 minuut géén beweging' },
          { id: 'pir_10m', text: 'PIR Woonkamer ziet 10 minuten géén beweging' },
          { id: 'tv_off_only', text: 'Alleen zodra de TV wordt uitgezet' }
        ],
        hasGateSelector: true,
        condLabel: '2. VOORWAARDEN VOOR UITSCHAKELEN:',
        conditions: [
          { id: 'not_tv_on', text: 'NIET: TV-stekker verbruikt > 35W (oftewel: TV staat UIT)' },
          { id: 'not_reading', text: 'NIET: Leesmodus-knop bij fauteuil actief' },
          { id: 'after_23', text: 'Alleen na 23:00 uur \'s avonds' }
        ],
        timerLabel: '3. UITSCHAKEL-GEDRAG:',
        timers: [
          { id: 'hard_off', text: 'Direct naar 0% uitschakelen (pats-boem donker)' },
          { id: 'soft_dim', text: 'Dim eerst 15 sec naar 20% vóór volledig UIT (waarschuwing)' }
        ],
        actionText: 'Schakel Woonkamerverlichting UIT'
      },
      defaults: {
        trigger: 'pir_1m',
        gate: 'OR',
        conds: ['not_tv_on'],
        timer: 'hard_off'
      },
      scenarios: [
        {
          name: '19:30 · Gezin gaat boven de was opvouwen (20 min weg, TV & Lees uit)',
          evaluate(cfg) {
            if (cfg.trigger === 'tv_off_only') return { ok: false, why: 'De TV stond al niet aan, dus het licht blijft de hele avond onnodig branden!' };
            if (cfg.conds.includes('after_23')) return { ok: false, why: 'Door "Alleen na 23:00" blijft het licht om 19:30 in een lege kamer branden!' };
            if (cfg.conds.length === 0) return { ok: true, why: 'Schakelt uit.' };
            return { ok: true, why: 'Kamer is echt verlaten → verlichting gaat netjes uit.' };
          }
        },
        {
          name: '20:45 · Filmavond! TV trekt 85W, gezin zit 25 min doodstil op de bank',
          evaluate(cfg) {
            if (cfg.trigger === 'tv_off_only') return { ok: true, why: 'Blijft aan tijdens film.' };
            const hasTvGuard = cfg.conds.includes('not_tv_on');
            if (!hasTvGuard) return { ok: false, why: 'BOZE HUISGENOTEN! Je controleert niet of de TV aanstaat, dus het licht valt uit midden in de film!' };
            if (cfg.gate === 'OR' && cfg.conds.includes('not_reading')) {
              return { ok: false, why: 'PAS OP: Met de OF-poort is "Leesmodus staat UIT" al genoeg om het licht alsnog uit te gooien terwijl de TV aanstaat! Gebruik EN!' };
            }
            return { ok: true, why: 'TV-verbruik (>35W) houdt de uitschakelregel keurig tegen.' };
          }
        },
        {
          name: '21:30 · Oma leest roerloos een boek (Leesmodus AAN, TV staat UIT)',
          evaluate(cfg) {
            if (cfg.trigger === 'tv_off_only') return { ok: true, why: 'Blijft aan.' };
            const hasReadGuard = cfg.conds.includes('not_reading');
            if (!hasReadGuard) return { ok: false, why: 'Oma zit ineens in het donker! Voeg de NIET-Leesmodus conditie toe.' };
            if (cfg.gate === 'OR' && cfg.conds.includes('not_tv_on')) {
              return { ok: false, why: 'Met de OF-poort ziet de hub dat de TV uitstaat en gooit hij alsnog Oma\'s leeslamp uit! Zet de poort op EN.' };
            }
            return { ok: true, why: 'Leesmodus beschermt Oma tegen uitschakelen.' };
          }
        },
        {
          name: '18:15 · Bewoner denkt 90 sec stil na bij het aanrecht (TV & Lees uit)',
          evaluate(cfg) {
            if (cfg.trigger === 'pir_1m') {
              return { ok: false, why: '1 minuut geen beweging is veel te zenuwachtig voor een woonkamer! Kies 10 minuten.' };
            }
            return { ok: true, why: '10 minuten marge voorkomt nerveus uitvallen.' };
          }
        },
        {
          name: '22:15 · Gast zit zonder TV op zijn telefoon; wil niet plots schrikken',
          evaluate(cfg) {
            if (cfg.timer !== 'soft_dim') {
              return { ok: false, why: 'Met "Direct naar 0%" zit een gast in één klap in het zwart. Eerst kort dimmen geeft kans om even te bewegen!' };
            }
            return { ok: true, why: 'Zachte dim-waarschuwing van 15 sec werkt top.' };
          }
        }
      ]
    },
    {
      id: 2,
      title: 'UITDAGING 3 · HET INBRAAKALARM MET HUISKAT MINOES',
      mission: 'Configureer het huisalarm! Het moet afgaan bij inbraak via deur of ingeslagen ruit (ook overdag!), mag NIET afgaan op huiskat Minoes in de woonkamer, en moet bewoners bij thuiskomst 20 seconden tijd geven om hun pincode in te toetsen.',
      hint: 'Vink bij de OF-triggers zowel "Buitendeur/Raamcontact OPEN" als "Glasbreuksensor" aan, maar LAAT "PIR Woonkamer" UIT vanwege kat Minoes! Vereis alleen "Alarm = GEWAPEND" (niet donker!) en kies "20 sec inloopvertraging".',
      lesson: 'In beveiligingssystemen combineer je <strong>OF-logica voor meerdere detectoren</strong> (deur OF raam OF glasbreuk) met een <strong>EN-toestand</strong> (systeem gewapend) én een <strong>tijdsvertraging (Entry Delay)</strong>. Eén verkeerde sensor in de OF-lijst (zoals een niet-huisdierbestendige PIR) maakt het hele systeem onbruikbaar.',
      schema: {
        triggerLabel: '1. WANNEER (OF-Triggers — vink aan welke sensoren alarm starten):',
        triggerType: 'multi',
        triggers: [
          { id: 'trig_perimeter', text: 'Buitendeur- of Raamcontact gaat OPEN' },
          { id: 'trig_glass', text: 'Akoestische Glasbreuksensor hoort rinkelend glas' },
          { id: 'trig_pir_cat', text: 'Gevoelige PIR Woonkamer ziet beweging' }
        ],
        condLabel: '2. ALLEEN ALS (EN-Condities):',
        conditions: [
          { id: 'armed_away', text: 'Systeemstatus = GEWAPEND (Afwezig)' },
          { id: 'dark_outside', text: 'Buiten is het donker (< 50 lux)' }
        ],
        timerLabel: '3. SIRENE VERTRAGING:',
        timers: [
          { id: 'instant', text: '0 sec — Loei onmiddellijk op 110 dB!' },
          { id: 'delay_20s', text: '20 sec inloopvertraging (stopt bij geldige pincode)' }
        ],
        actionText: 'Activeer 110 dB Sirene + Pushmelding'
      },
      defaults: {
        multiTriggers: ['trig_perimeter', 'trig_pir_cat'],
        gate: 'AND',
        conds: ['armed_away', 'dark_outside'],
        timer: 'instant'
      },
      scenarios: [
        {
          name: '14:10 · Inbreker breekt overdag de achterdeur open (Gezin op werk)',
          evaluate(cfg) {
            if (!cfg.multiTriggers.includes('trig_perimeter')) return { ok: false, why: 'Deurcontact zit niet bij je triggers — de inbreker loopt zo naar binnen!' };
            if (cfg.conds.includes('dark_outside')) return { ok: false, why: 'De meeste woninginbraken gebeuren overdag! Verwijder de donker-conditie.' };
            if (!cfg.conds.includes('armed_away')) return { ok: true, why: 'Gaat af.' };
            return { ok: true, why: 'Inbraak overdag gedetecteerd → sirene geactiveerd.' };
          }
        },
        {
          name: '03:00 · Inbreker slaat ruit in zonder kozijn te openen (Vakantie)',
          evaluate(cfg) {
            if (!cfg.multiTriggers.includes('trig_glass')) {
              return { ok: false, why: 'Het magneetcontact bleef dicht terwijl het glas brak! Vink ook de Glasbreuksensor aan.' };
            }
            return { ok: true, why: 'Glasbreuk triggert direct de alarmprocedure.' };
          }
        },
        {
          name: '11:20 · Huiskat Minoes springt op tafel terwijl alarm GEWAPEND staat',
          evaluate(cfg) {
            if (cfg.multiTriggers.includes('trig_pir_cat')) {
              return { ok: false, why: 'MIAUW-WIEOEW! De woonkamer-PIR ziet kat Minoes en zet de hele straat op stelten!' };
            }
            return { ok: true, why: 'Schilbeveiliging (deur/raam + glasbreuk) negeert Minoes veilig.' };
          }
        },
        {
          name: '18:30 · Bewoner opent tuindeur tijdens het koken (Systeem ONTWAPEND)',
          evaluate(cfg) {
            if (!cfg.conds.includes('armed_away')) {
              return { ok: false, why: 'Je mist de conditie "Systeemstatus = GEWAPEND" — nu loeit de sirene elke keer dat je zelf de deur opent!' };
            }
            return { ok: true, why: 'Systeem staat niet gewapend, dus geen alarm.' };
          }
        },
        {
          name: '17:50 · Bewoner komt thuis, opent voordeur en toetst na 9 sec pincode in',
          evaluate(cfg) {
            if (cfg.timer === 'instant') {
              return { ok: false, why: 'Met 0 sec vertraging knalt de 110 dB sirene al voordat je bij het bedieningspaneel in de gang bent!' };
            }
            return { ok: true, why: '20 sec inloopvertraging geeft tijd om netjes te ontwapenen.' };
          }
        }
      ]
    },
    {
      id: 3,
      title: 'UITDAGING 4 · HET KLAPPERENDE ZONNESCHERM (HYSTERESE)',
      mission: 'Stuur het gemotoriseerde knikarm-zonnescherm aan! Rol uit bij aanhoudende felle zon, voorkom dat de motor doorbrandt op dagen met losse stapelwolken, én zorg dat storm of regen het scherm ALTIJD direct intrekt.',
      hint: 'Vink beide uitrol-voorwaarden aan (> 35.000 lux én veilig weer < 5 Bft/droog). Stel Hysterese in op "Minstens 5 min stabiel zonnig" tegen klapperen, en kies bij Veiligheid-Override "DIRECT intrekken (0 sec) bij Wind ≥ 6 Bft OF Regen"!',
      lesson: 'Zonder <strong>Hysterese (dempings-/stabilisatietijd of boven-/ondergrens)</strong> gaan actuatoren rond het kantelpunt eindeloos pendelen ("klapperen"). Maar let op de uitzondering: <strong>veiligheids-overrides</strong> (storm/regen/noodstop) mogen nóóit op een comfort-timer wachten!',
      schema: {
        triggerLabel: '1. UITROL-VOORWAARDEN (EN-groep):',
        triggerType: 'multi',
        triggers: [
          { id: 'sun_35k', text: 'Zonlichtsensor > 35.000 lux (Felle zon op gevel)' },
          { id: 'weather_calm', text: 'Windsensor < 5 Bft EN Regensensor = DROOG' }
        ],
        condLabel: '2. ANTI-KLAPPER / HYSTERESE INSTELLING:',
        conditions: [
          { id: 'hyst_5m', text: 'Vereis 5 minuten stabiele zonmeting vóór bewegen (Hysterese)' },
          { id: 'wait_3h', text: 'Wacht 3 uur onafgebroken zon vóór uitrollen' }
        ],
        timerLabel: '3. VEILIGHEIDS-OVERRIDE (STORMWIND / REGEN):',
        timers: [
          { id: 'no_override', text: 'Geen aparte override (gebruik dezelfde wachttijd)' },
          { id: 'instant_retract', text: 'DIRECT intrekken (0 sec!) zodra Wind ≥ 6 Bft OF Regen = NAT' }
        ],
        actionText: 'Stuur Buismotor Zonnescherm (Uit / In)'
      },
      defaults: {
        multiTriggers: ['sun_35k'],
        gate: 'AND',
        conds: [],
        timer: 'no_override'
      },
      scenarios: [
        {
          name: '12:30 · Zonnige lentedag (50.000 lux al 20 min, 2 Bft, droog)',
          evaluate(cfg) {
            if (!cfg.multiTriggers.includes('sun_35k')) return { ok: false, why: 'Zonder zonlichtsensor weet het scherm niet wanneer de zon schijnt!' };
            if (cfg.conds.includes('wait_3h')) return { ok: false, why: 'Als je 3 uur wacht is de woonkamer al opgewarmd tot een sauna van 29 °C!' };
            return { ok: true, why: 'Scherm rolt soepel uit en houdt het huis koel.' };
          }
        },
        {
          name: '13:20 · Hollands wolkenweer: elke 35 sec wisselt 42k en 14k lux',
          evaluate(cfg) {
            if (!cfg.conds.includes('hyst_5m')) {
              return { ok: false, why: 'MOTOR OVERVERHIT! Zonder 5 min hysterese rolt het scherm 60 keer per uur in en uit!' };
            }
            return { ok: true, why: 'Hysterese filtert korte wolkjes perfect weg.' };
          }
        },
        {
          name: '14:45 · Plotselinge windstoot 7 Bft terwijl scherm volledig uitstaat!',
          evaluate(cfg) {
            if (cfg.timer !== 'instant_retract') {
              return { ok: false, why: 'KRAK! Omdat je geen directe 0-sec storm-override hebt, rukte de windstoot de knikarmen uit de gevel!' };
            }
            return { ok: true, why: 'Nood-override omzeilt hysterese en trekt scherm onmiddellijk veilig in.' };
          }
        },
        {
          name: '15:30 · Strakblauwe lucht (55.000 lux), maar stormachtige wind 6 Bft',
          evaluate(cfg) {
            if (!cfg.multiTriggers.includes('weather_calm')) {
              return { ok: false, why: 'Je controleert bij het uitrollen niet op wind < 5 Bft — het scherm rolt uit midden in de storm!' };
            }
            return { ok: true, why: 'Blijft ondanks felle zon veilig ingetrokken door windbewaking.' };
          }
        },
        {
          name: '16:15 · Plotselinge zomerse plensbui terwijl de zon nog fel schijnt',
          evaluate(cfg) {
            if (!cfg.multiTriggers.includes('weather_calm') || cfg.timer !== 'instant_retract') {
              return { ok: false, why: 'Het doek wordt kletsnat en rolt nat op of blijft uithangen in de bui!' };
            }
            return { ok: true, why: 'Regensensor trekt het doek direct droog naar binnen.' };
          }
        }
      ]
    }
  ];

  let currentIdx = 0;
  let ruleCfg = {};
  let lastResults = null;
  let hintUsedThisLevel = false;
  let attemptsThisLevel = 0;
  let isTesting = false;
  let viewIdx = 0;
  let stepTimer = null;

  function cloneDefaults(def) {
    return {
      trigger: def.trigger || '',
      multiTriggers: def.multiTriggers ? [...def.multiTriggers] : [],
      gate: def.gate || 'AND',
      conds: [...(def.conds || [])],
      timer: def.timer || ''
    };
  }

  function renderTabs() {
    const st = SHCore.getState().games.logica;
    const container = document.getElementById('g3-level-tabs');
    container.innerHTML = CHALLENGES.map((ch, idx) => {
      const done = st.completedLevels.includes(idx);
      return `
        <button type="button" class="level-tab ${idx === currentIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-idx="${idx}">
          <span>Regel ${idx + 1}</span>
          ${done ? '<span class="check">✓</span>' : ''}
        </button>
      `;
    }).join('');

    container.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isTesting) return;
        SHCore.SHAudio.click();
        currentIdx = Number(btn.dataset.idx);
        hintUsedThisLevel = false;
        loadChallenge();
      });
    });
  }

  function renderFlowAndScenarios() {
    const ch = CHALLENGES[currentIdx];
    const s = ch.schema;

    let trigText = '';
    let hasTrig = true;
    if (s.triggerType === 'select') {
      const found = s.triggers.find((t) => t.id === ruleCfg.trigger);
      trigText = found ? found.text : '—';
    } else {
      const names = s.triggers.filter((t) => ruleCfg.multiTriggers.includes(t.id)).map((t) => t.text);
      hasTrig = names.length > 0;
      trigText = hasTrig ? names.join('  OF  ') : '(Geen geselecteerd!)';
    }

    const activeConds = s.conditions.filter((c) => ruleCfg.conds.includes(c.id)).map((c) => c.text);
    const joinWord = ruleCfg.gate === 'OR' ? '  OF  ' : '  EN  ';
    const condText = activeConds.length ? activeConds.join(joinWord) : '(Geen extra voorwaarden — altijd doorlaten)';

    const foundTimer = s.timers.find((t) => t.id === ruleCfg.timer);
    const timerText = foundTimer ? foundTimer.text : '—';

    document.getElementById('g3-flow-preview').innerHTML = `
      <div class="flow-node">
        <span class="flow-node-tag trig">⚡ STAP 1 · TRIGGER <span class="gate-pill ${hasTrig ? 'true' : 'false'}">${hasTrig ? 'GEKOPPELD' : 'LEEG'}</span></span>
        <div class="flow-node-val">${trigText}</div>
      </div>
      <div class="flow-node">
        <span class="flow-node-tag cond">🔀 STAP 2 · POORT: ${ruleCfg.gate === 'OR' ? 'OF (OR)' : 'EN (AND)'} <span class="gate-pill ${activeConds.length ? 'true' : 'false'}">${activeConds.length} ACTIEF</span></span>
        <div class="flow-node-val">${condText}</div>
      </div>
      <div class="flow-node">
        <span class="flow-node-tag time">⏱ STAP 3 · TIMER / OVERRIDE</span>
        <div class="flow-node-val">${timerText}</div>
      </div>
      <div class="flow-node">
        <span class="flow-node-tag act">🔌 STAP 4 · ACTIE</span>
        <div class="flow-node-val">${s.actionText}</div>
      </div>
    `;

    const evaluatedCount = lastResults ? lastResults.filter(Boolean).length : 0;
    const passCount = lastResults ? lastResults.filter((r) => r && r.ok).length : 0;
    document.getElementById('g3-pass-counter').textContent = evaluatedCount > 0
      ? `SCENARIO'S: ${passCount} / ${ch.scenarios.length} GESLAAGD`
      : `SCENARIO'S: NOG NIET GETEST`;

    const listEl = document.getElementById('g3-scenario-list');
    listEl.innerHTML = ch.scenarios.map((sc, i) => {
      const res = lastResults ? lastResults[i] : null;
      const cls = res ? (res.ok ? 'pass' : 'fail') : '';
      const badge = res ? (res.ok ? '✓ PASS' : '✗ FAIL') : 'WACHT';
      return `
        <div class="scenario-card ${cls} ${i === viewIdx ? 'viewing' : ''}" data-idx="${i}" role="button" tabindex="0" aria-label="Bekijk scenario ${i + 1} in de live scène">
          <div>
            <div style="font-weight:600;color:#F8FAFC;">${sc.name}</div>
            ${res ? `<div style="font-size:0.77rem;color:${res.ok ? '#86EFAC' : '#FCA5A5'};margin-top:0.2rem;">${res.why}</div>` : ''}
          </div>
          <span class="scenario-status">${badge}</span>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.scenario-card').forEach((card) => {
      const open = () => {
        if (isTesting) return;
        viewIdx = Number(card.dataset.idx);
        SHCore.SHAudio.click();
        renderFlowAndScenarios();
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });

    renderScene();
  }

  function renderScene() {
    const host = document.getElementById('g3-scene');
    if (!host || !window.G3Scenes) return;
    const ch = CHALLENGES[currentIdx];
    const res = lastResults ? lastResults[viewIdx] : null;
    host.innerHTML = window.G3Scenes.render(currentIdx, viewIdx, res ? res.ok : null);

    const pipsEl = document.getElementById('g3-scene-pips');
    pipsEl.innerHTML = ch.scenarios.map((_, i) => {
      const r = lastResults ? lastResults[i] : null;
      const cls = r ? (r.ok ? 'pass' : 'fail') : '';
      return `<button type="button" class="g3-pip ${cls} ${i === viewIdx ? 'active' : ''}" data-idx="${i}" aria-label="Scenario ${i + 1}">S${i + 1}</button>`;
    }).join('');
    pipsEl.querySelectorAll('.g3-pip').forEach((pip) => {
      pip.addEventListener('click', () => {
        if (isTesting) return;
        viewIdx = Number(pip.dataset.idx);
        SHCore.SHAudio.click();
        renderFlowAndScenarios();
      });
    });

    const hint = document.getElementById('g3-scene-hint');
    if (hint) {
      hint.textContent = isTesting
        ? `Stress-test loopt · scenario ${viewIdx + 1} van ${ch.scenarios.length}`
        : (lastResults ? 'Resultaat · klik een scenario om terug te kijken' : 'Live scène · klik een scenario om te bekijken');
    }
  }

  function renderBuilder() {
    const ch = CHALLENGES[currentIdx];
    const s = ch.schema;
    const host = document.getElementById('g3-rule-builder');

    let trigHtml = '';
    if (s.triggerType === 'select') {
      const opts = s.triggers.map((t) =>
        `<option value="${t.id}" ${ruleCfg.trigger === t.id ? 'selected' : ''}>${t.text}</option>`
      ).join('');
      trigHtml = `<select class="hw-select" id="g3-trig-select">${opts}</select>`;
    } else {
      trigHtml = s.triggers.map((t) => `
        <label class="check-row">
          <input type="checkbox" class="g3-multi-trig" value="${t.id}" ${ruleCfg.multiTriggers.includes(t.id) ? 'checked' : ''} />
          <span>${t.text}</span>
        </label>
      `).join('');
    }

    const gateHtml = s.hasGateSelector ? `
      <div style="margin-bottom:0.55rem;">
        <label class="control-label" for="g3-gate-select">Logische Poort tussen voorwaarden:</label>
        <select class="hw-select" id="g3-gate-select">
          <option value="AND" ${ruleCfg.gate === 'AND' ? 'selected' : ''}>EN-poort (ALLE aangevinkte voorwaarden moeten waar zijn)</option>
          <option value="OR" ${ruleCfg.gate === 'OR' ? 'selected' : ''}>OF-poort (Minstens ÉÉN voorwaarde hoeft maar waar te zijn)</option>
        </select>
      </div>
    ` : '';

    const condsHtml = s.conditions.map((c) => `
      <label class="check-row">
        <input type="checkbox" class="g3-cond-check" value="${c.id}" ${ruleCfg.conds.includes(c.id) ? 'checked' : ''} />
        <span>${c.text}</span>
      </label>
    `).join('');

    const timersHtml = s.timers.map((t) =>
      `<option value="${t.id}" ${ruleCfg.timer === t.id ? 'selected' : ''}>${t.text}</option>`
    ).join('');

    host.innerHTML = `
      <div class="rule-section">
        <div class="rule-section-head">${s.triggerLabel}</div>
        ${trigHtml}
      </div>

      <div class="rule-section">
        <div class="rule-section-head">${s.condLabel}</div>
        ${gateHtml}
        ${condsHtml}
      </div>

      <div class="rule-section" style="margin-bottom:0;">
        <div class="rule-section-head">${s.timerLabel}</div>
        <select class="hw-select" id="g3-timer-select">${timersHtml}</select>
      </div>
    `;

    const trigSel = document.getElementById('g3-trig-select');
    if (trigSel) {
      trigSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        ruleCfg.trigger = e.target.value;
        lastResults = null;
        renderFlowAndScenarios();
      });
    }

    host.querySelectorAll('.g3-multi-trig').forEach((cb) => {
      cb.addEventListener('change', () => {
        SHCore.SHAudio.click();
        ruleCfg.multiTriggers = Array.from(host.querySelectorAll('.g3-multi-trig:checked')).map((el) => el.value);
        lastResults = null;
        renderFlowAndScenarios();
      });
    });

    const gateSel = document.getElementById('g3-gate-select');
    if (gateSel) {
      gateSel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        ruleCfg.gate = e.target.value;
        lastResults = null;
        renderFlowAndScenarios();
      });
    }

    host.querySelectorAll('.g3-cond-check').forEach((cb) => {
      cb.addEventListener('change', () => {
        SHCore.SHAudio.click();
        ruleCfg.conds = Array.from(host.querySelectorAll('.g3-cond-check:checked')).map((el) => el.value);
        lastResults = null;
        renderFlowAndScenarios();
      });
    });

    document.getElementById('g3-timer-select').addEventListener('change', (e) => {
      SHCore.SHAudio.click();
      ruleCfg.timer = e.target.value;
      lastResults = null;
      renderFlowAndScenarios();
    });
  }

  let finalizeTimer = null;
  let fastModeG3 = false;

  function setFeedback(type, html) {
    SHCore.notifyFeedback(document.getElementById('g3-feedback'), type, html);
  }

  function runTests() {
    if (isTesting) return;
    isTesting = true;
    attemptsThisLevel++;
    setFeedback('', '');

    const ch = CHALLENGES[currentIdx];
    const allEvaluated = ch.scenarios.map((sc) => sc.evaluate(ruleCfg));
    lastResults = new Array(ch.scenarios.length).fill(null);
    viewIdx = 0;
    renderFlowAndScenarios();

    const testBtn = document.getElementById('btn-test-g3');
    testBtn.disabled = true;

    let sIdx = 0;
    const stepDelay = fastModeG3 ? 310 : 720;
    const step = () => {
      viewIdx = sIdx;
      lastResults[sIdx] = allEvaluated[sIdx];
      if (allEvaluated[sIdx].ok) SHCore.SHAudio.click();
      else SHCore.SHAudio.error();
      renderFlowAndScenarios();
      sIdx++;

      if (sIdx >= ch.scenarios.length) {
        clearInterval(stepTimer);
        stepTimer = null;
        finalizeTimer = setTimeout(() => {
          finalizeTimer = null;
          isTesting = false;
          testBtn.disabled = false;
          const firstFail = allEvaluated.findIndex((r) => !r.ok);
          if (firstFail >= 0) viewIdx = firstFail;
          renderFlowAndScenarios();
          finalizeTests(ch, allEvaluated);
        }, fastModeG3 ? 280 : 600);
      }
    };
    stepTimer = setInterval(step, stepDelay);
    step();
  }

  function finalizeTests(ch, results) {
    const failed = results.find((r) => !r.ok);
    const led = document.getElementById('g3-led');

    if (failed) {
      led.className = 'led-dot red';
      setFeedback('error', `<strong>Je automatisering faalde op minstens één praktijk-scenario!</strong><br>De live scène toont nu het eerste scenario dat misging. Klik op de rode scenario's om te zien wat er in huis gebeurde.`);
      return;
    }

    const firstTryBonus = attemptsThisLevel === 1 && !hintUsedThisLevel;
    led.className = 'led-dot green';
    setFeedback('success', `<strong>✓ Waterdichte logica! Alle 5 praktijk-scenario's zijn geslaagd. ${firstTryBonus ? '(+50 XP Eerste-Poging Bonus!)' : ''}</strong>`);
    SHCore.completeLevel('logica', currentIdx, { hintUsed: hintUsedThisLevel, bonus: firstTryBonus });
    renderTabs();

    const isLast = currentIdx >= CHALLENGES.length - 1;
    const qs = window.location.search.includes('embed=1') ? '?embed=1' : '';
    SHCore.showDebriefModal({
      kicker: `Uitdaging ${currentIdx + 1} Voltooid`,
      title: 'Automatisering 5/5 Goedgekeurd!',
      bodyHtml: `<p>Je regel doorstond zowel de normale situaties als de beruchte praktijk-uitzonderingen zonder frustratie voor de bewoners.</p>`,
      lessonHtml: ch.lesson,
      nextLabel: isLast ? 'Door naar Game 04: Bug Jager →' : `Volgende Uitdaging (Regel ${currentIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = `./debugger.html${qs}`;
        } else {
          currentIdx++;
          hintUsedThisLevel = false;
          loadChallenge();
        }
      }
    });
  }

  function loadChallenge() {
    const ch = CHALLENGES[currentIdx];
    if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
    if (finalizeTimer) { clearTimeout(finalizeTimer); finalizeTimer = null; }
    document.getElementById('btn-test-g3').disabled = false;
    ruleCfg = cloneDefaults(ch.defaults);
    lastResults = null;
    attemptsThisLevel = 0;
    isTesting = false;
    viewIdx = 0;
    document.getElementById('g3-challenge-title').textContent = ch.title;
    document.getElementById('g3-mission-kicker').textContent = `OPDRACHT REGEL ${currentIdx + 1} VAN ${CHALLENGES.length}`;
    document.getElementById('g3-mission-desc').textContent = ch.mission;
    document.getElementById('g3-led').className = 'led-dot green';
    setFeedback('', '');
    renderTabs();
    renderBuilder();
    renderFlowAndScenarios();
  }

  const speedBtnG3 = document.getElementById('btn-speed-g3');
  if (speedBtnG3) {
    speedBtnG3.addEventListener('click', () => {
      SHCore.SHAudio.click();
      fastModeG3 = !fastModeG3;
      speedBtnG3.textContent = fastModeG3 ? '⏩ 2×' : '⏩ 1×';
      speedBtnG3.classList.toggle('active', fastModeG3);
    });
  }

  document.getElementById('btn-test-g3').addEventListener('click', runTests);

  document.getElementById('btn-reset-g3').addEventListener('click', () => {
    SHCore.SHAudio.click();
    loadChallenge();
  });

  function triggerHintG3() {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Logica-tip:</strong> ${CHALLENGES[currentIdx].hint}`);
  }

  document.getElementById('btn-hint-g3').addEventListener('click', triggerHintG3);

  document.getElementById('btn-theory-g3').addEventListener('click', () => {
    SHCore.showTheoryModal('Triggers, Booleaanse Poorten & Hysterese', [
      {
        term: 'Trigger (Gebeurtenis) vs Conditie (Toestand)',
        desc: 'Een Trigger duurt een fractie van een seconde ("Deur gaat nu open"). Een Conditie is een toestand die uren waar kan zijn ("Zon is onder"). Twee gebeurtenissen zijn nooit op exact dezelfde milliseconde waar!'
      },
      {
        term: 'EN (AND), OF (OR) en NIET (NOT)',
        desc: 'Bij een EN-poort moeten ALLE voorwaarden kloppen. Bij een OF-poort is één voorwaarde al genoeg. Met NIET sluit je situaties uit (bijv. NIET uitschakelen zolang TV aanstaat).'
      },
      {
        term: 'Nalooptijd (Delay / Timeout)',
        desc: 'Houdt een lamp nog enkele minuten aan nadat de laatste beweging is gezien, en reset de klok telkens wanneer er opnieuw beweging is.'
      },
      {
        term: 'Hysterese (Anti-pendel / Deadband)',
        desc: 'Voorkomt dat een systeem rond de grenswaarde (bijv. 20,0 °C of 35.000 lux) continu aan-uit-aan-uit klappert door een wachttijd of een aparte inschakel- en uitschakelgrens te hanteren.'
      }
    ]);
  });

  currentIdx = SHCore.getInitialLevelIndex('logica', CHALLENGES.length);
  SHCore.bindKeyboardShortcuts({
    onLevel: (idx) => {
      if (idx < CHALLENGES.length && idx !== currentIdx && !isTesting) {
        SHCore.SHAudio.click();
        currentIdx = idx;
        hintUsedThisLevel = false;
        loadChallenge();
      }
    },
    onPrimary: runTests,
    onHint: triggerHintG3
  });

  loadChallenge();
})();
