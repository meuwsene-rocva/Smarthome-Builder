/* ==========================================================================
   GAME 02: SIGNAAL & MESH — RF Propagatie, Muren, Batterij vs Bandbreedte
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('protocollen', true);

  const SOCKET_TOOLS = {
    none: { id: 'none', name: 'Verwijder / Leeg', sub: '€0 · Stopcontact vrijmaken', cost: 0 },
    zigbee_plug: { id: 'zigbee_plug', name: 'Zigbee 230V Stekker', sub: '€20 · Mesh Router (versterkt!)', cost: 20 },
    batt_button: { id: 'batt_button', name: 'Zigbee Batterij-knop', sub: '€12 · End-Device (géén router)', cost: 12 },
    wifi_ap: { id: 'wifi_ap', name: 'Wi-Fi Access Point', sub: '€55 · Versterkt Wi-Fi bereik', cost: 55 }
  };

  const PROTOCOLS = {
    zigbee: { label: 'Zigbee / Thread (Mesh, zuinig, 250 kbps)', cableCost: 0 },
    wifi: { label: 'Wi-Fi (Hoog verbruik, 150 Mbps video)', cableCost: 0 },
    poe: { label: 'UTP / PoE Kabel (+€45 trekwerk, 1 Gbps)', cableCost: 45 }
  };

  const RSSI_THRESHOLD = -78; // Minimum dBm required for reliable link

  // 2D Line segment intersection helper
  function ccw(ax, ay, bx, by, cx, cy) {
    return (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
  }

  function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
    return (
      ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
      ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
    );
  }

  const LEVELS = [
    {
      id: 0,
      title: 'HUIS 1 · STADSAPPARTEMENT (BATTERIJ VS BANDBREEDTE)',
      budget: 60,
      hasInterferencePuzzle: false,
      mission: 'Sluit alle drie de apparaten in dit compacte appartement stabiel aan binnen €60 budget. Let goed op welk apparaat op een kleine knoopcelbatterij werkt en welk apparaat live HD-videobeelden verstuurt!',
      hint: 'Een knoopcelbatterij (CR2032) is op Wi-Fi binnen 4 dagen leeg → zet batterijsensoren op Zigbee/Thread! Een HD Video-deurbel heeft juist veel bandbreedte nodig (Wi-Fi), want Zigbee haalt maar 250 kbps.',
      lesson: 'Er bestaat géén "één beste protocol": <strong>Wi-Fi</strong> heeft hoge bandbreedte voor camera\'s maar vreet batterijstroom. <strong>Zigbee en Thread</strong> sturen piepkleine datapakketjes waardoor een sensor jarenlang op één knoopcel werkt.',
      hub: { x: 110, y: 185 },
      rooms: [
        { x: 40, y: 40, w: 260, h: 280, name: 'WOONKAMER & HAL' },
        { x: 300, y: 40, w: 295, h: 280, name: 'SLAAPKAMER' }
      ],
      walls: [
        { x1: 300, y1: 40, x2: 300, y2: 240, loss: 6, type: 'Gipswand (-6 dB)' }
      ],
      sockets: [
        { id: 'S1', x: 265, y: 280 }
      ],
      endpoints: [
        { id: 'E1', name: 'Voordeur HD Video-Deurbel', x: 85, y: 82, power: 'mains', video: true, defaultProto: 'zigbee' },
        { id: 'E2', name: 'Raamsensor Slaapkamer (Knoopcel)', x: 525, y: 95, power: 'battery', video: false, defaultProto: 'wifi' },
        { id: 'E3', name: 'PIR Bewegingssensor Hal (Knoopcel)', x: 225, y: 120, power: 'battery', video: false, defaultProto: 'wifi' }
      ]
    },
    {
      id: 1,
      title: 'HUIS 2 · DE BETONNEN KERN (HOE WERKT MESH?)',
      budget: 55,
      hasInterferencePuzzle: false,
      mission: 'Een dikke gewapend-betonnen schacht (-28 dB!) blokkeert het radiosignaal tussen de Meterkast en de Achterkamer. Breng het Zigbee-signaal via de open gang beneden naar achteren binnen €55 budget.',
      hint: 'Een Zigbee Batterij-knop (€12) stuurt GEEN mesh-signaal door! Plaats twee Zigbee 230V Stekkers (€20 per stuk = €40) in S1 én S2 in de gang zodat het signaal om de betonnen muur heen hopt.',
      lesson: 'In een <strong>Zigbee- of Thread-mesh</strong> zijn er twee rollen: <em>End-Devices</em> (op batterij, slapen 99% van de tijd en sturen niets door) en <em>Mesh Routers</em> (apparaten op 230V netstroom zoals slimme stekkers en lampen die het netwerk vergroten).',
      hub: { x: 95, y: 145 },
      rooms: [
        { x: 40, y: 40, w: 230, h: 210, name: 'VOORHUIS (METERKAST)' },
        { x: 270, y: 40, w: 90, h: 205, name: 'BETONKERN' },
        { x: 360, y: 40, w: 235, h: 210, name: 'ACHTERKAMER' },
        { x: 40, y: 250, w: 555, h: 75, name: 'DOORLOPENDE GANG' }
      ],
      walls: [
        { x1: 270, y1: 40, x2: 270, y2: 245, loss: 26, thick: true, type: 'Beton (-26 dB)' },
        { x1: 360, y1: 40, x2: 360, y2: 245, loss: 26, thick: true, type: 'Beton (-26 dB)' }
      ],
      sockets: [
        { id: 'S1', x: 215, y: 292 },
        { id: 'S2', x: 425, y: 292 },
        { id: 'S3', x: 315, y: 140 }
      ],
      endpoints: [
        { id: 'E1', name: 'Temperatuursensor Achterkamer (Knoopcel)', x: 525, y: 110, power: 'battery', video: false, defaultProto: 'zigbee' },
        { id: 'E2', name: 'CO₂-sensor Werkplek Achter (230V)', x: 530, y: 205, power: 'mains', video: false, defaultProto: 'zigbee' }
      ]
    },
    {
      id: 2,
      title: 'HUIS 3 · VRIJSTAAND HUIS MET TUINKANTOOR',
      budget: 105,
      hasInterferencePuzzle: false,
      mission: 'Overbrug de achtergevel én tuin naar het Tuinkantoor! Sluit zowel de 4K Beveiligingscamera aan het tuinkantoor als de batterij-vorstsensor en achterdeursensor betrouwbaar aan binnen €105.',
      hint: 'De 4K Camera achterin de tuin heeft hoge bandbreedte nodig: een UTP/PoE-kabel (€45) of een Wi-Fi AP in S2 (€55) werkt, maar let op je totaalbudget met de Zigbee-mesh naar het tuinkantoor (Zigbee 230V stekkers in S1 en S2 = €40 + PoE kabel €45 = €85!).',
      lesson: 'Professionele smarthome-installateurs combineren protocollen slim: <strong>PoE / UTP-bekabeling</strong> voor zware buiten-camera\'s (betrouwbaar én direct gevoed over de netwerkkabel) en een <strong>Zigbee/Thread mesh</strong> via tussenstekkers voor zuinige sensoren.',
      hub: { x: 85, y: 180 },
      rooms: [
        { x: 35, y: 45, w: 235, h: 270, name: 'WOONHUIS' },
        { x: 270, y: 45, w: 155, h: 270, name: 'ACHTERTUIN (BUITEN)' },
        { x: 425, y: 65, w: 180, h: 230, name: 'TUINKANTOOR' }
      ],
      walls: [
        { x1: 270, y1: 45, x2: 270, y2: 315, loss: 11, thick: true, type: 'HR++ Gevel (-11 dB)' },
        { x1: 425, y1: 65, x2: 425, y2: 295, loss: 10, thick: false, type: 'Houtskelet (-10 dB)' }
      ],
      sockets: [
        { id: 'S1', x: 235, y: 180 },
        { id: 'S2', x: 450, y: 180 }
      ],
      endpoints: [
        { id: 'E1', name: 'Achterdeur Contact (Knoopcel)', x: 252, y: 90, power: 'battery', video: false, defaultProto: 'zigbee' },
        { id: 'E2', name: 'Vorstsensor Tuinkantoor (Knoopcel)', x: 555, y: 115, power: 'battery', video: false, defaultProto: 'zigbee' },
        { id: 'E3', name: '4K Buitencamera Tuinkantoor', x: 555, y: 245, power: 'mains', video: true, defaultProto: 'wifi' }
      ]
    },
    {
      id: 3,
      title: 'HUIS 4 · STUDENTENHUIS VOL 2.4 GHz INTERFERENTIE',
      budget: 95,
      hasInterferencePuzzle: true,
      mission: 'Horror-scenario! De Wi-Fi van het studentenhuis én de buren draait voluit op Wi-Fi Kanaal 11, precies op dezelfde frequentie als Zigbee Kanaal 24 (38% pakketverlies!). Los het kanaalconflict op, houd pakketverlies < 5% en verbind alle 4 apparaten binnen €95.',
      hint: '1) Zet het Zigbee-kanaal rechtsboven op Kanaal 15 (vrij van Wi-Fi Kanaal 11!). 2) Gebruik Zigbee 230V stekkers in S1 en S2 voor het mesh-pad naar kamer 3. 3) Zet de Stream-camera in de keuken op Wi-Fi of PoE.',
      lesson: 'Zowel <strong>Wi-Fi, Bluetooth als Zigbee/Thread</strong> delen de drukke <strong>2.4 GHz frequentieband</strong>! Wi-Fi Kanaal 11 overlapt exact met Zigbee Kanaal 24-25. Door Zigbee op Kanaal 15 (of 11/20 afhankelijk van Wi-Fi) te plannen voorkom je onverklaarbare vertragingen en wegvallende sensoren.',
      hub: { x: 80, y: 95 },
      rooms: [
        { x: 35, y: 40, w: 190, h: 140, name: 'KEUKEN (WI-FI CH 11)' },
        { x: 225, y: 40, w: 190, h: 140, name: 'KAMER 1' },
        { x: 415, y: 40, w: 190, h: 280, name: 'KAMER 2 (ACHTER)' },
        { x: 35, y: 180, w: 380, h: 140, name: 'GANG & WOONKAMER' }
      ],
      walls: [
        { x1: 225, y1: 40, x2: 225, y2: 180, loss: 14, thick: true, type: 'Steen (-14 dB)' },
        { x1: 415, y1: 40, x2: 415, y2: 220, loss: 18, thick: true, type: 'Beton (-18 dB)' },
        { x1: 35, y1: 180, x2: 330, y2: 180, loss: 12, thick: false, type: 'Muur (-12 dB)' }
      ],
      sockets: [
        { id: 'S1', x: 200, y: 255 },
        { id: 'S2', x: 385, y: 265 },
        { id: 'S3', x: 315, y: 105 }
      ],
      endpoints: [
        { id: 'E1', name: 'Keuken Deurcamera (HD Stream)', x: 175, y: 85, power: 'mains', video: true, defaultProto: 'wifi' },
        { id: 'E2', name: 'Rookmelder Gang (Knoopcel)', x: 120, y: 265, power: 'battery', video: false, defaultProto: 'zigbee' },
        { id: 'E3', name: 'Raamsensor Kamer 2 (Knoopcel)', x: 550, y: 95, power: 'battery', video: false, defaultProto: 'zigbee' },
        { id: 'E4', name: 'Slim Deurslot Kamer 2 (Batterij)', x: 545, y: 265, power: 'battery', video: false, defaultProto: 'zigbee' }
      ]
    }
  ];

  let currentLevelIdx = 0;
  let activeTool = 'zigbee_plug';
  let socketPlacements = {}; // socketId -> toolId
  let endpointProtocols = {}; // endpointId -> protoId
  let zigbeeChannel = '24';
  let hintUsedThisLevel = false;

  function calcDirectRssi(lvl, x1, y1, x2, y2, extraInterferencePenalty) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    let rssi = -36 - dist * 0.085 - (extraInterferencePenalty || 0);
    lvl.walls.forEach((w) => {
      if (segmentsIntersect(x1, y1, x2, y2, w.x1, w.y1, w.x2, w.y2)) {
        rssi -= w.loss;
      }
    });
    return Math.round(rssi);
  }

  function analyzeNetwork() {
    const lvl = LEVELS[currentLevelIdx];
    const interferencePenalty = lvl.hasInterferencePuzzle
      ? (zigbeeChannel === '24' ? 14 : (zigbeeChannel === '25' ? 9 : 0))
      : 0;
    const packetLossPct = lvl.hasInterferencePuzzle
      ? (zigbeeChannel === '24' ? 38 : (zigbeeChannel === '25' ? 19 : 2))
      : 1;

    // 1. Build Zigbee Mesh graph from Hub -> active zigbee_plug sockets
    const zigbeeNodes = [{ id: 'HUB', x: lvl.hub.x, y: lvl.hub.y, reachable: true, bestRssi: -30, parent: null }];
    lvl.sockets.forEach((s) => {
      if (socketPlacements[s.id] === 'zigbee_plug') {
        zigbeeNodes.push({ id: s.id, x: s.x, y: s.y, reachable: false, bestRssi: -999, parent: null });
      }
    });

    // Multi-hop propagation (relaxation)
    let changed = true;
    while (changed) {
      changed = false;
      for (const target of zigbeeNodes) {
        if (target.id === 'HUB') continue;
        for (const src of zigbeeNodes) {
          if (!src.reachable || src.id === target.id) continue;
          const linkRssi = calcDirectRssi(lvl, src.x, src.y, target.x, target.y, interferencePenalty);
          if (linkRssi >= RSSI_THRESHOLD && linkRssi > target.bestRssi) {
            target.bestRssi = linkRssi;
            target.reachable = true;
            target.parent = src;
            changed = true;
          }
        }
      }
    }

    // 2. Build Wi-Fi sources (Hub + wifi_ap sockets)
    const wifiSources = [{ id: 'HUB', x: lvl.hub.x, y: lvl.hub.y }];
    lvl.sockets.forEach((s) => {
      if (socketPlacements[s.id] === 'wifi_ap') {
        wifiSources.push({ id: s.id, x: s.x, y: s.y });
      }
    });

    // 3. Evaluate each endpoint
    const linksToDraw = [];
    // Add backbone mesh links
    zigbeeNodes.forEach((n) => {
      if (n.parent) {
        linksToDraw.push({
          x1: n.parent.x, y1: n.parent.y, x2: n.x, y2: n.y,
          proto: 'zigbee_backbone', ok: true, rssi: n.bestRssi
        });
      }
    });

    // Add wired AP links
    lvl.sockets.forEach((s) => {
      if (socketPlacements[s.id] === 'wifi_ap') {
        linksToDraw.push({
          x1: lvl.hub.x, y1: lvl.hub.y, x2: s.x, y2: s.y,
          proto: 'poe', ok: true, rssi: -20
        });
      }
    });

    let totalCost = 0;
    lvl.sockets.forEach((s) => {
      const t = socketPlacements[s.id] || 'none';
      totalCost += SOCKET_TOOLS[t].cost;
    });

    const endpointReports = lvl.endpoints.map((ep) => {
      const proto = endpointProtocols[ep.id];
      totalCost += PROTOCOLS[proto].cableCost;

      if (proto === 'poe') {
        linksToDraw.push({
          x1: lvl.hub.x, y1: lvl.hub.y, x2: ep.x, y2: ep.y,
          proto: 'poe', ok: true, rssi: -15
        });
        return {
          ep, proto, rssi: -15, signalOk: true,
          issue: ep.power === 'battery' ? 'Je kunt geen stugge PoE-netwerkkabel in een klein knoopcel-raamsensortje steken!' : null
        };
      }

      if (proto === 'zigbee') {
        let bestSrc = zigbeeNodes[0];
        let bestRssi = -999;
        zigbeeNodes.forEach((n) => {
          if (!n.reachable) return;
          const r = calcDirectRssi(lvl, n.x, n.y, ep.x, ep.y, interferencePenalty);
          if (r > bestRssi) {
            bestRssi = r;
            bestSrc = n;
          }
        });
        const sigOk = bestRssi >= RSSI_THRESHOLD;
        linksToDraw.push({
          x1: bestSrc.x, y1: bestSrc.y, x2: ep.x, y2: ep.y,
          proto: 'zigbee', ok: sigOk, rssi: bestRssi
        });

        let issue = null;
        if (ep.video) {
          issue = `${ep.name} verstuurt HD-video: Zigbee (250 kbps) is veel te traag voor videostreams!`;
        } else if (!sigOk) {
          issue = `${ep.name} heeft te zwak Zigbee-signaal (${bestRssi} dBm, minimaal ${RSSI_THRESHOLD} dBm nodig). Plaats een 230V Mesh-stekker!`;
        }
        return { ep, proto, rssi: bestRssi, signalOk: sigOk, issue };
      }

      // Wi-Fi
      let bestWifiSrc = wifiSources[0];
      let bestWifiRssi = -999;
      wifiSources.forEach((ws) => {
        const r = calcDirectRssi(lvl, ws.x, ws.y, ep.x, ep.y, 2);
        if (r > bestWifiRssi) {
          bestWifiRssi = r;
          bestWifiSrc = ws;
        }
      });
      const sigOk = bestWifiRssi >= RSSI_THRESHOLD;
      linksToDraw.push({
        x1: bestWifiSrc.x, y1: bestWifiSrc.y, x2: ep.x, y2: ep.y,
        proto: 'wifi', ok: sigOk, rssi: bestWifiRssi
      });

      let issue = null;
      if (ep.power === 'battery') {
        issue = `${ep.name} werkt op batterij: Wi-Fi trekt de batterij binnen een paar dagen leeg! Kies Zigbee/Thread.`;
      } else if (!sigOk) {
        issue = `${ep.name} heeft onvoldoende Wi-Fi bereik (${bestWifiRssi} dBm achter dikke muren). Gebruik een Wi-Fi AP of UTP/PoE-kabel!`;
      }
      return { ep, proto, rssi: bestWifiRssi, signalOk: sigOk, issue };
    });

    return {
      totalCost,
      budget: lvl.budget,
      packetLossPct,
      linksToDraw,
      endpointReports
    };
  }

  function renderAll() {
    const lvl = LEVELS[currentLevelIdx];
    const analysis = analyzeNetwork();

    // Header & Budget
    document.getElementById('g2-house-title').textContent = lvl.title;
    const overBudget = analysis.totalCost > analysis.budget;
    const budgetTop = document.getElementById('g2-budget-top');
    budgetTop.textContent = `BUDGET: €${analysis.totalCost} / €${analysis.budget}`;
    budgetTop.style.color = overBudget ? '#F87171' : '#34D399';

    // RF Stats bar
    const onlineCount = analysis.endpointReports.filter((r) => !r.issue).length;
    document.getElementById('g2-rf-stats').innerHTML = `
      <div class="rf-stat">
        <span class="rf-stat-label">Apparaten Goed</span>
        <span class="rf-stat-val" style="color:${onlineCount === lvl.endpoints.length ? '#34D399' : '#FBBF24'}">${onlineCount} / ${lvl.endpoints.length}</span>
      </div>
      <div class="rf-stat">
        <span class="rf-stat-label">Installatiekosten</span>
        <span class="rf-stat-val" style="color:${overBudget ? '#F87171' : '#F8FAFC'}">€${analysis.totalCost} (max €${analysis.budget})</span>
      </div>
      <div class="rf-stat">
        <span class="rf-stat-label">Min. Vereist Signaal</span>
        <span class="rf-stat-val">≥ ${RSSI_THRESHOLD} dBm</span>
      </div>
      <div class="rf-stat">
        <span class="rf-stat-label">2.4 GHz Pakketverlies</span>
        <span class="rf-stat-val" style="color:${analysis.packetLossPct > 5 ? '#F87171' : '#34D399'}">${analysis.packetLossPct}%</span>
      </div>
    `;

    document.getElementById('g2-spectrum-box').style.display = lvl.hasInterferencePuzzle ? 'block' : 'none';

    // Draw Floorplan SVG
    const svg = document.getElementById('g2-floorplan-svg');
    const roomsSvg = lvl.rooms.map((r) => `
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#151E27" stroke="#2D3B4A" stroke-width="2"/>
      <text x="${r.x + 10}" y="${r.y + 18}" fill="#7A8B9C" font-family="JetBrains Mono" font-size="10" font-weight="600">${r.name}</text>
    `).join('');

    const wallsSvg = lvl.walls.map((w) => `
      <line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="${w.thick ? '#94A3B8' : '#64748B'}" stroke-width="${w.thick ? 7 : 4}" stroke-linecap="round"/>
      <text x="${(w.x1 + w.x2) / 2 + 6}" y="${(w.y1 + w.y2) / 2}" fill="#CBD5E1" font-family="JetBrains Mono" font-size="9">${w.type}</text>
    `).join('');

    const wallHits = [];
    const linksSvg = analysis.linksToDraw.map((lnk) => {
      let color = '#2DD4BF';
      let dash = '5 4';
      let flowCls = '';
      if (lnk.proto === 'poe') {
        color = '#60A5FA';
        dash = 'none';
      } else if (lnk.proto === 'wifi') {
        color = lnk.ok ? '#38BDF8' : '#EF4444';
        flowCls = lnk.ok ? 'svg-flow-forward' : '';
      } else if (!lnk.ok) {
        color = '#EF4444';
      } else {
        flowCls = 'svg-flow-forward';
      }

      // Compute exact wall hit markers for wireless links!
      if (lnk.proto !== 'poe') {
        lvl.walls.forEach((w) => {
          if (segmentsIntersect(lnk.x1, lnk.y1, lnk.x2, lnk.y2, w.x1, w.y1, w.x2, w.y2)) {
            const denom = (lnk.x1 - lnk.x2) * (w.y1 - w.y2) - (lnk.y1 - lnk.y2) * (w.x1 - w.x2);
            if (Math.abs(denom) > 0.001) {
              const t = ((lnk.x1 - w.x1) * (w.y1 - w.y2) - (lnk.y1 - w.y1) * (w.x1 - w.x2)) / denom;
              const ix = lnk.x1 + t * (lnk.x2 - lnk.x1);
              const iy = lnk.y1 + t * (lnk.y2 - lnk.y1);
              wallHits.push({ x: ix, y: iy, loss: w.loss, bad: !lnk.ok });
            }
          }
        });
      }

      return `<line x1="${lnk.x1}" y1="${lnk.y1}" x2="${lnk.x2}" y2="${lnk.y2}" stroke="${color}" stroke-width="${lnk.proto === 'zigbee_backbone' ? 3 : 2.2}" stroke-dasharray="${dash}" class="${flowCls}" opacity="0.92"/>`;
    }).join('');

    const wallHitsSvg = wallHits.map((h) => `
      <g transform="translate(${h.x}, ${h.y})">
        <circle cx="0" cy="0" r="6" fill="${h.bad ? '#991B1B' : '#78350F'}" stroke="${h.bad ? '#F87171' : '#FBBF24'}" stroke-width="1.5"/>
        <text x="0" y="3" text-anchor="middle" fill="#FFF" font-family="JetBrains Mono" font-size="7.5" font-weight="700">✕</text>
      </g>
    `).join('');

    const hubSvg = `
      <g transform="translate(${lvl.hub.x}, ${lvl.hub.y})">
        <circle cx="0" cy="0" r="30" fill="none" stroke="#2DD4BF" stroke-width="1.5" class="svg-rf-ring"/>
        <circle cx="0" cy="0" r="22" fill="rgba(45,212,191,0.12)"/>
        <rect x="-18" y="-14" width="36" height="28" rx="5" fill="#0F766E" stroke="#5EEAD4" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="9" font-weight="700">HUB</text>
      </g>
    `;

    const socketsSvg = lvl.sockets.map((s) => {
      const placed = socketPlacements[s.id] || 'none';
      let fill = '#1E293B';
      let stroke = '#94A3B8';
      let badge = s.id;
      let pulseRing = '';
      if (placed === 'zigbee_plug') {
        fill = '#0F766E';
        stroke = '#2DD4BF';
        badge = `${s.id}:MESH`;
        pulseRing = `<circle cx="0" cy="0" r="26" fill="none" stroke="#2DD4BF" stroke-width="1.3" class="svg-rf-ring"/>`;
      } else if (placed === 'batt_button') {
        fill = '#78350F';
        stroke = '#FBBF24';
        badge = `${s.id}:BATT`;
      } else if (placed === 'wifi_ap') {
        fill = '#1E3A8A';
        stroke = '#60A5FA';
        badge = `${s.id}:WIFI`;
        pulseRing = `<circle cx="0" cy="0" r="28" fill="none" stroke="#60A5FA" stroke-width="1.3" class="svg-rf-ring"/>`;
      }

      return `
        <g class="svg-clickable socket-node" data-sid="${s.id}" transform="translate(${s.x}, ${s.y})">
          ${pulseRing}
          <circle cx="0" cy="0" r="17" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="0" y="4" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono" font-size="8.5" font-weight="700">${badge}</text>
        </g>
      `;
    }).join('');

    const protoShort = { zigbee: 'ZIGBEE', wifi: 'WI-FI', poe: 'KABEL' };
    const endpointsSvg = analysis.endpointReports.map((rep, idx) => {
      const ep = rep.ep;
      const ok = !rep.issue;
      return `
        <g class="svg-clickable ep-node" data-epid="${ep.id}" transform="translate(${ep.x}, ${ep.y})">
          <title>Klik om protocol van ${ep.name} te wisselen</title>
          <rect x="-23" y="-16" width="46" height="32" rx="6" fill="${ok ? '#14532D' : '#451A1A'}" stroke="${ok ? '#4ADE80' : '#F87171'}" stroke-width="2"/>
          <text x="0" y="-1" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8.5" font-weight="700">
            ${ep.video ? '📷' : (ep.power === 'battery' ? '🔋' : '🔌')} E${idx + 1}
          </text>
          <text x="0" y="10" text-anchor="middle" fill="#E2E8F0" font-family="JetBrains Mono" font-size="7">
            ${protoShort[rep.proto]}
          </text>
          <text x="0" y="28" text-anchor="middle" fill="${ok ? '#86EFAC' : '#FCA5A5'}" font-family="JetBrains Mono" font-size="8.5">
            ${rep.proto === 'poe' ? '1 Gbps' : `${rep.rssi} dBm`}
          </text>
        </g>
      `;
    }).join('');

    svg.innerHTML = roomsSvg + wallsSvg + linksSvg + wallHitsSvg + hubSvg + socketsSvg + endpointsSvg;

    svg.querySelectorAll('.socket-node').forEach((node) => {
      node.addEventListener('click', () => {
        const sid = node.getAttribute('data-sid');
        SHCore.SHAudio.connect();
        if (socketPlacements[sid] === activeTool) {
          socketPlacements[sid] = 'none';
        } else {
          socketPlacements[sid] = activeTool;
        }
        renderAll();
      });
    });

    const protoOrder = ['zigbee', 'wifi', 'poe'];
    svg.querySelectorAll('.ep-node').forEach((node) => {
      node.addEventListener('click', () => {
        const epid = node.getAttribute('data-epid');
        SHCore.SHAudio.click();
        const curr = endpointProtocols[epid] || 'zigbee';
        const next = protoOrder[(protoOrder.indexOf(curr) + 1) % protoOrder.length];
        endpointProtocols[epid] = next;
        renderAll();
      });
    });

    // Palette
    const paletteEl = document.getElementById('g2-tool-palette');
    paletteEl.innerHTML = Object.values(SOCKET_TOOLS).map((tool) => `
      <button type="button" class="device-tile ${activeTool === tool.id ? 'selected' : ''}" data-tid="${tool.id}">
        <div class="device-tile-head"><span>${tool.name}</span></div>
        <div class="device-tile-sub">${tool.sub}</div>
      </button>
    `).join('');

    paletteEl.querySelectorAll('.device-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        SHCore.SHAudio.click();
        activeTool = btn.getAttribute('data-tid');
        renderAll();
      });
    });

    // Endpoints list
    const epListEl = document.getElementById('g2-endpoints-list');
    epListEl.innerHTML = analysis.endpointReports.map((rep, idx) => {
      const ep = rep.ep;
      const pillText = rep.proto === 'poe' ? 'UTP/PoE' : `${rep.rssi} dBm`;
      const isOk = !rep.issue;
      const opts = Object.entries(PROTOCOLS).map(([k, v]) =>
        `<option value="${k}" ${rep.proto === k ? 'selected' : ''}>${v.label}</option>`
      ).join('');

      return `
        <div class="endpoint-card">
          <div class="endpoint-head">
            <span>E${idx + 1} · ${ep.name}</span>
            <span class="rssi-pill ${isOk ? 'ok' : 'bad'}">${isOk ? '✓ OK' : '✗ FOUT'} · ${pillText}</span>
          </div>
          <select class="hw-select ep-proto-select" data-epid="${ep.id}">
            ${opts}
          </select>
          ${rep.issue ? `<div style="font-size:0.76rem;color:var(--signal-red);margin-top:0.35rem;">⚠ ${rep.issue}</div>` : ''}
        </div>
      `;
    }).join('');

    epListEl.querySelectorAll('.ep-proto-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        SHCore.SHAudio.click();
        endpointProtocols[sel.getAttribute('data-epid')] = e.target.value;
        renderAll();
      });
    });
  }

  function renderLevelTabs() {
    const st = SHCore.getState().games.protocollen;
    const container = document.getElementById('g2-level-tabs');
    container.innerHTML = LEVELS.map((lvl, idx) => {
      const done = st.completedLevels.includes(idx);
      return `
        <button type="button" class="level-tab ${idx === currentLevelIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-idx="${idx}">
          <span>Huis ${idx + 1}</span>
          ${done ? '<span class="check">✓</span>' : ''}
        </button>
      `;
    }).join('');

    container.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        SHCore.SHAudio.click();
        currentLevelIdx = Number(btn.dataset.idx);
        hintUsedThisLevel = false;
        loadLevel();
      });
    });
  }

  function setFeedback(type, html) {
    const fb = document.getElementById('g2-feedback');
    if (!html) {
      fb.className = 'feedback-banner';
      fb.innerHTML = '';
      return;
    }
    fb.className = `feedback-banner visible ${type}`;
    fb.innerHTML = html;
  }

  function verifyNetwork() {
    const lvl = LEVELS[currentLevelIdx];
    const analysis = analyzeNetwork();

    if (analysis.totalCost > analysis.budget) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>Budget overschreden!</strong> Je ontwerp kost €${analysis.totalCost}, maar de klant heeft maximaal €${analysis.budget} beschikbaar. Zoek een slimmere combinatie van Mesh-stekkers en bekabeling.`);
      return;
    }

    if (analysis.packetLossPct > 5) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>Te veel 2.4 GHz radio-interferentie (${analysis.packetLossPct}% pakketverlies)!</strong> Wi-Fi Kanaal 11 botst met je huidige Zigbee-kanaal. Kies een vrij Zigbee-kanaal.`);
      return;
    }

    const broken = analysis.endpointReports.find((r) => r.issue);
    if (broken) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>Netwerk nog niet stabiel:</strong><br>${broken.issue}`);
      return;
    }

    const budgetSaved = analysis.budget - analysis.totalCost;
    const effBonus = budgetSaved >= 15 && !hintUsedThisLevel;
    setFeedback('success', `<strong>✓ Stabiel netwerk! Alle signaalsterktes, batterijen en bandbreedtes kloppen. ${effBonus ? '(+50 XP Budget-Efficiëntie Bonus!)' : ''}</strong>`);
    SHCore.completeLevel('protocollen', currentLevelIdx, { hintUsed: hintUsedThisLevel, bonus: effBonus });
    renderLevelTabs();

    const isLast = currentLevelIdx >= LEVELS.length - 1;
    SHCore.showDebriefModal({
      kicker: `Huis ${currentLevelIdx + 1} Voltooid`,
      title: 'Netwerk-Architectuur Goedgekeurd!',
      bodyHtml: `<p>Alle apparaten zijn verbonden boven ${RSSI_THRESHOLD} dBm voor €${analysis.totalCost} (budget €${analysis.budget}), met slechts ${analysis.packetLossPct}% pakketverlies.</p>`,
      lessonHtml: lvl.lesson,
      nextLabel: isLast ? 'Door naar Game 03: Logica Lab →' : `Volgend Huis (Huis ${currentLevelIdx + 2}) →`,
      onNext: () => {
        if (isLast) {
          window.location.href = './logica.html';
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
    socketPlacements = {};
    lvl.sockets.forEach((s) => { socketPlacements[s.id] = 'none'; });
    endpointProtocols = {};
    lvl.endpoints.forEach((ep) => { endpointProtocols[ep.id] = ep.defaultProto; });
    zigbeeChannel = '24';
    document.getElementById('g2-zigbee-channel').value = '24';
    document.getElementById('g2-mission-kicker').textContent = `OPDRACHT HUIS ${currentLevelIdx + 1} VAN ${LEVELS.length}`;
    document.getElementById('g2-mission-desc').textContent = lvl.mission;
    setFeedback('', '');
    renderLevelTabs();
    renderAll();
  }

  document.getElementById('g2-zigbee-channel').addEventListener('change', (e) => {
    SHCore.SHAudio.click();
    zigbeeChannel = e.target.value;
    renderAll();
  });

  document.getElementById('btn-verify-g2').addEventListener('click', verifyNetwork);

  document.getElementById('btn-reset-g2').addEventListener('click', () => {
    SHCore.SHAudio.click();
    loadLevel();
  });

  document.getElementById('btn-hint-g2').addEventListener('click', () => {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Netwerk-tip:</strong> ${LEVELS[currentLevelIdx].hint}`);
  });

  document.getElementById('btn-theory-g2').addEventListener('click', () => {
    SHCore.showTheoryModal('Smarthome Protocollen & Mesh-Netwerken', [
      {
        term: 'Zigbee & Thread (Matter over Thread)',
        desc: 'Zuinige mesh-protocollen met lage datasnelheid (~250 kbps). Perfect voor sensoren, schakelaars en lampen. Batterijen gaan 1 tot 5 jaar mee.'
      },
      {
        term: 'Mesh Router vs End-Device',
        desc: 'Alleen apparaten op vaste netstroom (230V slimme stekkers, inbouwdimmers, slimme lampen met spanning) sturen mesh-berichten door! Apparaten op batterij slapen bijna continu en sturen NIETS door.'
      },
      {
        term: 'Wi-Fi vs UTP / PoE (Power over Ethernet)',
        desc: 'Wi-Fi levert hoge snelheid voor camera\'s en videodeurbellen, maar kost veel energie. PoE stuurt zowel stroom als gigabit-netwerk over één UTP-kabel — de gouden standaard voor vaste camera\'s en access points.'
      },
      {
        term: 'RSSI (dBm) & 2.4 GHz Interferentie',
        desc: 'Signaalsterkte wordt gemeten in negatieve dBm: -50 dBm is uitstekend, -85 dBm valt weg. Gewapend beton dempt al snel 20 tot 30 dB! Bovendien delen Wi-Fi en Zigbee de 2.4 GHz band, waardoor kanaalplanning cruciaal is.'
      }
    ]);
  });

  loadLevel();
})();
