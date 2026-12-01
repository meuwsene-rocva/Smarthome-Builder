# <img src="./assets/mbo-college-westpoort.png" width="38" align="absmiddle" alt="MBO College Westpoort" /> Smarthome Builder — MBO College Westpoort

**Smarthome Builder** is een reeks van **6 opbouwende interactieve HTML5-games (24 praktijkmissies)** voor studenten van **MBO College Westpoort**, waarmee zij stap voor stap ontdekken hoe smarthome-systemen werken — van losse sensor tot een compleet zelf ontworpen slim appartement, woonhuis, villa of mansion.

Eén slimme lamp schakelen met een app is eenvoudig. Maar zodra tientallen sensoren, gewapend beton, batterijbeperkingen, booleaanse logica, tegenstrijdige regels, cloud-storingen én een 3×25A hoofdzekering samenkomen, begint het echte engineeringswerk.

---

## 🎮 Het Leerpad: 6 Aparte Games van Slimme Kamer tot Eigen Droomhuis

Elke game heeft een eigen interactieve simulatie-engine en bouwt inhoudelijk voort op de vorige laag:

| Game | Titel | Bestand | Kernconcepten & Leerdoelen |
| :--- | :--- | :--- | :--- |
| **01** | **De Slimme Kamer: Sensoren & Actuatoren** | [`games/sensoren.html`](./games/sensoren.html) | Verschil tussen meten (*input*) en schakelen (*output*), digitaal vs. analoog, drempelwaarden (`lux`, `%RV`, `ppm CO₂`, `°C`), kiezen van de juiste fysieke grootheid. |
| **02** | **Signaal & Mesh: De Protocollen-Puzzel** | [`games/protocollen.html`](./games/protocollen.html) | **Wi-Fi** vs. **Zigbee/Thread** vs. **UTP/PoE**, batterijverbruik vs. videobandbreedte, muurdemping (`dBm`), **230V Mesh-Routers** vs. slapende batterij *End-Devices*, en `2.4 GHz` kanaalinterferentie. |
| **03** | **Logica Lab: Triggers, Condities & Timers** | [`games/logica.html`](./games/logica.html) | Verschil tussen *Trigger* (gebeurtenis) en *Conditie* (toestand), **EN / OF / NIET**-poorten, de beruchte *"stilzitten op de bank"*-bug, huisdierfilters, inloopvertraging en **hysterese** tegen klapperende motoren. |
| **04** | **Bug Jager: Chaos in het Smarthome** | [`games/debugger.html`](./games/debugger.html) | Live **MQTT / Event-Bus** analyse: oneindige feedback-loops (*disco-lamp*), vechtende klimaatregels zonder *deadband*, *"slimme lamp achter een domme wandschakelaar"* en **Local-First** vs. Cloud-afhankelijkheid. |
| **05** | **Meesterproef: De 3×25A Energie Architect** | [`games/energie.html`](./games/energie.html) | **Home Energy Management (HEMS)**, hoofdzekering bewaken (`1×35A` / `3×25A`), **P1 Dynamic Load Balancing**, dynamische & negatieve stroomprijzen, thuisbatterij, warmtepomp-buffer en **Fail-Safe (`Safe Current`)** ontwerp bij P1-signaaluitval. |
| **06** | **Ontwerpstudio: Kies Je Woning & Maak Alles Smart** | [`games/ontwerpstudio.html`](./games/ontwerpstudio.html) | **Vrije Smarthome Ontwerpstudio**: kies een **Stads-Appartement**, **Eengezinswoning**, **Vrijstaande Villa** of **Luxe Mansion**, richt elke kamer slim in met **26+ apparaten**, schakel tussen klantbudget en **Vrije Sandbox**, en test live scènes + exporteer een stuklijst. |

---

## 🚀 Direct Spelen & Gebruik in de Les

Het project is gebouwd in pure **HTML5, Vanilla CSS en Vanilla JavaScript** zonder externe frameworks of build-stappen:

1. **Via GitHub Pages (aanbevolen voor studenten):**
   Activeer in GitHub onder **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**. Studenten spelen dan direct in hun browser.
2. **Lokaal openen of via een lokale webserver:**
   Clone of download deze repository en open [`index.html`](./index.html) direct in een moderne browser, of start een lokale server:
   ```bash
   python3 -m http.server 8080
   ```

### 🎓 Voortgang & Docenten-Certificaat
- Voortgang (voltooide missies, sterren en studentnaam) wordt automatisch lokaal in de browser opgeslagen (`localStorage`).
- Elke game bevat een **📖 Spiekbriefje** met beknopte uitleg van alle relevante vakbegrippen én een nabespreking na elke behaalde missie.
- Op het centrale leerpad (`index.html`) kunnen studenten hun naam invullen en via **🎓 Voortgangsbewijs** hun behaalde rang en resultaten per game afdrukken of opslaan als PDF om in te leveren.

### 🧩 Insluiten (Embedden) in Canvas, Itslearning, CumLaude of Eigen Site
Open [`embed.html`](./embed.html) voor de interactieve **Docenten Insluitcode-Generator**, of gebruik direct:
```html
<iframe
  data-smarthome
  src="https://meuwsene-rocva.github.io/Smarthome-Builder/index.html?embed=1"
  title="Smarthome Builder — MBO College Westpoort"
  style="width:100%;height:900px;border:0;border-radius:12px;"
  allow="fullscreen"
  loading="lazy">
</iframe>
```

---

## 📁 Projectstructuur

```text
Smarthome-Builder/
├── index.html                  # Centrale startpagina, interactieve demo, voortgang & certificaat
├── embed.html                  # Docentenpagina: ELO iframe-generator met live voorbeeld & auto-hoogte
├── assets/                     # MBO College Westpoort logo & favicon
├── css/
│   └── main.css                # Tactiel hardware- & plattegrond design-systeem
├── js/
│   ├── core.js                 # Voortgangsbeheer, XP, confetti, Web Audio, postMessage & modals
│   ├── hub.js                  # Startpagina mini-simulatie, geïllustreerde leerladder & diploma
│   ├── game1-sensoren.js       # Game 01: Architectonische kamerdoorsneden & 24-uurs DIN-PLC I/O
│   ├── game2-protocollen.js    # Game 02: Blauwdruk RF-demping, muurarcering & multi-hop mesh
│   ├── game3-scenes.js         # Game 03: Live geanimeerde SVG-scènes voor alle 20 praktijkscenario's
│   ├── game3-logica.js         # Game 03: Booleaanse logica, timers & hysterese stress-tester
│   ├── game4-debugger.js       # Game 04: Live Event-Bus & 4 storingsvisualisaties
│   ├── game5-energie.js        # Game 05: HEMS energiestroom-diagram, P1 load-balancing & fail-safe
│   └── game6-ontwerpstudio.js  # Game 06: Eigen Smarthome Ontwerpstudio (Appartement t/m Mansion)
└── games/
    ├── sensoren.html           # Game 01
    ├── protocollen.html        # Game 02
    ├── logica.html             # Game 03
    ├── debugger.html           # Game 04
    ├── energie.html            # Game 05
    └── ontwerpstudio.html      # Game 06
```
