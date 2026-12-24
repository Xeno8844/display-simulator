"use strict";
/* Hilfe / FAQ: Knopf oben in der Titelleiste. */
(() => {
  const FAQ = [
    ["Loslegen", [
      ["Was brauche ich?", "Für den Simulator nur diesen PC: die Display-Simulator-App und die installierte <b>Arduino IDE 2</b> (damit wird der Sketch übersetzt). Einmalig muss das Simulator-Board installiert sein: im Projektordner <code>display-sim</code> den Befehl <code>node install-ide-board.js</code> ausführen (dafür braucht es Node.js). Ein ESP32 oder Kabel sind nicht nötig."],
      ["Wie starte ich ein Programm in der App?", "<b>Sketch öffnen (.ino) …</b> anklicken oder die .ino-Datei ins Fenster ziehen. Die App übersetzt und startet sie. Beim Speichern im Editor wird automatisch neu übersetzt."],
      ["Wie geht es mit der Arduino IDE?", "<ol><li>Arduino IDE nach der Board-Installation einmal neu starten.</li><li><i>Werkzeuge → Board → Display Simulator → Display Simulator (PC)</i> wählen. Der Port bleibt leer.</li><li>Auf <b>Hochladen</b> klicken. Die App öffnet sich und zeigt das Programm.</li></ol>"],
    ]],
    ["Steckbrett", [
      ["Wie füge ich Teile hinzu?", "Reiter <b>Steckbrett</b>, dann <b>+ Teile</b>. Das Teil wird gleich verkabelt. Mit <b>Plan</b> kannst du Kabel selbst ziehen: vom Beinchen zum ESP32-Pin. Ein Klick auf ein Kabel entfernt es."],
      ["Wie bewege ich die 3D-Ansicht?", "Auf freier Fläche ziehen dreht, mit Rechtsklick (oder Umschalt) ziehen verschiebt, das Mausrad zoomt, Doppelklick stellt die Kamera zurück."],
      ["Wie bediene ich die Teile?", "Taster: gedrückt halten. Schalter und Sensoren mit An/Aus: anklicken. Poti und Sensoren mit Zahl: ziehen. Joystick: am Stick ziehen, SW ist sein Knopf. Ein Teil verschiebst du durch Ziehen, entfernst es nach Anklicken mit dem 🗑-Knopf."],
      ["Warum sitzt etwas zwischen Pin und Gerät?", "Ein ESP32-Pin liefert nur wenig Strom. LEDs brauchen einen Widerstand, stärkere Verbraucher einen Transistor, Motoren und Relais zusätzlich eine Diode. Ein Klick auf das Bauteil erklärt es."],
    ]],
    ["Grenzen", [
      ["Was wird nicht simuliert?", "WLAN, Bluetooth, Hardware-Register und echtes Timing der Bildschirmtreiber. BME280 und RFID gibt es noch nicht. <code>tone()</code> macht keinen Ton; der Summer piept nur bei <code>digitalWrite</code>."],
      ["Ist die Schaltung so auch echt richtig?", "Sie zeigt das übliche Prinzip. Vor dem echten Aufbau Spannung und Stromaufnahme deiner Teile im Datenblatt prüfen. Ein kleiner Transistor wie der S8050 reicht nicht für große Motoren, Pumpen oder LED-Streifen."],
    ]],
  ];
  const style = document.createElement("style");
  style.textContent = `
    #faq-open { -webkit-app-region:no-drag; margin-left:8px; padding:3px 11px; font-size:12px; }
    #faq-dlg { width:min(640px,92vw); max-height:84vh; padding:0; border:1px solid var(--line); border-radius:18px; background:#212127; color:var(--fg); box-shadow:0 30px 90px #000c; }
    #faq-dlg[open] { display:flex; flex-direction:column; } #faq-dlg::backdrop { background:rgba(0,0,0,.6); backdrop-filter:blur(4px); }
    #faq-head { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-bottom:1px solid var(--line); }
    #faq-head h2 { margin:0; font-size:17px; } #faq-body { overflow:auto; padding:2px 18px 18px; }
    #faq-body h3 { font-size:12px; color:var(--dim); margin:18px 0 8px; }
    #faq-body details { background:#2a2a32; border:1px solid var(--line); border-radius:12px; padding:10px 13px; margin-bottom:6px; }
    #faq-body summary { cursor:pointer; font-weight:600; } #faq-body details > div { margin-top:8px; line-height:1.55; color:#d1d1d6; }
    #faq-body code { background:#0e0e12; padding:1px 5px; border-radius:5px; user-select:text; } #faq-body ol { margin:4px 0; padding-left:20px; }`;
  document.head.appendChild(style);
  const open = document.createElement("button"); open.id = "faq-open"; open.textContent = "❓ Hilfe";
  document.getElementById("titlebar").appendChild(open);
  const dlg = document.createElement("dialog"); dlg.id = "faq-dlg"; dlg.setAttribute("data-no-tr", "");
  const render = () => dlg.innerHTML = `<div id="faq-head"><h2>${UI.tr("Hilfe & FAQ")}</h2><button data-close>✕</button></div><div id="faq-body">${(FAQ_I18N[UI.lang] || FAQ).map(([title, items]) =>
    `<h3>${title}</h3>${items.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join("")}`).join("")}</div>`;
  render(); addEventListener("lang-changed", render);
  document.body.appendChild(dlg);
  dlg.onclick = e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); };
  open.onclick = () => dlg.showModal();
})();
