/* ==========================================================================
   GAME 06: EIGEN SMARTHOME ONTWERPSTUDIO — Kies Je Woning & Maak Alles Smart
   ========================================================================== */

(function () {
  'use strict';

  SHCore.renderTopbar('ontwerpstudio', true);

  const STUDIO_STORAGE_KEY = 'smarthome_builder_studio_designs_v1';

  const CATEGORIES = [
    { id: 'all', label: 'Alle (26)' },
    { id: 'netwerk', label: '🧠 Netwerk' },
    { id: 'licht', label: '💡 Licht & Zon' },
    { id: 'klimaat', label: '🌡️ Klimaat' },
    { id: 'veiligheid', label: '🛡️ Veiligheid' },
    { id: 'energie', label: '⚡ Energie' },
    { id: 'media', label: '🎬 Media & Extra' }
  ];

  const EQUIPMENT = [
    // 1. Netwerk & Kern
    {
      id: 'local_hub',
      cat: 'netwerk',
      icon: '🧠',
      name: 'Lokale Smarthome Hub (Matter/Zigbee/Thread)',
      proto: 'Lokaal UTP',
      cost: 189,
      peakKw: 0.01,
      desc: 'Het lokale brein: verbindt alle protocollen en werkt 100% door zonder internet of cloud.',
      tags: ['hub', 'local']
    },
    {
      id: 'mesh_plug',
      cat: 'netwerk',
      icon: '🔌',
      name: 'Zigbee / Thread 230V Mesh-Stekker',
      proto: 'Mesh Router',
      cost: 29,
      peakKw: 0.0,
      desc: 'Versterkt het draadloze mesh-signaal naar verre kamers én meet sluipverbruik.',
      tags: ['mesh_router', 'energy_saver']
    },
    {
      id: 'poe_ap',
      cat: 'netwerk',
      icon: '📡',
      name: 'Plafond Wi-Fi 6 PoE Access Point',
      proto: 'PoE / UTP',
      cost: 149,
      peakKw: 0.01,
      desc: 'Bekabeld access point voor stabiele dekking door dik beton naar garage, spa of tuin.',
      tags: ['mesh_router', 'long_range']
    },
    {
      id: 'ups_backup',
      cat: 'netwerk',
      icon: '🔋',
      name: 'UPS Noodstroom-Accu voor Hub & Router',
      proto: '230V Backup',
      cost: 165,
      peakKw: 0.01,
      desc: 'Houdt hub, alarmsysteem, PoE-camera’s en slimme sloten online tijdens stroomuitval.',
      tags: ['ups', 'safety_boost']
    },

    // 2. Licht, Zonwering & Sfeer
    {
      id: 'smart_spots',
      cat: 'licht',
      icon: '💡',
      name: 'Dimbare Zigbee Spots + Slimme Pulsdrukker',
      proto: 'Zigbee 230V',
      cost: 115,
      peakKw: 0.04,
      desc: 'Warm-tot-daglicht spots met wandpulsdrukker (altijd bereikbaar + werkt als mesh-node).',
      tags: ['light', 'mesh_soft']
    },
    {
      id: 'led_strip',
      cat: 'licht',
      icon: '🌈',
      name: 'RGBWW Ambiance Koof- & TV LED-Strip',
      proto: 'Thread / Matter',
      cost: 79,
      peakKw: 0.03,
      desc: 'Sfeerverlichting achter TV, bed of kookeiland; kleurt mee bij filmavond of deurbel.',
      tags: ['light', 'ambiance']
    },
    {
      id: 'sun_screens',
      cat: 'licht',
      icon: '🪟',
      name: 'Gemotoriseerde Zonwering + Windwachter',
      proto: 'Zigbee 230V',
      cost: 390,
      peakKw: 0.12,
      desc: 'Houdt zomerse hitte gratis buiten en trekt automatisch veilig in bij stormwind!',
      tags: ['shading', 'storm_safe', 'energy_saver', 'mesh_soft']
    },
    {
      id: 'smart_curtains',
      cat: 'licht',
      icon: '🎗️',
      name: 'Fluisterstille Elektrische Gordijnrails',
      proto: 'Thread',
      cost: 275,
      peakKw: 0.05,
      desc: 'Opent zachtjes bij de ochtendwekker en sluit automatisch bij zonsondergang of film.',
      tags: ['shading', 'ambiance']
    },

    // 3. Klimaat, Lucht & Water
    {
      id: 'zone_thermostat',
      cat: 'klimaat',
      icon: '🌡️',
      name: 'Slimme Zonethermostaat & Vloerklep',
      proto: 'Thread',
      cost: 145,
      peakKw: 0.01,
      desc: 'Regelt de temperatuur per ruimte op aanwezigheid zodat lege kamers geen energie verspillen.',
      tags: ['climate', 'energy_saver']
    },
    {
      id: 'co2_wtw',
      cat: 'klimaat',
      icon: '💨',
      name: 'CO₂- & Vochtgestuurde WTW-Ventilatiebox',
      proto: 'Zigbee / 230V',
      cost: 440,
      peakKw: 0.18,
      desc: 'Meet echt CO₂ (ppm) en douchevocht (%RV) voor frisse lucht en warmte-terugwinning.',
      tags: ['climate', 'ventilation', 'energy_saver']
    },
    {
      id: 'heat_pump',
      cat: 'klimaat',
      icon: '♨️',
      name: 'All-Electric Warmtepomp + Slim Buffervat',
      proto: 'Modbus / P1',
      cost: 2350,
      peakKw: 3.4,
      desc: 'Verwarmt duurzaam van het gas af en buffert overdag warmte op goedkope zonnestroom.',
      tags: ['climate', 'heavy_load', 'energy_saver']
    },
    {
      id: 'smart_airco',
      cat: 'klimaat',
      icon: '❄️',
      name: 'Split-Airco met 3 °C Deadband-Beveiliging',
      proto: 'Lokaal Wi-Fi',
      cost: 860,
      peakKw: 1.3,
      desc: 'Koelt zomers op zonne-overschot en vecht dankzij deadband nooit met de verwarming.',
      tags: ['climate']
    },
    {
      id: 'garden_irrig',
      cat: 'klimaat',
      icon: '🌱',
      name: 'Slimme Tuinsproeier + Bodemvochtsensor',
      proto: 'Zigbee',
      cost: 165,
      peakKw: 0.08,
      desc: 'Sproeit alleen als de grond écht droog is en slaat automatisch over bij regenvoorspelling.',
      tags: ['outdoor_smart', 'energy_saver']
    },
    {
      id: 'spa_controller',
      cat: 'klimaat',
      icon: '🧖',
      name: 'Sauna-, Zwembad- & Wijnklimaat Regelaar',
      proto: 'KNX / Modbus',
      cost: 1290,
      peakKw: 2.8,
      desc: 'Bewaakt wellness-temperatuur, luchtontvochtiging en eco-roldek voor villa of mansion.',
      tags: ['climate', 'ambiance', 'heavy_load']
    },

    // 4. Sensoren & Beveiliging
    {
      id: 'mmwave_pir',
      cat: 'veiligheid',
      icon: '🏃',
      name: 'PIR + mmWave Aanwezigheidsradar',
      proto: 'Zigbee',
      cost: 59,
      peakKw: 0.0,
      desc: 'Ziet zowel snelle inloop als iemand die muisstil op de bank leest of een film kijkt!',
      tags: ['presence', 'sensor']
    },
    {
      id: 'door_window',
      cat: 'veiligheid',
      icon: '🚪',
      name: 'Deur- & Raam-Magneetcontactenset',
      proto: 'Zigbee',
      cost: 49,
      peakKw: 0.0,
      desc: 'Zet direct de verwarming op pauze bij een open raam en bewaakt de buitenschil.',
      tags: ['security', 'sensor', 'energy_saver']
    },
    {
      id: 'smart_lock',
      cat: 'veiligheid',
      icon: '🔐',
      name: 'Biometrisch Slim Deurslot / Poortopener',
      proto: 'Thread',
      cost: 259,
      peakKw: 0.01,
      desc: 'Vingerafdruk, code & automatische nachtvergrendeling met fysieke noodcilinder.',
      tags: ['security', 'access']
    },
    {
      id: 'poe_cam',
      cat: 'veiligheid',
      icon: '📹',
      name: '4K PoE Deurbel- / Beveiligingscamera (Lokaal)',
      proto: 'PoE / UTP',
      cost: 225,
      peakKw: 0.01,
      desc: 'Lokale AI-persoonsdetectie zonder maandelijks cloud-abonnement; werkt door zonder internet.',
      tags: ['security', 'camera']
    },
    {
      id: 'smoke_co',
      cat: 'veiligheid',
      icon: '🚨',
      name: 'Gekoppelde Rook- & CO-Melder',
      proto: 'Zigbee',
      cost: 69,
      peakKw: 0.0,
      desc: 'Schakelt bij rook direct alle verlichting op 100% aan en ontgrendelt het deurslot!',
      tags: ['fire_safety', 'security']
    },
    {
      id: 'leak_valve',
      cat: 'veiligheid',
      icon: '💧',
      name: 'Waterlekkagesensor + Magneetklep Hoofdkraan',
      proto: 'Zigbee',
      cost: 195,
      peakKw: 0.01,
      desc: 'Sluit binnen 1 seconde de waterleiding af als een wasmachine- of keukenslang knapt!',
      tags: ['leak_safety', 'security']
    },

    // 5. Energie, Zon & EV
    {
      id: 'p1_ems',
      cat: 'energie',
      icon: '⚡',
      name: 'P1 Energie-Manager (Dynamic Load Balancing)',
      proto: 'P1-Bus',
      cost: 129,
      peakKw: 0.0,
      desc: 'Bewaakt elke seconde de hoofdzekering en knijpt EV-laadpaal/warmtepomp terug bij kookpiek!',
      tags: ['p1_balancer', 'energy_saver']
    },
    {
      id: 'solar_pv',
      cat: 'energie',
      icon: '☀️',
      name: 'Zonnepanelen-Set + Slimme Omvormer',
      proto: 'Modbus',
      cost: 1590,
      peakKw: -3.6,
      desc: 'Wekt eigen groene stroom op en topt slim af bij negatieve stroomprijzen op het net.',
      tags: ['solar', 'energy_saver']
    },
    {
      id: 'home_battery',
      cat: 'energie',
      icon: '🗄️',
      name: '10 kWh LFP Thuisbatterij',
      proto: 'Modbus / EMS',
      cost: 2850,
      peakKw: -2.5,
      desc: 'Slaat gratis middagzon op en levert die tijdens de dure avondspits (18:30) aan het huis!',
      tags: ['battery', 'energy_saver']
    },
    {
      id: 'ev_charger',
      cat: 'energie',
      icon: '🚗',
      name: 'Slimme 11 kW EV-Laadpaal (met 6A Fail-Safe)',
      proto: 'UTP / P1',
      cost: 1050,
      peakKw: 11.0,
      desc: 'Laadt op zon & daluren. Let op: combineer met P1 Load Balancing om je hoofdzekering te sparen!',
      tags: ['ev', 'heavy_load']
    },

    // 6. Comfort, Media & Huishouden
    {
      id: 'multiroom_audio',
      cat: 'media',
      icon: '🔊',
      name: 'Multiroom Plafond- / Slimme Speaker',
      proto: 'Wi-Fi / Matter',
      cost: 220,
      peakKw: 0.03,
      desc: 'Muziek per ruimte én gesproken statusmeldingen ("Wasmachine klaar", "Pakketbezorger").',
      tags: ['media', 'ambiance']
    },
    {
      id: 'cinema_avr',
      cat: 'media',
      icon: '🎬',
      name: 'OLED Thuisbioscoop + Scène-Controller',
      proto: 'UTP / Thread',
      cost: 1390,
      peakKw: 0.32,
      desc: 'Start met één klik de Filmavond-scène: gordijnen dicht, spots naar 10% en surround aan!',
      tags: ['media', 'ambiance']
    },
    {
      id: 'robot_helper',
      cat: 'media',
      icon: '🤖',
      name: 'Lidar Robotstofzuiger / Robotmaaier met Dock',
      proto: 'Lokaal Wi-Fi',
      cost: 490,
      peakKw: 0.06,
      desc: 'Begint automatisch met stofzuigen of grasmaaien zodra het huis op "Niemand Thuis" springt.',
      tags: ['lifestyle', 'ambiance']
    },
    {
      id: 'smart_coffee',
      cat: 'media',
      icon: '☕',
      name: 'Slimme Espressobar & Keuken-Automatisering',
      proto: 'Matter',
      cost: 340,
      peakKw: 1.4,
      desc: 'Verwarmt voor bij de ochtendwekker en schakelt gegarandeerd stroomloos uit bij vertrek.',
      tags: ['lifestyle', 'ambiance']
    }
  ];

  // Update "Alle (N)" label dynamically
  CATEGORIES[0].label = `Alle (${EQUIPMENT.length})`;

  const EQUIP_MAP = {};
  EQUIPMENT.forEach((eq) => { EQUIP_MAP[eq.id] = eq; });

  const PROPERTIES = [
    {
      id: 0,
      key: 'appartement',
      icon: '🏢',
      shortName: '1. Appartement',
      title: 'STADS-APPARTEMENT / LOFT (72 m²)',
      areaM2: 72,
      breakerLabel: '1×35A',
      breakerMaxKw: 8.0,
      baseEveningKw: 3.4,
      clientBudget: 2600,
      mission: 'Maak dit moderne stads-appartement (72 m², 1×35A aansluiting van max 8,0 kW) helemaal smart! Zorg voor een Lokale Hub, slimme verlichting & aanwezigheid, klimaat/ventilatie, rook- en waterlekkagepreventie én blijf binnen het klantbudget van €2.600 (of zet Vrije Sandbox aan).',
      hint: 'Plaats een Lokale Hub + Slim Deurslot + Rookmelder in de Hal, Spots + Aanwezigheidsradar + Zonethermostaat in de Woonkamer, Sfeerlicht/Gordijnen in de Slaapkamer en een Waterlekkage-afsluiter + WTW-ventilatie in de Badkamer. Pas op met zware 11 kW laders op een 1×35A (8 kW) aansluiting!',
      lesson: 'In een <strong>appartement op 1×35A (8,0 kW)</strong> draait slim ontwerpen om compacte multifunctionaliteit: Zigbee-inbouwspots die meteen het mesh-bereik naar de badkamer dragen, vochtgestuurde ventilatie en lekkagepreventie zodat onderburen nooit waterschade oplopen.',
      starterPack: {
        R1: ['local_hub', 'smoke_co'],
        R2: ['smart_spots', 'mmwave_pir'],
        R3: ['zone_thermostat'],
        R4: ['leak_valve']
      },
      rooms: [
        { id: 'R1', name: 'Hal & Meterkast', shortName: 'Hal', art: 'foyer', x: 22, y: 36, w: 156, h: 146, rfDistance: 0, entryPoint: true },
        { id: 'R2', name: 'Woonkamer & Open Keuken', shortName: 'Woon/Keuken', art: 'living', x: 178, y: 36, w: 266, h: 298, rfDistance: 1, wetRisk: true },
        { id: 'R3', name: 'Slaapkamer', shortName: 'Slaapkamer', art: 'bed', x: 22, y: 182, w: 156, h: 152, rfDistance: 1 },
        { id: 'R4', name: 'Badkamer & Zonnebalkon', shortName: 'Bad/Balkon', art: 'bath', x: 444, y: 36, w: 154, h: 298, rfDistance: 2, wetRisk: true, outdoor: true }
      ]
    },
    {
      id: 1,
      key: 'woonhuis',
      icon: '🏡',
      shortName: '2. Eengezinswoning',
      title: 'EENGEZINSWONING / RIJTJESHUIS (128 m²)',
      areaM2: 128,
      breakerLabel: '3×25A',
      breakerMaxKw: 17.2,
      baseEveningKw: 4.8,
      clientBudget: 6500,
      mission: 'Richt deze complete gezinswoning (128 m², 3×25A / 17,2 kW) slim in! Combineer lokaal bestuurde verlichting, aanwezigheidssensoren, kamer-klimaat, beveiliging, lekkageklep bij de wasmachine én slimme energie (bijv. zonnepanelen of 11 kW laadpaal met P1 Load Balancing!).',
      hint: 'Zet in Entree & Meterkast de Lokale Hub + P1 Energie-Manager + Rookmelder + Deurbelcamera. Richt Woonkamer, Keuken en Slaapkamer in met Spots, Aanwezigheidsradar en Thermostaat/WTW, plaats een Lekkageklep in de Badkamer/Wasruimte en leg Zonnepanelen of een EV-laadpaal op Oprit & Dak!',
      lesson: 'In een <strong>eengezinswoning met 3×25A</strong> komen alle domotica-lagen samen: zodra je elektrisch koken combineert met een 11 kW laadpaal of warmtepomp, voorkomt de <strong>P1 Energie-Manager</strong> dat om 18:30 de hoofdzekering eruit klapt.',
      starterPack: {
        R1: ['local_hub', 'p1_ems', 'smoke_co'],
        R2: ['smart_spots', 'mmwave_pir'],
        R3: ['led_strip'],
        R5: ['leak_valve'],
        R6: ['solar_pv']
      },
      rooms: [
        { id: 'R1', name: 'Entree & Meterkast', shortName: 'Meterkast', art: 'foyer', x: 22, y: 36, w: 142, h: 146, rfDistance: 0, entryPoint: true },
        { id: 'R2', name: 'Woonkamer', shortName: 'Woonkamer', art: 'living', x: 164, y: 36, w: 266, h: 152, rfDistance: 1 },
        { id: 'R3', name: 'Woonkeuken', shortName: 'Keuken', art: 'kitchen', x: 164, y: 188, w: 266, h: 146, rfDistance: 1, wetRisk: true },
        { id: 'R4', name: 'Slaap- & Werkkamer', shortName: 'Slaap/Werk', art: 'bed', x: 22, y: 182, w: 142, h: 152, rfDistance: 1 },
        { id: 'R5', name: 'Badkamer & Wasruimte', shortName: 'Bad/Was', art: 'bath', x: 430, y: 36, w: 168, h: 146, rfDistance: 2, wetRisk: true },
        { id: 'R6', name: 'Oprit, Dak & Achtertuin', shortName: 'Oprit/Tuin', art: 'garage', x: 430, y: 182, w: 168, h: 152, rfDistance: 2, outdoor: true, entryPoint: true }
      ]
    },
    {
      id: 2,
      key: 'villa',
      icon: '🌳',
      shortName: '3. Vrijstaande Villa',
      title: 'VRIJSTAANDE DESIGN-VILLA (235 m²)',
      areaM2: 235,
      breakerLabel: '3×35A',
      breakerMaxKw: 24.0,
      baseEveningKw: 6.2,
      clientBudget: 13500,
      mission: 'Ontwerp het smarthome voor deze riante vrijstaande villa (235 m², 3×35A / 24 kW)! Let op: de Vrijstaande EV-Garage en Veranda liggen achter dik beton (RF-afstand 3) — zorg dus voor sterke Mesh/PoE-dekking, zonwering met windwachter, warmtepomp/klimaat, beveiliging en slim energiebeheer!',
      hint: 'Plaats een PoE Access Point of Zigbee Mesh-Stekker in de centrale kamers zodat de Garage en Tuin groen signaal krijgen! Voeg in de Techniekruimte een Lokale Hub + P1 Energie-Manager + UPS toe, zet Screens op de glasgevel van de Living en rust Garage & Zonnedak uit met Zonnepanelen, Thuisbatterij of EV-lader.',
      lesson: 'Bij een <strong>vrijstaande villa</strong> vormen afstand en gewapend beton de grootste valkuil: één router in de meterkast haalt nooit de vrijstaande garage of tuin. Met bekabelde <strong>PoE Access Points en 230V Mesh-routers</strong> bouw je een onverwoestbare ruggengraat.',
      starterPack: {
        R1: ['local_hub', 'p1_ems', 'smoke_co'],
        R2: ['smart_spots', 'sun_screens', 'mmwave_pir'],
        R3: ['poe_ap'],
        R5: ['leak_valve', 'co2_wtw'],
        R7: ['solar_pv']
      },
      rooms: [
        { id: 'R1', name: 'Hal & Techniekruimte', shortName: 'Techniek', art: 'foyer', x: 20, y: 36, w: 138, h: 148, rfDistance: 0, entryPoint: true },
        { id: 'R2', name: 'Living & Glasgevel', shortName: 'Living', art: 'living', x: 158, y: 36, w: 258, h: 150, rfDistance: 1 },
        { id: 'R3', name: 'Kookeiland & Bijkeuken', shortName: 'Keuken', art: 'kitchen', x: 158, y: 186, w: 154, h: 148, rfDistance: 1, wetRisk: true },
        { id: 'R4', name: 'Master Suite', shortName: 'Master Bed', art: 'bed', x: 20, y: 184, w: 138, h: 150, rfDistance: 2 },
        { id: 'R5', name: 'Wellness Badkamer', shortName: 'Wellness', art: 'bath', x: 312, y: 186, w: 104, h: 148, rfDistance: 2, wetRisk: true },
        { id: 'R6', name: 'Vrijstaande EV-Garage', shortName: 'EV-Garage', art: 'garage', x: 416, y: 36, w: 184, h: 148, rfDistance: 3, outdoor: true, entryPoint: true },
        { id: 'R7', name: 'Tuin, Veranda & Zonnedak', shortName: 'Tuin & Dak', art: 'garden', x: 416, y: 184, w: 184, h: 150, rfDistance: 3, outdoor: true }
      ]
    },
    {
      id: 3,
      key: 'mansion',
      icon: '🏰',
      shortName: '4. Luxe Mansion',
      title: 'LUXE SMART MANSION & PENTHOUSE (480 m²)',
      areaM2: 480,
      breakerLabel: '3×50A',
      breakerMaxKw: 34.5,
      baseEveningKw: 8.5,
      clientBudget: 29500,
      mission: 'HET ULTIEME DROOMPROJECT! Maak deze gigantische Mansion (480 m², 8 zones, 3×50A) van kop tot teen smart: van 19" Serverrack met UPS, Thuisbioscoop, Chef’s Keuken en Privé Spa/Zwembad tot Dubbele EV-Garage, Poortbewaking, Zonneveld en Thuisbatterij!',
      hint: 'Verdeel PoE Access Points / Mesh-stekkers over het pand zodat alle 8 vleugels bereik hebben. Vergeet niet: Lokale Hub + P1 Energie-Manager + UPS in het Serverrack, Lekkageklep + Spa-controller bij Zwembad/Wijnkelder, Thuisbioscoop in de Cinema en Zonnepanelen + Batterij + EV-lader buiten!',
      lesson: 'Een <strong>Smart Mansion</strong> is in feite een klein utiliteitsgebouw: meerdere klimaat- en audiozones, wellness-ontvochtiging, lokale PoE-beveiliging met noodstroom (UPS) én slim energiemanagement dat tientallen kilowatts aan laadpalen, warmtepomp en sauna veilig orkestreert.',
      starterPack: {
        R1: ['local_hub', 'p1_ems', 'ups_backup', 'smoke_co'],
        R2: ['smart_spots', 'sun_screens', 'mmwave_pir'],
        R5: ['cinema_avr', 'poe_ap'],
        R6: ['spa_controller', 'leak_valve'],
        R7: ['ev_charger', 'home_battery'],
        R8: ['solar_pv', 'poe_cam']
      },
      rooms: [
        { id: 'R1', name: 'Grand Foyer & Serverrack', shortName: 'Serverrack', art: 'foyer', x: 18, y: 36, w: 140, h: 148, rfDistance: 0, entryPoint: true },
        { id: 'R2', name: 'Panoramische Living', shortName: 'Living', art: 'living', x: 158, y: 36, w: 166, h: 148, rfDistance: 1 },
        { id: 'R3', name: "Chef's Keuken & Wijnkelder", shortName: 'Keuken/Wijn', art: 'kitchen', x: 158, y: 184, w: 166, h: 150, rfDistance: 2, wetRisk: true },
        { id: 'R4', name: 'Penthouse Master Suite', shortName: 'Master Suite', art: 'bed', x: 18, y: 184, w: 140, h: 150, rfDistance: 2 },
        { id: 'R5', name: 'Thuisbioscoop & Game Room', shortName: 'Cinema', art: 'cinema', x: 324, y: 36, w: 140, h: 148, rfDistance: 2 },
        { id: 'R6', name: 'Privé Spa, Sauna & Zwembad', shortName: 'Spa/Zwembad', art: 'spa', x: 324, y: 184, w: 140, h: 150, rfDistance: 3, wetRisk: true },
        { id: 'R7', name: 'Dubbele EV-Garage', shortName: 'EV-Garage', art: 'garage', x: 464, y: 36, w: 138, h: 148, rfDistance: 3, outdoor: true, entryPoint: true },
        { id: 'R8', name: 'Landgoed, Poort & Zonnedak', shortName: 'Landgoed', art: 'garden', x: 464, y: 184, w: 138, h: 150, rfDistance: 3, outdoor: true, entryPoint: true }
      ]
    }
  ];

  let currentPropIdx = SHCore.getInitialLevelIndex('ontwerpstudio', PROPERTIES.length);
  let activeRoomId = 'R1';
  let activeCat = 'all';
  let activeScene = 'morning'; // 'morning' | 'away' | 'evening' | 'emergency'
  let sandboxMode = false;
  let hintUsedThisLevel = false;
  let isTesting = false;
  let testTimer = null;

  // Persistent map: { appartement: { R1: ['local_hub'], ... }, ... }
  let savedDesigns = loadDesigns();

  function emptyDesignForProperty(prop) {
    const map = {};
    prop.rooms.forEach((r) => { map[r.id] = []; });
    return map;
  }

  function loadDesigns() {
    const base = {};
    PROPERTIES.forEach((p) => { base[p.key] = emptyDesignForProperty(p); });
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed._sandboxMode === 'boolean') {
          sandboxMode = parsed._sandboxMode;
        }
        PROPERTIES.forEach((p) => {
          const pSaved = parsed[p.key];
          if (pSaved && typeof pSaved === 'object') {
            p.rooms.forEach((r) => {
              if (Array.isArray(pSaved[r.id])) {
                base[p.key][r.id] = pSaved[r.id].filter((eqId) => Boolean(EQUIP_MAP[eqId]));
              }
            });
          }
        });
      }
    } catch (_) { /* ignore */ }
    return base;
  }

  function saveDesigns() {
    try {
      const payload = { ...savedDesigns, _sandboxMode: sandboxMode };
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) { /* ignore */ }
  }

  function getCurrentDesign() {
    const prop = PROPERTIES[currentPropIdx];
    if (!savedDesigns[prop.key]) {
      savedDesigns[prop.key] = emptyDesignForProperty(prop);
    }
    return savedDesigns[prop.key];
  }

  /* --------------------------------------------------------------------------
     Engineering & Smart Home Evaluation Engine
     -------------------------------------------------------------------------- */
  function evaluateHouse(prop, design, scene) {
    const allInstalled = []; // { roomId, room, eq }
    const tagCounts = {};
    const idCounts = {};
    let totalCost = 0;

    prop.rooms.forEach((room) => {
      const list = design[room.id] || [];
      list.forEach((eqId) => {
        const eq = EQUIP_MAP[eqId];
        if (!eq) return;
        allInstalled.push({ roomId: room.id, room, eq });
        totalCost += eq.cost;
        idCounts[eq.id] = (idCounts[eq.id] || 0) + 1;
        eq.tags.forEach((t) => { tagCounts[t] = (tagCounts[t] || 0) + 1; });
      });
    });

    const hasHub = (idCounts.local_hub || 0) > 0;
    const hubItem = allInstalled.find((x) => x.eq.id === 'local_hub');
    const hasMeshBridge = (tagCounts.mesh_router || 0) > 0 || (tagCounts.mesh_soft || 0) >= 2;
    const hasLongRange = (idCounts.poe_ap || 0) > 0 || (idCounts.mesh_plug || 0) >= 1;

    // Check RF / PoE reach per room
    const roomReach = {};
    let equippedRooms = 0;
    let reachableEquippedRooms = 0;
    const unreachableRoomNames = [];

    prop.rooms.forEach((r) => {
      const items = design[r.id] || [];
      const hasLocalAp = items.includes('poe_ap') || items.includes('local_hub');
      let ok = false;
      if (!hasHub) {
        ok = false;
      } else if (r.rfDistance <= 1 || hasLocalAp) {
        ok = true;
      } else if (r.rfDistance === 2) {
        ok = hasMeshBridge || items.includes('mesh_plug');
      } else {
        // rfDistance >= 3 (detached garage / spa / large estate)
        ok = hasLongRange;
      }
      roomReach[r.id] = ok;
      if (items.length > 0) {
        equippedRooms++;
        if (ok) reachableEquippedRooms++;
        else unreachableRoomNames.push(r.shortName);
      }
    });

    // 1. Network & Local Reliability Score (0-100)
    let netScore = 0;
    if (hasHub) netScore += 55;
    if (equippedRooms > 0) {
      netScore += Math.round((reachableEquippedRooms / equippedRooms) * 35);
    }
    const roomCoverageRatio = equippedRooms / prop.rooms.length;
    if (roomCoverageRatio >= 0.75) netScore += 10;
    else if ((idCounts.ups_backup || 0) > 0 || (idCounts.poe_ap || 0) > 0) netScore += 10;
    netScore = Math.min(100, netScore);

    // 2. Comfort, Sfeer & Automatisering Score (0-100)
    const lightCount = (idCounts.smart_spots || 0) + (idCounts.led_strip || 0);
    const shadeCount = (idCounts.sun_screens || 0) + (idCounts.smart_curtains || 0);
    const presenceCount = (idCounts.mmwave_pir || 0);
    const climateCount = (tagCounts.climate || 0);
    const mediaLifeCount = (tagCounts.media || 0) + (tagCounts.lifestyle || 0) + (tagCounts.outdoor_smart || 0);

    const targetLights = Math.max(2, Math.ceil(prop.rooms.length * 0.45));
    let comfortScore = 0;
    comfortScore += Math.min(32, Math.round((lightCount / targetLights) * 32));
    comfortScore += Math.min(14, shadeCount * 10);
    comfortScore += Math.min(22, presenceCount * 12);
    comfortScore += Math.min(20, climateCount * 11);
    comfortScore += Math.min(16, mediaLifeCount * 8);
    comfortScore = Math.min(100, comfortScore);

    // 3. Veiligheid & Schadepreventie Score (0-100)
    const hasFire = (idCounts.smoke_co || 0) > 0;
    const hasAccess = (idCounts.smart_lock || 0) > 0 || (idCounts.poe_cam || 0) > 0 || (idCounts.door_window || 0) > 0;
    const hasBothAccess = ((idCounts.smart_lock || 0) + (idCounts.poe_cam || 0) + (idCounts.door_window || 0)) >= 2;
    const hasWetProtection = prop.rooms.some((r) => r.wetRisk && (design[r.id] || []).includes('leak_valve'));
    const hasAnyLeak = (idCounts.leak_valve || 0) > 0;

    let safetyScore = 0;
    if (hasFire) safetyScore += 35;
    if (hasAccess) safetyScore += 25;
    if (hasBothAccess) safetyScore += 12;
    if (hasWetProtection) safetyScore += 30;
    else if (hasAnyLeak) safetyScore += 20;
    if ((idCounts.ups_backup || 0) > 0) safetyScore += 8;
    safetyScore = Math.min(100, safetyScore);

    // 4. Power & Energy Simulation for Current Scene + Worst-Case Evening Peak
    const hasP1 = (idCounts.p1_ems || 0) > 0;
    const pvUnits = idCounts.solar_pv || 0;
    const battUnits = idCounts.home_battery || 0;
    const evUnits = idCounts.ev_charger || 0;
    const hpUnits = idCounts.heat_pump || 0;
    const spaUnits = idCounts.spa_controller || 0;
    const aircoUnits = idCounts.smart_airco || 0;

    function calcSceneGridKw(sc) {
      let baseKw = 0.45;
      if (sc === 'morning') baseKw = 1.6 + (idCounts.smart_coffee ? 1.2 : 0);
      else if (sc === 'away') baseKw = 0.28 + (idCounts.robot_helper ? 0.06 : 0);
      else if (sc === 'evening') baseKw = prop.baseEveningKw;
      else if (sc === 'emergency') baseKw = 1.1;

      const lightKw = (sc === 'away') ? 0 : (lightCount * 0.04 + shadeCount * 0.02);
      const hpKw = (sc === 'away') ? hpUnits * 0.6 : hpUnits * (sc === 'evening' ? 3.2 : 1.8);
      const spaKw = (sc === 'away') ? spaUnits * 0.5 : spaUnits * (sc === 'evening' ? 2.6 : 1.4);
      const aircoKw = (sc === 'morning') ? aircoUnits * 0.8 : 0;
      const mediaKw = (sc === 'evening') ? (idCounts.cinema_avr ? 0.35 : 0) + (idCounts.multiroom_audio || 0) * 0.03 : 0;

      const pvGenKw = (sc === 'morning' || sc === 'away') ? pvUnits * 3.5 : 0;
      const battDischargeKw = (sc === 'evening' && battUnits > 0) ? Math.min(battUnits * 2.5, baseKw + hpKw) : 0;
      const battChargeKw = (sc === 'away' && battUnits > 0 && pvGenKw > 1.5) ? Math.min(battUnits * 2.2, pvGenKw * 0.7) : 0;

      let nonEvKw = baseKw + lightKw + hpKw + spaKw + aircoKw + mediaKw + battChargeKw - pvGenKw - battDischargeKw;
      let evKw = 0;
      if (evUnits > 0 && (sc === 'evening' || sc === 'morning')) {
        const rawEv = evUnits * (sc === 'evening' ? 11.0 : 5.5);
        if (hasP1) {
          const headroom = Math.max(0, (prop.breakerMaxKw - 0.4) - Math.max(0, nonEvKw));
          evKw = Math.min(rawEv, headroom);
        } else {
          evKw = rawEv;
        }
      }

      // Also if P1 is active and heat_pump + spa + cooking alone approach breaker on small mains, P1 sheds spa/hp peak slightly
      if (hasP1 && nonEvKw > prop.breakerMaxKw - 0.3 && (hpUnits > 0 || spaUnits > 0)) {
        const sheddable = Math.min(2.4, hpKw * 0.5 + spaKw * 0.7);
        nonEvKw -= sheddable;
      }

      // Smart inverter curtailment prevents reverse export overload
      let netKw = nonEvKw + evKw;
      if (hasP1 && netKw < -(prop.breakerMaxKw - 0.5)) {
        netKw = -(prop.breakerMaxKw - 0.5);
      }
      return {
        netKw,
        evKw,
        pvGenKw,
        battDischargeKw,
        tripped: Math.abs(netKw) > prop.breakerMaxKw
      };
    }

    const scenePowers = {
      morning: calcSceneGridKw('morning'),
      away: calcSceneGridKw('away'),
      evening: calcSceneGridKw('evening'),
      emergency: calcSceneGridKw('emergency')
    };
    const activePower = scenePowers[scene] || scenePowers.evening;
    const eveningPower = scenePowers.evening;
    const trippedScenes = ['evening', 'morning', 'away', 'emergency'].filter((sc) => scenePowers[sc].tripped);
    const worstTrippedScene = trippedScenes[0] || null;
    const breakerTripped = trippedScenes.length > 0;

    let energyScore = 0;
    if (breakerTripped) {
      energyScore = 25;
    } else {
      energyScore += 50;
      if (hasP1) energyScore += 18;
      if ((tagCounts.energy_saver || 0) >= 2) energyScore += 16;
      if (pvUnits > 0 || battUnits > 0) energyScore += 16;
      else if ((idCounts.zone_thermostat || 0) > 0 && (idCounts.co2_wtw || 0) > 0) energyScore += 16;
    }
    energyScore = Math.min(100, energyScore);

    // Build real-time diagnostics & scene feedback
    const diagnostics = [];
    if (allInstalled.length === 0) {
      diagnostics.push({
        type: 'warn',
        icon: '👉',
        text: 'Deze woning is nog leeg! Klik op een ruimte in de plattegrond of kies rechts apparatuur om te starten (of klik op ✨ Basispakket).'
      });
    } else {
      if (!hasHub) {
        diagnostics.push({
          type: 'err',
          icon: '🧠',
          text: 'Geen Lokale Smarthome Hub geplaatst! Zonder centrale hub kunnen Zigbee/Thread-sensoren niet lokaal samenwerken.'
        });
      } else if (unreachableRoomNames.length > 0) {
        diagnostics.push({
          type: 'err',
          icon: '📡',
          text: `Zwak signaal (-86 dBm) in ${unreachableRoomNames.join(', ')}! Plaats een Zigbee 230V Mesh-Stekker of PoE Access Point om het bereik te overbruggen.`
        });
      } else {
        diagnostics.push({
          type: 'ok',
          icon: '📡',
          text: `Lokaal netwerk stabiel: Hub actief en alle ${equippedRooms} ingerichte ruimte(s) hebben groen RF/PoE-bereik.`
        });
      }

      if (eveningPower.tripped) {
        diagnostics.push({
          type: 'err',
          icon: '💥',
          text: `Hoofdzekering (${prop.breakerLabel} · max ${prop.breakerMaxKw} kW) klapt tijdens de 18:30 avondspits (${eveningPower.netKw.toFixed(1)} kW)! Plaats een P1 Energie-Manager voor Dynamic Load Balancing of verlaag zware verbruikers.`
        });
      } else if (worstTrippedScene) {
        const tp = scenePowers[worstTrippedScene];
        const scLbl = worstTrippedScene === 'morning' ? 'Ochtend' : (worstTrippedScene === 'away' ? 'Niemand Thuis' : 'Noodtest');
        const isExport = tp.netKw < 0;
        diagnostics.push({
          type: 'err',
          icon: '💥',
          text: isExport
            ? `Hoofdzekering (${prop.breakerLabel} · max ${prop.breakerMaxKw} kW) overbelast op zonne-teruglevering tijdens ${scLbl} (${tp.netKw.toFixed(1)} kW)! Plaats een P1 Energie-Manager om de omvormer slim af te toppen of verminder het aantal zonnepanelen-sets.`
            : `Hoofdzekering (${prop.breakerLabel} · max ${prop.breakerMaxKw} kW) klapt tijdens ${scLbl} (+${tp.netKw.toFixed(1)} kW)! Plaats een P1 Energie-Manager of verminder gelijktijdige grootverbruikers.`
        });
      } else if (evUnits > 0 && hasP1) {
        diagnostics.push({
          type: 'ok',
          icon: '⚡',
          text: `P1 Dynamic Load Balancing actief: tijdens het koken regelt de EV-lader veilig naar ${eveningPower.evKw.toFixed(1)} kW binnen ${prop.breakerMaxKw} kW.`
        });
      }

      if (!hasWetProtection) {
        diagnostics.push({
          type: 'warn',
          icon: '💧',
          text: 'Tip: plaats een Waterlekkagesensor + Magneetklep in een natte ruimte (badkamer, wasruimte, keuken of spa) tegen waterschade.'
        });
      }
      if (!hasFire) {
        diagnostics.push({
          type: 'warn',
          icon: '🚨',
          text: 'Tip: voeg een gekoppelde Rook- & CO-melder toe zodat vluchtverlichting en sloten automatisch meeschakelen bij brand.'
        });
      }

      // Scene-specific live commentary
      if (scene === 'morning') {
        diagnostics.push({
          type: activePower.tripped ? 'err' : 'ok',
          icon: '🌅',
          text: `Ochtend-scène: ${shadeCount > 0 ? 'gordijnen/screens openen automatisch, ' : ''}${climateCount > 0 ? 'woonruimtes warmen voor, ' : ''}${pvUnits > 0 ? `zonnepanelen leveren ${activePower.pvGenKw.toFixed(1)} kW` : 'ochtendritueel actief'}.`
        });
      } else if (scene === 'away') {
        diagnostics.push({
          type: activePower.tripped ? 'err' : 'ok',
          icon: '🚶',
          text: `Niemand-Thuis-scène: alle verlichting stroomloos uit${idCounts.robot_helper ? ', robotstofzuiger/maaier gestart' : ''}${hasAccess ? ', sloten & camera’s op scherp' : ''}.`
        });
      } else if (scene === 'evening') {
        diagnostics.push({
          type: eveningPower.tripped ? 'err' : 'ok',
          icon: '🎬',
          text: `Avondspits (18:30): koken + sfeerlicht${idCounts.cinema_avr ? ' + Thuisbioscoop Filmscène' : ''}${battUnits > 0 ? ` · Thuisbatterij ondersteunt met ${activePower.battDischargeKw.toFixed(1)} kW` : ''} · Netbelasting ${activePower.netKw.toFixed(1)} kW.`
        });
      } else if (scene === 'emergency') {
        const stormSafe = (idCounts.sun_screens || 0) === 0 || hasHub;
        diagnostics.push({
          type: hasHub && hasWetProtection && !activePower.tripped ? 'ok' : 'warn',
          icon: '🚨',
          text: `Noodtest (Internet UIT + Storm + Lekkage): ${hasHub ? 'Lokale Hub draait foutloos door zonder cloud' : 'Geen lokale hub — automatiseringen vallen stil!'}${hasWetProtection ? ' · Hoofdkraan sluit in 0,8s!' : ' · Geen automatische waterafsluiter!'}${stormSafe && idCounts.sun_screens ? ' · Screens veilig ingetrokken.' : ''}`
        });
      }
    }

    return {
      allInstalled,
      totalDevices: allInstalled.length,
      totalCost,
      overBudget: !sandboxMode && totalCost > prop.clientBudget,
      hasHub,
      roomReach,
      unreachableRoomNames,
      netScore,
      comfortScore,
      safetyScore,
      energyScore,
      activePower,
      eveningPower,
      scenePowers,
      worstTrippedScene,
      breakerTripped,
      diagnostics
    };
  }

  /* --------------------------------------------------------------------------
     SVG Architectural Floorplan Renderer
     -------------------------------------------------------------------------- */
  function drawRoomFurniture(r) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 6;
    const stroke = '#2B3A4A';
    const fill = '#16202B';

    if (r.art === 'foyer') {
      return `
        <rect x="${cx - 28}" y="${r.y + 44}" width="56" height="22" rx="3" fill="${fill}" stroke="#3B4D61" stroke-width="1.2"/>
        <text x="${cx}" y="${r.y + 58}" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="7">METERKAST</text>
      `;
    }
    if (r.art === 'living') {
      return `
        <rect x="${cx - 38}" y="${cy - 10}" width="64" height="22" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="${cx - 24}" y="${cy + 16}" width="36" height="12" rx="2" fill="#111922" stroke="${stroke}" stroke-width="1"/>
      `;
    }
    if (r.art === 'kitchen') {
      return `
        <rect x="${r.x + 14}" y="${cy - 8}" width="${Math.min(86, r.w - 28)}" height="22" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="${r.x + 28}" cy="${cy + 3}" r="4" fill="none" stroke="#475569" stroke-width="1"/>
        <circle cx="${r.x + 42}" cy="${cy + 3}" r="4" fill="none" stroke="#475569" stroke-width="1"/>
      `;
    }
    if (r.art === 'bed') {
      return `
        <rect x="${cx - 28}" y="${cy - 14}" width="56" height="36" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="${cx - 22}" y="${cy - 10}" width="20" height="10" rx="2" fill="#1E2B38"/>
        <rect x="${cx + 2}" y="${cy - 10}" width="20" height="10" rx="2" fill="#1E2B38"/>
      `;
    }
    if (r.art === 'bath') {
      return `
        <rect x="${r.x + r.w - 46}" y="${r.y + 42}" width="34" height="30" rx="4" fill="#12232E" stroke="#284B5E" stroke-width="1.2"/>
        <circle cx="${r.x + r.w - 29}" cy="${r.y + 57}" r="5" fill="none" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="1"/>
      `;
    }
    if (r.art === 'spa') {
      return `
        <rect x="${r.x + 14}" y="${cy - 14}" width="${r.w - 28}" height="32" rx="7" fill="#0E2A38" stroke="#0EA5E9" stroke-opacity="0.45" stroke-width="1.3"/>
        <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#38BDF8" fill-opacity="0.55" font-family="JetBrains Mono, monospace" font-size="7">ZWEMBAD &amp; SAUNA</text>
      `;
    }
    if (r.art === 'cinema') {
      return `
        <line x1="${r.x + 20}" y1="${r.y + 30}" x2="${r.x + r.w - 20}" y2="${r.y + 30}" stroke="#60A5FA" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
        <rect x="${cx - 30}" y="${cy - 2}" width="60" height="18" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
      `;
    }
    if (r.art === 'garage') {
      return `
        <rect x="${cx - 28}" y="${cy - 16}" width="56" height="28" rx="7" fill="#17212B" stroke="#3B4D61" stroke-width="1.3"/>
        <text x="${cx}" y="${cy + 1}" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="7.5">EV PLEK</text>
      `;
    }
    if (r.art === 'garden') {
      return `
        <circle cx="${r.x + r.w - 26}" cy="${r.y + 46}" r="13" fill="#132A1F" stroke="#1E4631" stroke-width="1.2"/>
        <circle cx="${r.x + r.w - 44}" cy="${r.y + 56}" r="9" fill="#132A1F" stroke="#1E4631" stroke-width="1.2"/>
      `;
    }
    return '';
  }

  function renderBlueprintSvg(prop, design, report) {
    const svg = document.getElementById('g6-blueprint-svg');
    if (!svg) return;

    const hubEntry = report.allInstalled.find((x) => x.eq.id === 'local_hub');
    const bridgeEntry = report.allInstalled.find((x) => x.eq.id === 'poe_ap' || x.eq.id === 'mesh_plug');

    const defs = `
      <defs>
        <radialGradient id="g6-warm-glow">
          <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#FBBF24" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g6-cinema-glow">
          <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#0F766E" stop-opacity="0"/>
        </radialGradient>
      </defs>
    `;

    // Compact non-overlapping header banner inside blueprint
    const sceneNames = {
      morning: '🌅 OCHTEND · ZON ACTIEF',
      away: '🚶 NIEMAND THUIS · ECO',
      evening: '🎬 AVONDSPITS 18:30 · PIEK',
      emergency: '🚨 NOODTEST · STORM & CLOUD UIT'
    };
    const shortPropLabel = prop.shortName.replace(/^\d+\.\s*/, '').toUpperCase();

    let banner = `
      <rect x="0" y="0" width="620" height="28" fill="#121A23"/>
      <line x1="0" y1="28" x2="620" y2="28" stroke="#263342" stroke-width="1"/>
      <text x="14" y="18" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${prop.icon} ${shortPropLabel} (${prop.areaM2} m² · ${prop.breakerLabel} / ${prop.breakerMaxKw} kW)</text>
      <text x="606" y="18" text-anchor="end" fill="${report.activePower.tripped ? '#F87171' : '#2DD4BF'}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${sceneNames[activeScene]}</text>
    `;

    let roomsSvg = '';
    let meshSvg = '';
    let badgesSvg = '';

    const hubCenter = hubEntry
      ? [hubEntry.room.x + hubEntry.room.w / 2, hubEntry.room.y + hubEntry.room.h / 2]
      : null;
    const bridgeCenter = bridgeEntry
      ? [bridgeEntry.room.x + bridgeEntry.room.w / 2, bridgeEntry.room.y + bridgeEntry.room.h / 2]
      : null;

    prop.rooms.forEach((r) => {
      const isSelected = r.id === activeRoomId;
      const items = design[r.id] || [];
      const hasLights = items.includes('smart_spots') || items.includes('led_strip');
      const lightsOn = hasLights && (activeScene === 'morning' || activeScene === 'evening' || (activeScene === 'emergency' && (items.includes('smoke_co') || report.hasHub)));
      const isTripped = report.activePower.tripped;

      const baseFill = isTripped
        ? '#201317'
        : (r.outdoor ? '#0E1B18' : (r.wetRisk ? '#111C26' : '#131C26'));
      const strokeCol = isSelected
        ? '#FBBF24'
        : (r.rfDistance >= 3 ? '#475569' : '#2D3C4E');
      const strokeW = isSelected ? 2.6 : (r.rfDistance >= 3 ? 2.2 : 1.4);

      const rcx = r.x + r.w / 2;
      const rcy = r.y + r.h / 2;

      roomsSvg += `<g class="g6-room-group" data-room="${r.id}" role="button" tabindex="0" aria-label="Kamer ${r.name}">`;
      roomsSvg += `<rect class="g6-room-rect" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="${baseFill}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`;

      // Architectural furniture silhouette
      roomsSvg += drawRoomFurniture(r);

      // Dynamic lighting glow
      if (lightsOn && !isTripped) {
        const grad = items.includes('cinema_avr') && activeScene === 'evening' ? 'g6-cinema-glow' : 'g6-warm-glow';
        roomsSvg += `<circle cx="${rcx}" cy="${rcy}" r="${Math.min(r.w, r.h) * 0.52}" fill="url(#${grad})" pointer-events="none"/>`;
      }

      // Room header label (compact font on narrow rooms so tag never collides)
      const isNarrow = r.w <= 145;
      const hdrSize = isNarrow ? 7.8 : 9;
      const tagSize = isNarrow ? 6.8 : 7.5;
      roomsSvg += `<text x="${r.x + 8}" y="${r.y + 15.5}" fill="${isSelected ? '#FBBF24' : '#CBD5E1'}" font-family="JetBrains Mono, monospace" font-size="${hdrSize}" font-weight="700">${r.shortName.toUpperCase()}</text>`;

      // Thick wall RF note for distance 3 rooms
      if (r.rfDistance >= 3) {
        roomsSvg += `<text x="${r.x + r.w - 6}" y="${r.y + 15}" text-anchor="end" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="${tagSize}">BETON</text>`;
      } else if (r.wetRisk) {
        roomsSvg += `<text x="${r.x + r.w - 6}" y="${r.y + 15}" text-anchor="end" fill="#38BDF8" fill-opacity="0.7" font-family="JetBrains Mono, monospace" font-size="${tagSize}">NAT</text>`;
      }

      // Emergency / RF status callouts inside room (sized to fit narrow rooms)
      if (items.length > 0 && !report.roomReach[r.id]) {
        const pillW = Math.min(114, r.w - 14);
        const rfText = report.hasHub
          ? (pillW < 105 ? '⚠ GEEN MESH' : '⚠ GEEN MESH (-86dBm)')
          : '⚠ GEEN HUB';
        roomsSvg += `
          <rect x="${r.x + 7}" y="${r.y + 21}" width="${pillW}" height="15" rx="4" fill="#450A0A" stroke="#EF4444" stroke-width="0.9"/>
          <text x="${r.x + 11}" y="${r.y + 31.5}" fill="#FCA5A5" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">${rfText}</text>
        `;
      } else if (activeScene === 'emergency' && items.includes('leak_valve') && report.hasHub) {
        const pillW = Math.min(92, r.w - 14);
        const valveText = pillW < 84 ? '💧 DICHT!' : '💧 KRAAN DICHT!';
        roomsSvg += `
          <rect x="${r.x + 7}" y="${r.y + 21}" width="${pillW}" height="15" rx="4" fill="#052E16" stroke="#22C55E" stroke-width="0.9"/>
          <text x="${r.x + 11}" y="${r.y + 31.5}" fill="#86EFAC" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">${valveText}</text>
        `;
      }

      // Placed equipment icon chips inside room (grid-aligned; +N slots cleanly into last cell)
      const chipSize = 22;
      const gap = 4;
      const perRow = Math.max(3, Math.floor((r.w - 16) / (chipSize + gap)));
      const maxSlots = perRow * 2;
      const hasOverflow = items.length > maxSlots;
      const visibleCount = hasOverflow ? maxSlots - 1 : items.length;
      const shown = items.slice(0, visibleCount);

      shown.forEach((eqId, idx) => {
        const eq = EQUIP_MAP[eqId];
        if (!eq) return;
        const col = idx % perRow;
        const row = Math.floor(idx / perRow);
        const bx = r.x + 8 + col * (chipSize + gap);
        const by = r.y + r.h - 30 - row * (chipSize + gap);
        const chipBorder = eq.id === 'local_hub' ? '#E50124' : (report.roomReach[r.id] ? '#2DD4BF' : '#EF4444');
        roomsSvg += `
          <g pointer-events="none">
            <rect x="${bx}" y="${by}" width="${chipSize}" height="${chipSize}" rx="5" fill="#0B1117" stroke="${chipBorder}" stroke-width="1.1"/>
            <text x="${bx + chipSize / 2}" y="${by + 15}" text-anchor="middle" font-size="12">${eq.icon}</text>
          </g>
        `;
      });

      if (hasOverflow) {
        const ovIdx = maxSlots - 1;
        const col = ovIdx % perRow;
        const row = Math.floor(ovIdx / perRow);
        const bx = r.x + 8 + col * (chipSize + gap);
        const by = r.y + r.h - 30 - row * (chipSize + gap);
        roomsSvg += `
          <g pointer-events="none">
            <rect x="${bx}" y="${by}" width="${chipSize}" height="${chipSize}" rx="5" fill="#2DD4BF"/>
            <text x="${bx + chipSize / 2}" y="${by + 14.5}" text-anchor="middle" fill="#042F2E" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">+${items.length - visibleCount}</text>
          </g>
        `;
      }

      if (items.length === 0) {
        roomsSvg += `<text x="${rcx}" y="${r.y + r.h - 12}" text-anchor="middle" fill="#475569" font-family="JetBrains Mono, monospace" font-size="7.5" pointer-events="none">+ klik om in te richten</text>`;
      }

      roomsSvg += '</g>';

      // Mesh / Network signal lines from Hub (or via Mesh Bridge) to equipped rooms
      if (hubCenter && items.length > 0 && !(hubEntry && hubEntry.roomId === r.id)) {
        const reachable = report.roomReach[r.id];
        if (reachable && r.rfDistance >= 2 && bridgeCenter && !(bridgeEntry && bridgeEntry.roomId === r.id)) {
          meshSvg += `<line x1="${hubCenter[0]}" y1="${hubCenter[1]}" x2="${bridgeCenter[0]}" y2="${bridgeCenter[1]}" stroke="#2DD4BF" stroke-opacity="0.5" stroke-width="1.5" class="g6-mesh-line" pointer-events="none"/>`;
          meshSvg += `<line x1="${bridgeCenter[0]}" y1="${bridgeCenter[1]}" x2="${rcx}" y2="${rcy}" stroke="#2DD4BF" stroke-opacity="0.65" stroke-width="1.6" class="g6-mesh-line" pointer-events="none"/>`;
        } else {
          meshSvg += `<line x1="${hubCenter[0]}" y1="${hubCenter[1]}" x2="${rcx}" y2="${rcy}" stroke="${reachable ? '#2DD4BF' : '#EF4444'}" stroke-opacity="${reachable ? 0.55 : 0.7}" stroke-width="1.5" stroke-dasharray="4 4" class="${reachable ? 'g6-mesh-line' : ''}" pointer-events="none"/>`;
        }
      }
    });

    // Storm rain overlay during emergency test
    if (activeScene === 'emergency') {
      badgesSvg += `
        <g stroke="#60A5FA" stroke-opacity="0.35" stroke-width="1.2" pointer-events="none">
          <line x1="520" y1="34" x2="508" y2="58"/><line x1="560" y1="34" x2="548" y2="58"/><line x1="595" y1="34" x2="583" y2="58"/>
        </g>
      `;
    }

    // Bottom hint bar inside SVG
    const footer = `
      <text x="18" y="351" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="8.5">KLIK OP EEN KAMER OM APPARATUUR TE PLAATSEN · GROENE LIJNEN = LOKAAL MESH / POE SIGNAAL</text>
      <text x="602" y="351" text-anchor="end" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="8.5">ACTIEF: ${prop.rooms.find((x) => x.id === activeRoomId)?.shortName.toUpperCase() || ''}</text>
    `;

    svg.innerHTML = defs + banner + roomsSvg + meshSvg + badgesSvg + footer;

    svg.querySelectorAll('.g6-room-group').forEach((g) => {
      const selectRoom = () => {
        if (isTesting) return;
        const rId = g.getAttribute('data-room');
        if (rId && rId !== activeRoomId) {
          SHCore.SHAudio.click();
          activeRoomId = rId;
          refreshAll();
        }
      };
      g.addEventListener('click', selectRoom);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRoom();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     UI Rendering: Property Cards, KPIs, Room Pills & Equipment Catalog
     -------------------------------------------------------------------------- */
  function renderPropertyPicker() {
    const st = SHCore.getState().games.ontwerpstudio || { completedLevels: [] };
    const host = document.getElementById('g6-property-picker');
    host.innerHTML = PROPERTIES.map((p, idx) => {
      const done = st.completedLevels.includes(idx);
      const count = Object.values(savedDesigns[p.key] || {}).reduce((s, arr) => s + arr.length, 0);
      return `
        <button type="button" class="prop-card ${idx === currentPropIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-pidx="${idx}">
          <div class="prop-card-top">
            <span class="prop-card-icon">${p.icon}</span>
            <span class="prop-card-badge">${done ? '✓ GECERTIFICEERD' : `${p.areaM2} m² · ${p.breakerLabel}`}</span>
          </div>
          <div class="prop-card-title">${p.shortName}</div>
          <div class="prop-card-meta">${p.rooms.length} ruimtes · ${count} slimme items</div>
        </button>
      `;
    }).join('');

    host.querySelectorAll('.prop-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isTesting) return;
        const idx = Number(btn.getAttribute('data-pidx'));
        if (idx !== currentPropIdx) {
          SHCore.SHAudio.click();
          currentPropIdx = idx;
          activeRoomId = PROPERTIES[currentPropIdx].rooms[0].id;
          hintUsedThisLevel = false;
          setFeedback('', '');
          refreshAll();
        }
      });
    });
  }

  function scoreColor(val) {
    if (val >= 70) return '#22C55E';
    if (val >= 45) return '#FBBF24';
    return '#EF4444';
  }

  function renderKpisAndDiagnostics(prop, report) {
    const led = document.getElementById('g6-main-led');
    led.className = `led-dot ${report.breakerTripped ? 'red' : (report.hasHub ? 'green' : 'amber')}`;

    document.getElementById('g6-prop-header').textContent = `WONING 0${prop.id + 1} · ${prop.title}`;
    const pwrEl = document.getElementById('g6-power-header');
    const netKw = report.activePower.netKw;
    pwrEl.textContent = `${netKw < 0 ? 'TERUGLEVERING' : 'NETBELASTING'}: ${netKw >= 0 ? '+' : ''}${netKw.toFixed(1)} / ${prop.breakerMaxKw.toFixed(1)} kW`;
    pwrEl.style.color = report.activePower.tripped ? '#F87171' : (netKw < 0 ? '#34D399' : '#FBBF24');

    const budgetPct = Math.min(100, Math.round((report.totalCost / prop.clientBudget) * 100));
    const budgetCol = sandboxMode ? '#2DD4BF' : (report.overBudget ? '#EF4444' : '#22C55E');

    document.getElementById('g6-kpis').innerHTML = `
      <div class="studio-kpi">
        <span class="studio-kpi-lbl">🧠 Systeem &amp; Mesh</span>
        <span class="studio-kpi-val" style="color:${scoreColor(report.netScore)}">${report.netScore}%</span>
        <div class="studio-kpi-bar"><div class="studio-kpi-fill" style="width:${report.netScore}%;background:${scoreColor(report.netScore)}"></div></div>
      </div>
      <div class="studio-kpi">
        <span class="studio-kpi-lbl">🛋️ Comfort &amp; Sfeer</span>
        <span class="studio-kpi-val" style="color:${scoreColor(report.comfortScore)}">${report.comfortScore}%</span>
        <div class="studio-kpi-bar"><div class="studio-kpi-fill" style="width:${report.comfortScore}%;background:${scoreColor(report.comfortScore)}"></div></div>
      </div>
      <div class="studio-kpi">
        <span class="studio-kpi-lbl">🛡️ Veiligheid</span>
        <span class="studio-kpi-val" style="color:${scoreColor(report.safetyScore)}">${report.safetyScore}%</span>
        <div class="studio-kpi-bar"><div class="studio-kpi-fill" style="width:${report.safetyScore}%;background:${scoreColor(report.safetyScore)}"></div></div>
      </div>
      <div class="studio-kpi">
        <span class="studio-kpi-lbl">🌱 Energie &amp; Zekering</span>
        <span class="studio-kpi-val" style="color:${scoreColor(report.energyScore)}">${report.breakerTripped ? '💥 GEKLAPT' : `${report.energyScore}%`}</span>
        <div class="studio-kpi-bar"><div class="studio-kpi-fill" style="width:${report.energyScore}%;background:${scoreColor(report.energyScore)}"></div></div>
      </div>
      <div class="studio-kpi">
        <span class="studio-kpi-lbl">${sandboxMode ? '🔓 Vrije Sandbox' : `💰 Budget ≤€${prop.clientBudget.toLocaleString('nl-NL')}`}</span>
        <span class="studio-kpi-val" style="color:${budgetCol}">€${report.totalCost.toLocaleString('nl-NL')}</span>
        <div class="studio-kpi-bar"><div class="studio-kpi-fill" style="width:${sandboxMode ? 100 : budgetPct}%;background:${budgetCol}"></div></div>
      </div>
    `;

    document.getElementById('g6-device-counter').textContent =
      `${report.totalDevices} apparaten · €${report.totalCost.toLocaleString('nl-NL')}`;

    document.getElementById('g6-diagnostics').innerHTML = report.diagnostics.map((d) => `
      <div class="diag-row ${d.type}">
        <span>${d.icon}</span>
        <span>${d.text}</span>
      </div>
    `).join('');
  }

  function renderOutfitterPanel(prop, design) {
    document.getElementById('g6-mission-kicker').textContent =
      `ONTWERPOPDRACHT WONING ${prop.id + 1} VAN ${PROPERTIES.length} · ${sandboxMode ? 'VRIJE SANDBOX (GEEN BUDGETLIMIET)' : `KLANTBUDGET €${prop.clientBudget.toLocaleString('nl-NL')}`}`;
    document.getElementById('g6-mission-desc').textContent = prop.mission;

    const sbBtn = document.getElementById('btn-sandbox-mode');
    const sbLbl = document.getElementById('sandbox-mode-label');
    sbBtn.classList.toggle('on', sandboxMode);
    sbLbl.textContent = sandboxMode ? '🔓 Vrije Sandbox: AAN (Onbeperkt)' : `💰 Klantbudget: €${prop.clientBudget.toLocaleString('nl-NL')}`;

    // Room pills
    const pillsEl = document.getElementById('g6-room-pills');
    pillsEl.innerHTML = prop.rooms.map((r) => {
      const cnt = (design[r.id] || []).length;
      return `
        <button type="button" class="room-pill ${r.id === activeRoomId ? 'active' : ''}" data-rid="${r.id}">
          ${r.shortName}<span class="rp-count">${cnt}</span>
        </button>
      `;
    }).join('');

    pillsEl.querySelectorAll('.room-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isTesting) return;
        SHCore.SHAudio.click();
        activeRoomId = btn.getAttribute('data-rid');
        refreshAll();
      });
    });

    // Installed in active room
    const activeRoom = prop.rooms.find((r) => r.id === activeRoomId) || prop.rooms[0];
    const roomItems = design[activeRoom.id] || [];
    document.getElementById('g6-active-room-label').textContent =
      `GEPLAATST IN ${activeRoom.name.toUpperCase()} (${roomItems.length}):`;

    const chipsEl = document.getElementById('g6-installed-chips');
    if (roomItems.length === 0) {
      chipsEl.innerHTML = `<span style="font-size:0.77rem;color:var(--ink-muted);">Nog geen apparatuur in ${activeRoom.shortName} — kies hieronder items om toe te voegen.</span>`;
    } else {
      chipsEl.innerHTML = roomItems.map((eqId) => {
        const eq = EQUIP_MAP[eqId];
        if (!eq) return '';
        return `
          <button type="button" class="inst-chip" data-remove="${eq.id}" title="Verwijder ${eq.name} uit ${activeRoom.shortName}">
            <span>${eq.icon}</span>
            <span>${eq.name.split('(')[0].trim()}</span>
            <span class="ic-x">×</span>
          </button>
        `;
      }).join('');

      chipsEl.querySelectorAll('.inst-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (isTesting) return;
          toggleEquipmentInRoom(activeRoom.id, chip.getAttribute('data-remove'));
        });
      });
    }

    // Category tabs
    const catEl = document.getElementById('g6-cat-tabs');
    catEl.innerHTML = CATEGORIES.map((c) => `
      <button type="button" class="cat-tab ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
    `).join('');

    catEl.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        SHCore.SHAudio.click();
        activeCat = btn.getAttribute('data-cat');
        renderEquipmentList(activeRoom, roomItems);
        catEl.querySelectorAll('.cat-tab').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    renderEquipmentList(activeRoom, roomItems);
  }

  function renderEquipmentList(activeRoom, roomItems) {
    const listEl = document.getElementById('g6-equip-list');
    const filtered = activeCat === 'all'
      ? EQUIPMENT
      : EQUIPMENT.filter((eq) => eq.cat === activeCat);

    listEl.innerHTML = filtered.map((eq) => {
      const isInstalled = roomItems.includes(eq.id);
      const kwLabel = eq.peakKw < 0
        ? `${eq.peakKw.toFixed(1)} kW opwek`
        : (eq.peakKw >= 0.1 ? `+${eq.peakKw.toFixed(1)} kW piek` : 'zuinig');
      return `
        <div class="equip-card ${isInstalled ? 'installed' : ''}">
          <div class="equip-left">
            <span class="equip-icon">${eq.icon}</span>
            <div>
              <div class="equip-title">${eq.name}</div>
              <div class="equip-sub">${eq.desc}</div>
              <div class="equip-badges">
                <span class="eq-proto">${eq.proto}</span>
                <span class="eq-price">€${eq.cost.toLocaleString('nl-NL')}</span>
                <span class="eq-kw ${eq.peakKw < 0 ? 'gen' : ''}">${kwLabel}</span>
              </div>
            </div>
          </div>
          <button type="button" class="equip-btn" data-eq="${eq.id}">
            ${isInstalled ? '✓ Geplaatst ×' : '+ Plaats'}
          </button>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.equip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isTesting) return;
        toggleEquipmentInRoom(activeRoom.id, btn.getAttribute('data-eq'));
      });
    });
  }

  function toggleEquipmentInRoom(roomId, eqId) {
    const design = getCurrentDesign();
    const arr = design[roomId] || [];
    const idx = arr.indexOf(eqId);
    if (idx >= 0) {
      arr.splice(idx, 1);
      SHCore.SHAudio.click();
    } else {
      arr.push(eqId);
      SHCore.SHAudio.connect();
    }
    design[roomId] = arr;
    saveDesigns();
    setFeedback('', '');
    refreshAll();
  }

  function setFeedback(type, html) {
    SHCore.notifyFeedback(document.getElementById('g6-feedback'), type, html);
  }

  function refreshAll() {
    const prop = PROPERTIES[currentPropIdx];
    if (!prop.rooms.some((r) => r.id === activeRoomId)) {
      activeRoomId = prop.rooms[0].id;
    }
    const design = getCurrentDesign();
    const report = evaluateHouse(prop, design, activeScene);

    renderPropertyPicker();
    renderKpisAndDiagnostics(prop, report);
    renderBlueprintSvg(prop, design, report);
    renderOutfitterPanel(prop, design);
  }

  /* --------------------------------------------------------------------------
     4-Scene Certification Run & Printable Bill of Materials (Stuklijst)
     -------------------------------------------------------------------------- */
  function buildBomHtml(prop, design, report) {
    const rows = prop.rooms.map((r) => {
      const items = (design[r.id] || []).map((id) => EQUIP_MAP[id]).filter(Boolean);
      if (items.length === 0) {
        return `<tr><td><strong>${r.name}</strong></td><td colspan="3" style="color:var(--ink-muted);">Geen apparatuur</td></tr>`;
      }
      const names = items.map((eq) => `${eq.icon} ${eq.name} <span class="mono" style="font-size:0.72rem;color:var(--ink-muted);">(${eq.proto})</span>`).join('<br>');
      const subCost = items.reduce((s, eq) => s + eq.cost, 0);
      return `<tr><td><strong>${r.name}</strong></td><td>${names}</td><td class="mono">${items.length}×</td><td class="mono">€${subCost.toLocaleString('nl-NL')}</td></tr>`;
    }).join('');

    return `
      <div style="margin-bottom:0.65rem;font-size:0.86rem;">
        <strong>${prop.icon} ${prop.title}</strong> · ${report.totalDevices} slimme componenten · Totale investering: <strong>€${report.totalCost.toLocaleString('nl-NL')}</strong> ${sandboxMode ? '(Vrije Sandbox)' : `(Klantbudget €${prop.clientBudget.toLocaleString('nl-NL')})`}<br>
        Scores: Systeem <strong>${report.netScore}%</strong> · Comfort <strong>${report.comfortScore}%</strong> · Veiligheid <strong>${report.safetyScore}%</strong> · Energie <strong>${report.energyScore}%</strong>
      </div>
      <div style="max-height:260px;overflow-y:auto;border:1px solid var(--line-strong);border-radius:8px;">
        <table class="cert-table" style="margin:0;">
          <thead><tr><th>Ruimte</th><th>Geplaatste Apparatuur</th><th>Aantal</th><th>Subtotaal</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function buildPlainTextReport(prop, design, report) {
    const lines = [
      `SMARTHOME ONTWERPRAPPORT — ${prop.title}`,
      `Aansluiting: ${prop.breakerLabel} (${prop.breakerMaxKw} kW) | Investering: €${report.totalCost} | Modus: ${sandboxMode ? 'Vrije Sandbox' : 'Klantbudget €' + prop.clientBudget}`,
      `Scores: Systeem & Mesh ${report.netScore}% | Comfort ${report.comfortScore}% | Veiligheid ${report.safetyScore}% | Energie ${report.energyScore}%`,
      '------------------------------------------------------------'
    ];
    prop.rooms.forEach((r) => {
      const items = (design[r.id] || []).map((id) => EQUIP_MAP[id]).filter(Boolean);
      if (items.length > 0) {
        lines.push(`${r.name}: ${items.map((e) => `${e.name} [€${e.cost}]`).join(', ')}`);
      }
    });
    return lines.join('\n');
  }

  function copyTextWithFallback(txt) {
    const legacyCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Boolean(ok);
      } catch (_) {
        return false;
      }
    };
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(() => true).catch(() => legacyCopy());
    }
    return Promise.resolve(legacyCopy());
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function openBomModal() {
    const prop = PROPERTIES[currentPropIdx];
    const design = getCurrentDesign();
    const report = evaluateHouse(prop, design, activeScene);
    SHCore.showDebriefModal({
      kicker: 'Smarthome Ontwerpstudio · Overzicht & Stuklijst',
      title: `${prop.icon} Stuklijst: ${prop.shortName.replace(/^\d+\.\s*/, '')}`,
      bodyHtml: buildBomHtml(prop, design, report),
      lessonHtml: 'Tip: met de knop hieronder kopieer je jouw volledige kamer-indeling en stuklijst als tekst voor in je verslag of presentatie.',
      nextLabel: '📋 Kopieer Stuklijst naar Klembord',
      onNext: () => {
        const txt = buildPlainTextReport(prop, design, report);
        copyTextWithFallback(txt).then((copied) => {
          if (copied) {
            SHCore.SHAudio.success();
            setFeedback('success', '<strong>✓ Stuklijst gekopieerd naar je klembord!</strong> Je kunt je woningontwerp nu direct plakken in Word, Google Docs of Canvas.');
          } else {
            setFeedback(
              'warn',
              `<strong>📋 Automatisch kopiëren wordt geblokkeerd door deze browser/iframe.</strong> Kopieer de tekst handmatig (Ctrl+C / ⌘+C):<textarea readonly style="width:100%;height:110px;margin-top:0.5rem;font-family:var(--font-mono);font-size:0.74rem;padding:0.45rem;border-radius:6px;border:1px solid var(--line-strong);">${escapeHtml(txt)}</textarea>`
            );
          }
        });
      }
    });
  }

  function runCertificationTest() {
    if (isTesting) return;
    SHCore.SHAudio.click();
    setFeedback('', '');

    const prop = PROPERTIES[currentPropIdx];
    const design = getCurrentDesign();
    const sequence = ['morning', 'away', 'evening', 'emergency'];
    let step = 0;
    isTesting = true;

    const certBtn = document.getElementById('btn-certify-g6');
    certBtn.disabled = true;
    certBtn.textContent = '⏳ Woning wordt getest door 4 scènes...';

    function runNextScene() {
      activeScene = sequence[step];
      document.querySelectorAll('#g6-scene-bar .sandbox-chip').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-scene') === activeScene);
      });
      refreshAll();
      SHCore.SHAudio.click();

      step++;
      if (step >= sequence.length) {
        clearInterval(testTimer);
        testTimer = null;
        isTesting = false;
        certBtn.disabled = false;
        certBtn.textContent = '✓ Test & Certificeer Mijn Smarthome';
        finalizeCertification(prop, design);
      }
    }

    testTimer = setInterval(runNextScene, 420);
    runNextScene();
  }

  function finalizeCertification(prop, design) {
    const report = evaluateHouse(prop, design, 'evening');

    if (!report.hasHub) {
      SHCore.SHAudio.error();
      setFeedback('error', '<strong>🧠 Nog geen Lokale Smarthome Hub!</strong> Plaats eerst een <em>Lokale Smarthome Hub</em> (categorie 🧠 Netwerk) in de hal, meterkast of techniekruimte zodat al je apparatuur lokaal kan samenwerken.');
      return;
    }

    if (report.unreachableRoomNames.length > 0) {
      SHCore.SHAudio.error();
      setFeedback('error', `<strong>📡 Signaalverlies naar ${report.unreachableRoomNames.join(', ')}!</strong> Voeg een <em>Zigbee 230V Mesh-Stekker</em> of <em>PoE Access Point</em> toe om de dikke muren te overbruggen.`);
      return;
    }

    if (report.breakerTripped) {
      SHCore.SHAudio.trip();
      const failSc = report.worstTrippedScene || 'evening';
      const failPwr = report.scenePowers[failSc] || report.eveningPower;
      if (failSc === 'evening') {
        setFeedback('error', `<strong>💥 Hoofdzekering (${prop.breakerLabel} · max ${prop.breakerMaxKw} kW) klapte tijdens de 18:30 avondspits (${failPwr.netKw.toFixed(1)} kW)!</strong> Plaats een <em>P1 Energie-Manager</em> (categorie ⚡ Energie) voor Dynamic Load Balancing of pas je zware verbruikers aan.`);
      } else {
        const scName = failSc === 'morning' ? 'de Ochtend-scène' : (failSc === 'away' ? 'Niemand Thuis' : 'de Noodtest');
        const exportMsg = failPwr.netKw < 0
          ? `te hoge zonne-teruglevering (${failPwr.netKw.toFixed(1)} kW)`
          : `overbelasting (+${failPwr.netKw.toFixed(1)} kW)`;
        setFeedback('error', `<strong>💥 Hoofdzekering (${prop.breakerLabel} · max ${prop.breakerMaxKw} kW) klapte tijdens ${scName} door ${exportMsg}!</strong> Plaats een <em>P1 Energie-Manager</em> (categorie ⚡ Energie) om slim af te toppen of pas het aantal grootverbruikers/zonnepanelen aan.`);
      }
      return;
    }

    if (report.comfortScore < 65) {
      SHCore.SHAudio.error();
      setFeedback('warn', `<strong>🛋️ Comfort &amp; Sfeer staat op ${report.comfortScore}% (minimaal 65% nodig):</strong> Richt meer kamers in met slimme verlichting, gordijnen/zonwering, klimaatregeling of een aanwezigheidsradar.`);
      return;
    }

    if (report.safetyScore < 65) {
      SHCore.SHAudio.error();
      setFeedback('warn', `<strong>🛡️ Veiligheid staat op ${report.safetyScore}% (minimaal 65% nodig):</strong> Zorg voor brandveiligheid (Rook-/CO-melder), toegang/camera én een Waterlekkage-afsluiter in een natte ruimte.`);
      return;
    }

    if (report.energyScore < 65) {
      SHCore.SHAudio.error();
      setFeedback('warn', `<strong>🌱 Energie-score staat op ${report.energyScore}% (minimaal 65% nodig):</strong> Voeg energiebesparende sturing toe, zoals een P1 Energie-Manager, Zonethermostaat, WTW-ventilatie of Zonnepanelen.`);
      return;
    }

    if (report.overBudget) {
      SHCore.SHAudio.error();
      setFeedback('warn', `<strong>💰 Klantbudget overschreden (€${report.totalCost.toLocaleString('nl-NL')} / €${prop.clientBudget.toLocaleString('nl-NL')})!</strong> Verwijder enkele dure opties óf klik rechtsboven op <strong>"💰 Klantbudget"</strong> om <em>🔓 Vrije Sandbox (Onbeperkt Budget)</em> in te schakelen als je jouw droomhuis zonder limiet wilt opleveren!`);
      return;
    }

    const withinClientBudgetBonus = !sandboxMode && !hintUsedThisLevel && report.totalCost <= prop.clientBudget;
    SHCore.completeLevel('ontwerpstudio', currentPropIdx, {
      hintUsed: hintUsedThisLevel,
      bonus: withinClientBudgetBonus
    });
    renderPropertyPicker();

    setFeedback(
      'success',
      `<strong>✓ ${prop.title} Gecertificeerd!</strong> Alle 4 praktijkscènes doorstaan (Systeem ${report.netScore}% · Comfort ${report.comfortScore}% · Veiligheid ${report.safetyScore}% · Energie ${report.energyScore}%). ${withinClientBudgetBonus ? '(+50 XP Klantbudget-Architect Bonus!)' : ''}`
    );

    const isLast = currentPropIdx >= PROPERTIES.length - 1;
    SHCore.showDebriefModal({
      kicker: `Woning 0${currentPropIdx + 1} Opgeleverd & Gecertificeerd`,
      title: `🏡 ${prop.shortName.replace(/^\d+\.\s*/, '')} is 100% Smart!`,
      bodyHtml: buildBomHtml(prop, design, report),
      lessonHtml: prop.lesson,
      nextLabel: isLast ? '🏆 Bekijk Leerpad & Eindcertificaat →' : `Ontwerp Volgende Woning (${PROPERTIES[currentPropIdx + 1].shortName}) →`,
      onNext: () => {
        if (isLast) {
          const qs = document.body.classList.contains('is-embedded') ? '?embed=1' : '';
          window.location.href = `../index.html${qs}`;
        } else {
          currentPropIdx++;
          activeRoomId = PROPERTIES[currentPropIdx].rooms[0].id;
          hintUsedThisLevel = false;
          setFeedback('', '');
          refreshAll();
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     Event Listeners & Shortcuts
     -------------------------------------------------------------------------- */
  document.querySelectorAll('#g6-scene-bar .sandbox-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isTesting) return;
      SHCore.SHAudio.click();
      activeScene = btn.getAttribute('data-scene');
      document.querySelectorAll('#g6-scene-bar .sandbox-chip').forEach((b) => b.classList.toggle('active', b === btn));
      refreshAll();
    });
  });

  document.getElementById('btn-sandbox-mode').addEventListener('click', () => {
    SHCore.SHAudio.click();
    sandboxMode = !sandboxMode;
    saveDesigns();
    setFeedback(
      'warn',
      sandboxMode
        ? '<strong>🔓 Vrije Sandbox ingeschakeld:</strong> Het klantbudget is nu onbeperkt! Leef je helemaal uit met alle luxe domotica die je maar wilt.'
        : `<strong>💰 Klantbudget weer actief:</strong> Ontwerp binnen €${PROPERTIES[currentPropIdx].clientBudget.toLocaleString('nl-NL')} voor de extra +50 XP Architect-bonus.`
    );
    refreshAll();
  });

  document.getElementById('btn-starter-g6').addEventListener('click', () => {
    if (isTesting) return;
    SHCore.SHAudio.connect();
    const prop = PROPERTIES[currentPropIdx];
    const next = emptyDesignForProperty(prop);
    Object.entries(prop.starterPack || {}).forEach(([rId, items]) => {
      next[rId] = items.slice();
    });
    savedDesigns[prop.key] = next;
    saveDesigns();
    setFeedback('warn', '<strong>✨ Slim Basispakket geplaatst!</strong> Breid de kamers nu naar eigen smaak verder uit met verlichting, sfeer, audio, klimaat, beveiliging of energie.');
    refreshAll();
  });

  document.getElementById('btn-clear-room-g6').addEventListener('click', () => {
    if (isTesting) return;
    SHCore.SHAudio.click();
    const design = getCurrentDesign();
    design[activeRoomId] = [];
    saveDesigns();
    refreshAll();
  });

  document.getElementById('btn-reset-g6').addEventListener('click', () => {
    if (isTesting) return;
    SHCore.SHAudio.click();
    const prop = PROPERTIES[currentPropIdx];
    savedDesigns[prop.key] = emptyDesignForProperty(prop);
    saveDesigns();
    setFeedback('', '');
    refreshAll();
  });

  function triggerHintG6() {
    SHCore.SHAudio.click();
    hintUsedThisLevel = true;
    setFeedback('warn', `<strong>💡 Ontwerp-tip:</strong> ${PROPERTIES[currentPropIdx].hint}`);
  }

  document.getElementById('btn-hint-g6').addEventListener('click', triggerHintG6);
  document.getElementById('btn-report-g6').addEventListener('click', openBomModal);
  document.getElementById('btn-certify-g6').addEventListener('click', runCertificationTest);

  document.getElementById('btn-theory-g6').addEventListener('click', () => {
    SHCore.showTheoryModal('Ontwerpprincipes voor een Compleet Smarthome', [
      {
        term: '1. Local-First & Centrale Hub',
        desc: 'Kies altijd een lokale controller (Matter / Zigbee / Thread / KNX) als hart van de woning. Ligt het internet van de provider plat, dan moeten schakelaars, sloten en lekkagekleppen gewoon blijven werken.'
      },
      {
        term: '2. Dekking op Maat van het Gebouw',
        desc: 'In een stads-appartement redden enkele 230V Zigbee-spots het hele mesh-netwerk. In een vrijstaande villa of mansion met dik gewapend beton trek je UTP-kabels voor PoE Access Points en extra mesh-routers.'
      },
      {
        term: '3. Veiligheid & Schadepreventie vóór Gadgets',
        desc: 'Een slimme koelkast is leuk, maar gekoppelde rookmelders (die bij brand alle lampen op 100% zetten en het slot vrijgeven) en een automatische hoofdkraan-afsluiter bij lekkage voorkomen échte rampen.'
      },
      {
        term: '4. Energiebalans op de Hoofdzekering',
        desc: 'Stem zware verbruikers (11 kW laadpaal, warmtepomp, sauna) altijd af op de aansluitwaarde (1×35A = 8 kW, 3×25A = 17,2 kW, 3×35A = 24 kW, 3×50A = 34,5 kW) met P1 Dynamic Load Balancing.'
      }
    ]);
  });

  SHCore.bindKeyboardShortcuts({
    onLevel: (idx) => {
      if (idx < PROPERTIES.length && idx !== currentPropIdx && !isTesting) {
        SHCore.SHAudio.click();
        currentPropIdx = idx;
        activeRoomId = PROPERTIES[currentPropIdx].rooms[0].id;
        hintUsedThisLevel = false;
        setFeedback('', '');
        refreshAll();
      }
    },
    onPrimary: runCertificationTest,
    onHint: triggerHintG6
  });

  activeRoomId = PROPERTIES[currentPropIdx].rooms[0].id;
  refreshAll();
})();
