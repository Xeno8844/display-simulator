"use strict";
/* Steckbrett-Baukasten: Teile-Katalog, Verkabelung, Plan-Ansicht (SVG). Die 3D-Ansicht steckt in bk3d.js.
   Nutzt aus index.html/settings.js: $, disp, DISPLAYS, pinState, bridge, simMode, simName, curPins, screen, settings, t. */
const BK = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const ESP_PINS = ["3V3", "5V", "GND", "2", "4", "5", "12", "13", "14", "15", "16", "17", "18", "19", "21", "22", "23", "25", "26", "27", "32", "33", "34", "35"];
  const ADC = ["32", "33", "34", "35"], FREE_OUT = ["13", "25", "26", "27", "14", "12", "16", "17", "2", "4", "15", "5", "18", "19", "23", "32", "33"];
  const PX = 138, PY = 40, PDY = 20;                                  // Lage der ESP-Pins
  const BOARD = { x: 200, y: 10, w: 1000, h: 700 };

  /* ---------- Controller-Boards ---------- */
  const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
  const UNO = { pins: ["5V", "3V3", "GND", ...seq(2, 13), "A0", "A1", "A2", "A3", "A4", "A5"], adc: ["A0", "A1", "A2", "A3", "A4", "A5"],
    out: ["3", "5", "6", "9", "4", "7", "8", "2", "10", "11", "12", "13", "A0", "A1", "A2", "A3"], pre: "D", long: "D" };
  const MCUS = {
    esp32: { name: "ESP32 DevKit", title: "ESP32", pins: ESP_PINS, adc: ADC, out: FREE_OUT, pre: "G", long: "GPIO " },
    uno:   { ...UNO, name: "Arduino Uno", title: "UNO" },
    nano:  { ...UNO, name: "Arduino Nano", title: "NANO" },
    pico:  { name: "Raspberry Pi Pico", title: "PICO", pins: ["3V3", "5V", "GND", ...seq(0, 22), "26", "27", "28"], adc: ["26", "27", "28"],
      out: ["2", "3", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "0", "1", "22", "16", "17", "18", "19", "20", "21"], pre: "GP", long: "GP" },
  };
  BOARDS.nano = BOARDS.uno;
  BOARDS.pico = { spi: { SCK: 18, MOSI: 19, MISO: 16, CS: 17, DC: 20, RST: 21, BL: 22 }, i2c: { SDA: 4, SCL: 5 }, epd: { SCK: 18, MOSI: 19, CS: 17, DC: 20, RST: 21, BUSY: 22 }, lcdpar: { RS: 16, E: 17, D4: 18, D5: 19, D6: 20, D7: 21 } };
  for (const id of ["nano", "pico"]) $("pin-board").add(new Option(MCUS[id].name, id));
  try { const b = localStorage.getItem("dispsim-mcu"); if (MCUS[b]) $("pin-board").value = b; } catch {}
  renderPins();
  const board = () => MCUS[$("pin-board").value] ? $("pin-board").value : "esp32";
  const mcu = () => MCUS[board()];
  const pinLabel = (pin, long) => /^\d+$/.test(pin) ? mcu()[long ? "long" : "pre"] + pin : pin;

  /* ---------- Teile-Katalog ----------  kind bestimmt Verhalten und Aussehen */
  const TYPES = {
    display: { cat: "Anzeigen", name: "Display", icon: "🖥️", kind: "display", w: 220, h: 170 },
    led:     { cat: "Licht", name: "LED rot", icon: "🔴", kind: "led", color: "#ff453a", w: 60, h: 130 },
    ledg:    { cat: "Licht", name: "LED grün", icon: "🟢", kind: "led", color: "#30d158", w: 60, h: 130 },
    ledy:    { cat: "Licht", name: "LED gelb", icon: "🟡", kind: "led", color: "#ffd60a", w: 60, h: 130 },
    ledb:    { cat: "Licht", name: "LED blau", icon: "🔵", kind: "led", color: "#0a84ff", w: 60, h: 130 },
    ledw:    { cat: "Licht", name: "LED weiß", icon: "⚪", kind: "led", color: "#f5f5f7", w: 60, h: 130 },
    rgb:     { cat: "Licht", name: "RGB-LED", icon: "🌈", kind: "rgb", legs: ["R", "G", "B", "GND"], w: 120, h: 130, desc: "3 Widerstände" },
    ampel:   { cat: "Licht", name: "Ampel", icon: "🚦", kind: "ampel", legs: ["R", "Y", "G", "GND"], w: 120, h: 160 },
    strip:   { cat: "Licht", name: "LED-Streifen 5 V", icon: "💡", kind: "drive", load: "strip", desc: "über Transistor" },
    laser:   { cat: "Licht", name: "Lasermodul", icon: "🔦", kind: "drive", load: "laser", desc: "über Transistor" },
    motor:   { cat: "Motoren & Schalter", name: "DC-Motor", icon: "⚙️", kind: "drive", load: "motor", diode: true, desc: "Transistor + Diode" },
    fan:     { cat: "Motoren & Schalter", name: "Lüfter", icon: "🌀", kind: "drive", load: "fan", diode: true, desc: "Transistor + Diode" },
    vib:     { cat: "Motoren & Schalter", name: "Vibrationsmotor", icon: "📳", kind: "drive", load: "vib", diode: true, desc: "Transistor + Diode" },
    pump:    { cat: "Motoren & Schalter", name: "Mini-Pumpe", icon: "🚰", kind: "drive", load: "pump", diode: true, desc: "Transistor + Diode" },
    relay:   { cat: "Motoren & Schalter", name: "Relais", icon: "🔌", kind: "drive", load: "relay", diode: true, desc: "Transistor + Diode" },
    servo:   { cat: "Motoren & Schalter", name: "Servomotor", icon: "🦾", kind: "servo", legs: ["SIG", "5V", "GND"], w: 140, h: 160, desc: "mit Kondensator" },
    buzzer:  { cat: "Ton", name: "Summer", icon: "🔔", kind: "drive", load: "buzzer", desc: "über Transistor" },
    button:  { cat: "Bedienen", name: "Taster", icon: "🔘", kind: "button", legs: ["S", "GND"], w: 60, h: 90 },
    switch:  { cat: "Bedienen", name: "Schalter", icon: "🎚️", kind: "digital", legs: ["OUT", "GND"], w: 80, h: 100, sw: true },
    poti:    { cat: "Bedienen", name: "Potentiometer", icon: "🎛️", kind: "analog", legs: ["VCC", "SIG", "GND"], w: 100, h: 110 },
    joystick:{ cat: "Bedienen", name: "Joystick", icon: "🕹️", kind: "joystick", legs: ["VCC", "GND", "VRx", "VRy", "SW"], w: 160, h: 130 },
    pir:     { cat: "Sensoren", name: "Bewegungsmelder", icon: "🚶", kind: "digital", legs: ["VCC", "OUT", "GND"], w: 100, h: 110 },
    touch:   { cat: "Sensoren", name: "Touch-Sensor", icon: "👆", kind: "digital", legs: ["VCC", "OUT", "GND"], w: 100, h: 110 },
    reed:    { cat: "Sensoren", name: "Magnetsensor", icon: "🧲", kind: "digital", legs: ["VCC", "OUT", "GND"], w: 100, h: 110 },
    ir:      { cat: "Sensoren", name: "Hindernissensor", icon: "🚧", kind: "digital", legs: ["VCC", "OUT", "GND"], w: 100, h: 110 },
    ldr:     { cat: "Sensoren", name: "Lichtsensor", icon: "☀️", kind: "analog", legs: ["VCC", "SIG", "GND"], w: 100, h: 110 },
    ntc:     { cat: "Sensoren", name: "Temperatursensor (NTC)", icon: "🌡️", kind: "analog", legs: ["VCC", "SIG", "GND"], w: 100, h: 110 },
    soil:    { cat: "Sensoren", name: "Bodenfeuchte", icon: "🌱", kind: "analog", legs: ["VCC", "SIG", "GND"], w: 100, h: 110 },
    gas:     { cat: "Sensoren", name: "Gassensor (MQ-2)", icon: "💨", kind: "analog", legs: ["VCC", "SIG", "GND"], w: 100, h: 110 },
    sonar:   { cat: "Sensoren", name: "Ultraschall HC-SR04", icon: "📏", kind: "sonar", legs: ["5V", "TRIG", "ECHO", "GND"], w: 140, h: 120, desc: "Echo über Spannungsteiler" },
    dht:     { cat: "Sensoren", name: "DHT11 / DHT22", icon: "💧", kind: "dht", legs: ["VCC", "DATA", "GND"], w: 120, h: 120 },
    bme280:  { cat: "Sensoren", name: "BME280", icon: "🌦️", kind: "bme", legs: ["VCC", "GND", "SDA", "SCL"], w: 140, h: 120, desc: "Temperatur, Feuchte, Luftdruck (I2C)" },
    rfid:    { cat: "Sensoren", name: "RFID RC522", icon: "📡", kind: "rfid", legs: ["VCC", "GND", "RST", "MISO", "MOSI", "SCK", "SS"], w: 220, h: 150, desc: "zwei Karten zum Antippen" },
  };
  for (const d of Object.values(TYPES)) {
    if (d.kind === "drive") Object.assign(d, { legs: ["SIG", "5V", "GND"], w: 140, h: 180 });
    if (d.kind === "led") d.legs = ["+", "−"];
  }
  const LATER = [["🍓", "Raspberry Pi Pico"]];
  // Sensoren mit eigener Einheit: die Regler gehen wie beim Poti von 0 bis 4095
  const reading = p => ({ cm: Math.round(2 + p.val / 4095 * 398), temp: Math.round((p.val / 4095 * 80 - 20) * 10) / 10, hum: Math.round(p.val2 / 4095 * 100) });
  const start = kind => kind === "analog" || kind === "joystick" ? [2048, 2048] : kind === "sonar" ? [288, 0] : kind === "dht" || kind === "bme" ? [2150, 2048] : [0, 0];   // 30 cm, 22 °C, 50 %
  const legsOf = type => type === "display" ? ["VCC", "GND", ...Object.keys(curPins().v)] : TYPES[type].legs;
  const nameOf = type => type === "display" ? t("display") : TYPES[type].name;

  let parts = [];
  try { parts = JSON.parse(localStorage.getItem("dispsim-bk") || "[]").filter(p => TYPES[p.type]); } catch {}
  let nextId = parts.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  let pending = null, mouse = null, drag = null, active = false, lastProg = "", lastDisp = "";
  const save = () => { try { localStorage.setItem("dispsim-bk", JSON.stringify(parts)); } catch {} };

  /* ---------- Display-Teil: Form wie vorne, Groesse nach Zoll ---------- */
  const INCH = { lcd1602: 2.6, lcd2004: 3.7, pcd8544: 1.6 };
  function sizeDisplay() {
    const T = TYPES.display, W = screen.width || disp.w, H = screen.height || disp.h;
    const m = /(\d+(?:\.\d+)?)"/.exec(`${disp.name} ${disp.info || ""}`);
    const k = Math.min(370, Math.max(140, 100 + (m ? +m[1] : INCH[disp.id] || 2) * 55)) / (disp.round ? Math.max(W, H) : Math.hypot(W, H));   // Diagonale bzw. Durchmesser auf dem Brett
    const sw = Math.round(W * k), sh = Math.round(H * k), w = Math.max(200, legsOf("display").length * 30, Math.ceil((sw + 40) / 10) * 10), h = Math.ceil((sh + (disp.round ? 90 : 68)) / 10) * 10;
    const changed = w !== T.w || h !== T.h || sw !== T.sw || sh !== T.sh;
    Object.assign(T, { w, h, sw, sh });
    return changed;
  }
  function fitDisplay() {                                            // nach Display-Wechsel: nichts darf sich ueberlappen
    if (!sizeDisplay()) return;
    const d = parts.find(p => p.type === "display");
    if (!d) return;
    move(d, d.x, d.y);
    const hit = q => q !== d && d.x < q.x + TYPES[q.type].w && q.x < d.x + TYPES.display.w && d.y < q.y + TYPES[q.type].h && q.y < d.y + TYPES.display.h;
    if (parts.some(hit)) { arrange(); if (use3d()) BK3D.fit(); }
    save();
  }

  /* ---------- Pegel und Kabel ---------- */
  const ANALOG = { A0: 36, A1: 37, A2: 38, A3: 39, A4: 32, A5: 33 };   // so nummeriert der Simulator die A-Pins
  const gpio = pin => /^\d+$/.test(pin || "") ? +pin : ANALOG[pin] ?? null;
  const stateOf = n => n === null ? null : (pinState[n] || pinState[100 + n] || null);
  const level = pin => pin === "3V3" || pin === "5V" ? 1 : (s => s ? (s.mode === 4 ? s.val / 255 : s.val ? 1 : 0) : 0)(stateOf(gpio(pin)));
  const powered = p => p.wires.GND === "GND" && p.wires["5V"] === "5V" ? level(p.wires.SIG) : 0;
  const ledOn = (p, leg) => p.wires[leg === "+" ? "−" : "GND"] === "GND" ? level(p.wires[leg]) : 0;
  const used = () => new Set(parts.flatMap(p => Object.values(p.wires)));
  const legPos = (p, leg) => { const legs = legsOf(p.type), T = TYPES[p.type]; return { x: p.x + T.w * (legs.indexOf(leg) + 1) / (legs.length + 1), y: p.y + T.h }; };
  const pinPos = pin => ({ x: PX, y: PY + mcu().pins.indexOf(pin) * Math.min(PDY, 480 / (mcu().pins.length - 1)) });
  const wireColor = pin => pin === "GND" ? "#8e8e93" : pin === "3V3" || pin === "5V" ? "#ff453a"
    : ["#0a84ff", "#30d158", "#ff9f0a", "#bf5af2", "#ffd60a", "#64d2ff"][mcu().pins.indexOf(pin) % 6];

  function autoWire(list = parts) {
    let full = false;
    for (const p of list) for (const leg of legsOf(p.type)) {
      if (p.wires[leg] !== undefined) continue;
      const kind = TYPES[p.type].kind;
      let pin;
      if (p.type === "display" && leg !== "VCC" && leg !== "GND") pin = String(curPins().v[leg]);
      else if (kind === "bme" && (leg === "SDA" || leg === "SCL")) pin = String(BOARDS[board()].i2c[leg]);
      else if (kind === "rfid" && ["SCK", "MOSI", "MISO"].includes(leg)) pin = String(BOARDS[board()].spi[leg]);
      else if (leg === "VCC") pin = "3V3";
      else if (leg === "5V") pin = "5V";
      else if (leg === "GND" || leg === "−") pin = "GND";
      else if (leg === "VRx" || leg === "VRy" || (leg === "SIG" && kind === "analog")) pin = mcu().adc.find(x => !used().has(x));
      else pin = mcu().out.find(x => !used().has(x));
      if (mcu().pins.includes(pin)) p.wires[leg] = pin; else full = true;
    }
    if (full) say("Kein freier Pin mehr für alle Beinchen. Entferne ein Teil oder verkable es im Plan selbst.");
    save();
  }
  function displayOk(p) {
    const w = p.wires, v = curPins().v;
    return (w.VCC === "3V3" || w.VCC === "5V") && w.GND === "GND" && Object.entries(v).every(([n, val]) => w[n] === String(val));
  }
  function missing(p) {
    const v = curPins().v, miss = legsOf("display").filter(l => l === "VCC" ? !/^(3V3|5V)$/.test(p.wires[l] || "") : l === "GND" ? p.wires[l] !== "GND" : p.wires[l] !== String(v[l]));
    return miss.map(l => l === "VCC" ? "VCC→3V3" : l === "GND" ? "GND→GND" : `${l}→${v[l]}`).join("  ");
  }

  /* ---------- Eingaben ans Programm ---------- */
  function send(line) { if (bridge && simMode) bridge.sendInput(line); }
  function press(p, down) {                                          // Taster
    p.val = down ? 1 : 0;
    const n = gpio(p.wires.S), other = p.wires.GND;
    if (n !== null && other) { const hi = /^(3V3|5V)$/.test(other); send(`p,${n},${down === hi ? 1 : 0}`); }
  }
  function sendValue(p) {                                            // Sensoren, Schalter, Poti, Joystick
    const k = TYPES[p.type].kind, w = p.wires;
    if (w.GND !== "GND") return;
    const adc = v => board() === "esp32" ? v : v >> 2;              // ESP32 misst 0-4095, Uno/Nano/Pico 0-1023
    if (k === "bme" && w.VCC && w.SDA && w.SCL) { const r = reading(p); send(`e,${Math.round(r.temp * 10)},${r.hum * 10},10132`); }
    if (k === "analog" && w.VCC && gpio(w.SIG) !== null) send(`a,${gpio(w.SIG)},${adc(p.val)}`);
    if (k === "digital" && gpio(w.OUT) !== null) send(`p,${gpio(w.OUT)},${TYPES[p.type].sw ? (p.val ? 0 : 1) : (p.val ? 1 : 0)}`);
    if (k === "sonar" && w["5V"] && gpio(w.ECHO) !== null) send(`u,${gpio(w.ECHO)},${reading(p).cm * 58}`);
    if (k === "dht" && w.VCC && gpio(w.DATA) !== null) { const r = reading(p); send(`h,${gpio(w.DATA)},${Math.round(r.temp * 10)},${r.hum * 10}`); }
    if (k === "joystick" && w.VCC) { if (gpio(w.VRx) !== null) send(`a,${gpio(w.VRx)},${adc(p.val)}`); if (gpio(w.VRy) !== null) send(`a,${gpio(w.VRy)},${adc(p.val2)}`); }
  }
  function holdCard(p, n) {                                          // RFID: Karte kurz an den Leser halten
    const w = p.wires;
    p.val = n; setTimeout(() => { p.val = 0; }, 700);
    if (w.VCC && w.GND === "GND" && gpio(w.SS) !== null) send(`r,${n}`);
  }
  function joyPress(p, down) { p.sw = down ? 1 : 0; const n = gpio(p.wires.SW); if (n !== null && p.wires.GND === "GND") send(`p,${n},${down ? 0 : 1}`); }
  const setValue = (p, v, v2) => { p.val = Math.round(Math.min(4095, Math.max(0, v))); if (v2 !== undefined) p.val2 = Math.round(Math.min(4095, Math.max(0, v2))); sendValue(p); };
  const toggle = p => { p.val = p.val ? 0 : 1; sendValue(p); save(); };

  /* ---------- Oberflaeche ---------- */
  const style = document.createElement("style");
  style.textContent = `
    #bk-switch,#bk-view-switch { display:flex; gap:2px; padding:2px; background:var(--card); border-radius:9px; }
    #bk-switch button,#bk-view-switch button { background:transparent; color:var(--dim); padding:5px 16px; box-shadow:none; }
    #bk-switch button.on,#bk-view-switch button.on { background:#636366; color:#fff; }
    #bk { width:100%; flex:1; min-height:0; display:flex; flex-direction:column; gap:8px; } #bk[hidden] { display:none; }
    #bk-bar { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; align-items:center; }
    #bk-bar button { font-size:12px; padding:6px 13px; }
    #bk-view { flex:1; min-height:0; position:relative; }
    #bk-svg { position:absolute; inset:0; width:100%; height:100%; touch-action:none; user-select:none; }
    #bk-svg text { font:10px "Segoe UI",sans-serif; fill:#d1d1d6; pointer-events:none; }
    #bk-svg .body { cursor:grab; } #bk-svg .pin, #bk-svg .leg { cursor:crosshair; }
    #bk-svg .wire { fill:none; stroke-width:3; stroke-linecap:round; cursor:pointer; } #bk-svg .wire:hover { stroke-width:6; }
    #bk-hint { color:var(--fg); font-size:12.5px; line-height:1.4; text-align:center; min-height:36px; padding:0 8px; }
    #stage.bk-on #bezel { position:absolute; left:-10000px; }
    #cat-dlg { width:min(720px,92vw); height:min(620px,86vh); border:1px solid var(--line); border-radius:18px; background:#212127; color:var(--fg); padding:0; box-shadow:0 30px 90px #000c; }
    #cat-dlg[open] { display:flex; flex-direction:column; } #cat-dlg::backdrop { background:rgba(0,0,0,.6); backdrop-filter:blur(4px); }
    #cat-head { display:flex; gap:10px; padding:14px 16px; border-bottom:1px solid var(--line); align-items:center; }
    #cat-head h2 { font-size:17px; margin:0; } #cat-search { flex:1; }
    #cat-body { overflow:auto; padding:4px 16px 18px; } #cat-body h3 { font-size:12px; color:var(--dim); margin:16px 0 8px; }
    .cat-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; }
    .cat-item { display:flex; flex-direction:column; align-items:center; gap:4px; padding:12px 8px; background:#2a2a32; border:1px solid var(--line); text-align:center; }
    .cat-item:hover { border-color:var(--acc); } .cat-item b { font-size:12.5px; font-weight:600; } .cat-item small { color:var(--dim); font-size:11px; }
    .cat-item i { font-style:normal; font-size:26px; } .cat-item img { width:100%; aspect-ratio:3/2; pointer-events:none; } .cat-item [data-drop-disp] { color:var(--red); } .cat-item:disabled { opacity:.4; cursor:default; }`;
  document.head.appendChild(style);

  const stage = $("stage");
  const sw = document.createElement("div"); sw.id = "bk-switch";
  sw.innerHTML = `<button class="on" data-v="0"></button><button data-v="1"></button>`;
  stage.prepend(sw);
  const bk = document.createElement("div"); bk.id = "bk"; bk.hidden = true;
  bk.innerHTML = `<div id="bk-bar"><button data-cmd="add" class="primary"></button><select id="bk-board" title="Controller">${Object.entries(MCUS).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join("")}</select>
      <div id="bk-view-switch"><button data-view="1">3D</button><button data-view="0">Plan</button></div>
      <button data-cmd="cables"></button><button data-cmd="auto"></button><button data-cmd="clear"></button></div>
    <div id="bk-view"><svg id="bk-svg" viewBox="0 0 1210 720"></svg></div><div id="bk-hint"></div>`;
  stage.insertBefore(bk, $("status"));
  const svg = $("bk-svg"), hint = $("bk-hint");
  function say(msg) { hint.textContent = msg; }

  $("bk-board").value = board();
  $("bk-board").onchange = e => { $("pin-board").value = e.target.value; $("pin-board").onchange(); };
  function boardChanged() {
    try { localStorage.setItem("dispsim-mcu", board()); } catch {}
    $("bk-board").value = board();
    for (const p of parts) p.wires = {};
    autoWire(); refresh();
  }
  const oldBoardChange = $("pin-board").onchange;
  $("pin-board").onchange = e => { if (oldBoardChange) oldBoardChange(e); boardChanged(); };

  const dlg = document.createElement("dialog"); dlg.id = "cat-dlg";
  dlg.innerHTML = `<div id="cat-head"><h2>Teile</h2><input type="text" id="cat-search" placeholder="Suchen …"><button data-close>✕</button></div><div id="cat-body"></div>`;
  document.body.appendChild(dlg);
  function fillCatalog() {
    const q = $("cat-search").value.trim().toLowerCase(), hit = s => (s + " " + UI.tr(s)).toLowerCase().includes(q);
    const picture = (attr, icon) => { const m = /data-(add|disp)="([^"]+)"/.exec(attr); return m && window.BK3D && BK3D.ok ? `<img alt="" src="${BK3D.thumb(m[2], m[1] === "disp")}">` : `<i>${icon}</i>`; };
    const card = (attr, icon, name, desc, off) => `<button class="cat-item" ${attr} ${off ? "disabled" : ""}>${picture(attr, icon)}<b>${name}</b><small>${desc || ""}</small></button>`;
    const section = (title, cards) => cards.length ? `<h3>${title}</h3><div class="cat-grid">${cards.join("")}</div>` : "";
    let html = section("Displays", DISPLAYS.filter(d => d.id !== "custom" && (hit(d.name) || hit("display"))).map(d => card(`data-disp="${d.id}"`, "🖥️", d.name, d.id.startsWith("my-") ? `<span data-drop-disp="${d.id}">🗑 löschen</span>` : "Display"))
      .concat(hit("eigenes display") ? [card("data-new-disp", "➕", "Eigenes Display", "Größe und Technik wählen")] : []));
    const cats = {};
    for (const [k, d] of Object.entries(TYPES)) if (k !== "display" && (hit(d.name) || hit(d.cat))) (cats[d.cat] = cats[d.cat] || []).push(card(`data-add="${k}"`, d.icon, d.name, d.desc));
    for (const c in cats) html += section(c, cats[c]);
    html += section("Noch ohne Simulation", LATER.filter(l => hit(l[1])).map(l => card("", l[0], l[1], "folgt", true)));
    $("cat-body").innerHTML = html || "<h3>Nichts gefunden</h3>";
  }
  $("cat-search").oninput = fillCatalog;
  dlg.onclick = e => {
    if (e.target === dlg || e.target.closest("[data-close]")) return dlg.close();
    const drop = e.target.dataset.dropDisp;
    if (drop) { MYDISP.remove(drop); fillCatalog(); return; }
    const item = e.target.closest(".cat-item"); if (!item) return;
    if (item.hasAttribute("data-new-disp")) { dlg.close(); MYDISP.open(useInBoard); return; }
    if (item.dataset.disp) useInBoard(item.dataset.disp);
    else { const p = add(item.dataset.add); if (p) autoWire([p]); }
    dlg.close(); draw();
  };
  function useInBoard(id) {
    $("sel-display").value = id; $("sel-display").onchange();
    let d = parts.find(p => p.type === "display");
    if (!d) d = add("display"); else d.wires = {};
    if (d) autoWire([d]);
    lastDisp = disp.id; draw();
  }

  const use3d = () => settings.view3d && window.BK3D && BK3D.ok;
  function refresh() {
    const on3d = !!use3d();
    svg.style.display = on3d ? "none" : "";
    if (window.BK3D) BK3D.show(active && on3d);
    [...$("bk-view-switch").children].forEach(b => b.classList.toggle("on", (b.dataset.view === "1") === on3d));
    const label = (q, text) => { document.querySelector(q).textContent = text; };
    label('[data-cmd="cables"]', t("cables_" + (settings.cables || "all"))); document.querySelector('[data-cmd="cables"]').style.display = on3d ? "" : "none";
    label('[data-cmd="add"]', "+ " + t("parts")); label('[data-cmd="auto"]', t("wireAll")); label('[data-cmd="clear"]', t("clear"));
    label('#bk-switch [data-v="0"]', t("display")); label('#bk-switch [data-v="1"]', t("breadboard"));
    if (active) say(t(on3d ? "hint3d" : "hintWire"));
    draw();
  }
  sw.onclick = e => {
    const v = e.target.dataset.v; if (v === undefined) return;
    active = v === "1";
    [...sw.children].forEach(b => b.classList.toggle("on", b.dataset.v === v));
    bk.hidden = !active; stage.classList.toggle("bk-on", active);
    if (active && !parts.length) { add("display"); autoWire(); }
    refresh();
  };
  $("bk-bar").onclick = e => {
    const { cmd, view } = e.target.dataset;
    if (view !== undefined) { settings.view3d = view === "1"; try { localStorage.setItem("dispsim-settings", JSON.stringify(settings)); } catch {} refresh(); }
    if (cmd === "cables") { settings.cables = { all: "sel", sel: "off", off: "all" }[settings.cables || "all"]; try { localStorage.setItem("dispsim-settings", JSON.stringify(settings)); } catch {} refresh(); }
    if (cmd === "add") { $("cat-search").value = ""; fillCatalog(); dlg.showModal(); }
    if (cmd === "auto") { for (const p of parts) for (const leg in p.wires) if (!legsOf(p.type).includes(leg)) delete p.wires[leg]; autoWire(); arrange(); if (use3d()) BK3D.fit(); }
    if (cmd === "clear") { parts = []; pending = null; }
    save(); draw();
  };

  /* ---------- Bauteile ---------- */
  function add(type) {
    if (type === "display" && parts.some(p => p.type === "display")) { say(t("oneDisplay")); return null; }
    if (type === "display") sizeDisplay();
    const T = TYPES[type];
    const free = (x, y) => parts.every(q => x + T.w + 20 <= q.x || q.x + TYPES[q.type].w + 20 <= x || y + T.h + 40 <= q.y || q.y + TYPES[q.type].h + 40 <= y);
    let pos = type === "display" && free(320, 40) ? { x: 320, y: 40 } : null;
    for (let y = 40; !pos && y <= BOARD.y + BOARD.h - T.h - 40; y += 20) for (let x = 240; !pos && x <= BOARD.x + BOARD.w - T.w - 20; x += 20) if (free(x, y)) pos = { x, y };
    if (!pos) { say("Das Brett ist voll. Entferne erst ein Teil."); return null; }
    const [val, val2] = start(T.kind);
    const p = { id: nextId++, type, ...pos, wires: {}, val, val2 };
    parts.push(p); save();
    return p;
  }
  /* ---------- Beispiel laden / altes Brett zurueck ---------- */
  function setParts(list) { parts = list; pending = null; save(); draw(); if (window.BK3D) BK3D.fit(); refresh(); }
  function load(list) {
    const old = JSON.stringify({ mcu: $("bk-board").value, parts });
    $("bk-board").value = "esp32"; $("bk-board").onchange({ target: $("bk-board") });
    parts = []; pending = null;
    for (const [type, wires] of list) { const p = add(type); if (p) Object.assign(p.wires, wires); }
    autoWire(); arrange(); lastDisp = disp.id; setParts(parts);
    return old;
  }
  function restore(old) {
    if (!old) return;
    const o = JSON.parse(old);
    $("bk-board").value = o.mcu; $("bk-board").onchange({ target: $("bk-board") });
    setParts(o.parts);
  }
  function arrange() {                                               // in Reihen ordnen, Beinchen je Reihe auf gleicher Hoehe
    const rows = [[]]; let x = 250;
    for (const p of [...parts].sort((a, b) => (a.type !== "display") - (b.type !== "display") || TYPES[b.type].h - TYPES[a.type].h)) {
      const w = TYPES[p.type].w;
      if (x + w > BOARD.x + BOARD.w - 10 && rows.at(-1).length) { rows.push([]); x = 250; }
      p.x = Math.round(x / 10) * 10; x += w + 30; rows.at(-1).push(p);
    }
    let y = 30;
    for (const row of rows) { const h = Math.max(0, ...row.map(p => TYPES[p.type].h)); for (const p of row) p.y = Math.min(BOARD.y + BOARD.h - TYPES[p.type].h - 20, y + h - TYPES[p.type].h); y += h + 50; }
  }
  function remove(p) { parts = parts.filter(q => q !== p); pending = null; save(); draw(); }
  function move(p, x, y) {
    const T = TYPES[p.type];
    p.x = Math.min(BOARD.x + BOARD.w - T.w, Math.max(BOARD.x, Math.round(x / 20) * 20));
    p.y = Math.min(BOARD.y + BOARD.h - T.h - 20, Math.max(20, Math.round(y / 20) * 20));
  }

  /* ---------- Plan-Ansicht ---------- */
  function el(tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e); return e;
  }
  const curve = (a, b) => settings.wires === "straight" ? `M${a.x},${a.y} L${b.x},${b.y}` : `M${a.x},${a.y} C${a.x + (b.x < a.x ? 60 : 30)},${a.y} ${b.x},${b.y + 60} ${b.x},${b.y}`;
  const boardColors = () => ({ white: ["#e9e6dc", "#aaa595", "#9a968a"], green: ["#1f6b45", "#12402a", "#0c2a1b"], dark: ["#3a3a3f", "#1d1d20", "#141416"] })[settings.boardColor];

  function draw() {
    if (!active || use3d()) return;
    svg.textContent = "";
    const [top, , hole] = boardColors();
    el("rect", { x: BOARD.x, y: BOARD.y, width: BOARD.w, height: BOARD.h, rx: 14, fill: top }, svg);
    for (const [y, c] of [[20, "#d33"], [BOARD.y + BOARD.h - 10, "#36c"]]) el("rect", { x: BOARD.x + 14, y, width: BOARD.w - 28, height: 2, fill: c }, svg);
    let holes = "";
    for (let x = 220; x <= BOARD.x + BOARD.w - 20; x += 20) for (let y = 40; y <= BOARD.y + BOARD.h - 30; y += 20) holes += `M${x - 2},${y - 2}h4v4h-4z`;
    el("path", { d: holes, fill: hole }, svg);
    el("rect", { x: 14, y: 16, width: 130, height: 508, rx: 10, fill: { esp32: "#14301f", uno: "#0d4f66", nano: "#123a70", pico: "#1f6b3a" }[board()], stroke: "#ffffff33" }, svg);
    el("text", { x: 70, y: 30, "text-anchor": "middle", style: "font-weight:700;font-size:12px;fill:#7ee0a0" }, svg, mcu().title);
    const taken = used();
    mcu().pins.forEach(pin => {
      const { x, y } = pinPos(pin), hot = gpio(pin) !== null && level(pin) > 0;
      el("circle", { cx: x, cy: y, r: 6, class: "pin", "data-pin": pin, fill: hot ? "#30d158" : taken.has(pin) ? "#ffd60a" : "#c7c7cc", stroke: "#000" }, svg);
      el("text", { x: x - 12, y: y + 3.5, "text-anchor": "end" }, svg, pinLabel(pin, true));
    });
    parts.forEach(drawPart);
    for (const p of parts) for (const [leg, pin] of Object.entries(p.wires)) {
      if (!legsOf(p.type).includes(leg)) continue;
      el("path", { d: curve(pinPos(pin), legPos(p, leg)), class: "wire", stroke: wireColor(pin), "data-wire": p.id, "data-leg": leg }, svg);
    }
    if (pending && mouse) el("path", { d: curve(mouse, legPos(pending.p, pending.leg)), stroke: "#0a84ff", "stroke-width": 2, "stroke-dasharray": "6 4", fill: "none", "pointer-events": "none" }, svg);
  }

  const INFO_OF = p => TYPES[p.type].kind === "drive" ? ["infoBaseR", "infoTransistor", ...(TYPES[p.type].diode ? ["infoDiode"] : [])]
    : TYPES[p.type].kind === "servo" ? ["infoCap"] : ["led", "rgb", "ampel"].includes(TYPES[p.type].kind) ? ["infoLedR"] : [];

  function drawPart(p) {                                              // Plan-Ansicht: schlichte Kaertchen
    const T = TYPES[p.type], g = el("g", {}, svg), w = p.wires, cx = p.x + T.w / 2;
    el("rect", { x: p.x, y: p.y, width: T.w, height: T.h - 22, rx: 10, fill: p.type === "display" ? "#12406e" : "#242b3a", stroke: "#4a5a7a", class: "body", "data-part": p.id }, g);
    const text = (y, s, size = 11) => el("text", { x: cx, y, "text-anchor": "middle", style: `font-size:${size}px` }, g, s);
    if (p.type === "display") {
      const bw = T.sw, bh = T.sh, bx = cx - bw / 2, by = p.y + 10 + (T.h - 52 - bh) / 2;
      el("rect", { x: bx, y: by, width: bw, height: bh, rx: disp.round ? bw / 2 : 0, fill: "#000", class: "body", "data-part": p.id }, g);
      if (displayOk(p) && screen.width) {
        el("image", { x: bx, y: by, width: bw, height: bh, preserveAspectRatio: "none", href: screen.toDataURL(), "pointer-events": "none", style: `image-rendering:pixelated${disp.round ? ";clip-path:circle(50%)" : ""}` }, g);
      } else { text(by + bh / 2, t("notWired")); text(by + bh / 2 + 16, missing(p), 9); }
      text(p.y + T.h - 28, disp.name);
    } else {
      el("text", { x: cx, y: p.y + 38, "text-anchor": "middle", style: "font-size:24px" }, g, T.icon);
      text(p.y + 56, T.name, T.w < 90 ? 8 : 10);
      if (T.kind === "analog") { text(p.y + 74, p.val); el("rect", { x: p.x + 8, y: p.y + 4, width: T.w - 16, height: 46, fill: "transparent", "data-turn": p.id, style: "cursor:pointer" }, g); }
      if (T.kind === "sonar") { text(p.y + 74, reading(p).cm + " cm"); el("rect", { x: p.x + 8, y: p.y + 4, width: T.w - 16, height: 46, fill: "transparent", "data-turn": p.id, style: "cursor:pointer" }, g); }
      if (T.kind === "rfid") for (const [n, x, fill] of [[1, cx - 44, "#0a84ff"], [2, cx + 8, "#f5f5f7"]])
        el("rect", { x, y: p.y + 68, width: 36, height: 26, rx: 4, fill, stroke: p.val === n ? "#30d158" : "#0006", "stroke-width": p.val === n ? 4 : 1, "data-card": n, "data-id": p.id, style: "cursor:pointer" }, g);
      if (T.kind === "dht" || T.kind === "bme") { const r = reading(p); text(p.y + 74, `${r.temp} °C · ${r.hum} %`);   // links ziehen: Temperatur, rechts: Feuchte
        for (const [attr, x] of [["data-turn", p.x + 8], ["data-turn2", cx]]) el("rect", { x, y: p.y + 4, width: T.w / 2 - 8, height: 46, fill: "transparent", [attr]: p.id, style: "cursor:pointer" }, g); }
      if (T.kind === "button") el("circle", { cx, cy: p.y + 30, r: 20, fill: p.val ? "#0a84ff55" : "transparent", "data-press": p.id, style: "cursor:pointer" }, g);
      if (T.kind === "digital") { text(p.y + 74, p.val ? "● aktiv" : "○ aus"); el("rect", { x: p.x + 8, y: p.y + 4, width: T.w - 16, height: 46, fill: "transparent", "data-toggle": p.id, style: "cursor:pointer" }, g); }
      const on = T.kind === "led" ? ledOn(p, "+") : T.kind === "drive" ? powered(p) : Math.max(0, ...["R", "Y", "G", "B"].map(l => w[l] ? ledOn(p, l) : 0));
      if (on) el("circle", { cx: p.x + 12, cy: p.y + 12, r: 6, fill: T.color || "#ffd60a" }, g);
      INFO_OF(p).forEach((key, i) => el("text", { x: p.x + 12 + i * 20, y: p.y + T.h - 30, style: "font-size:13px;pointer-events:auto;cursor:help", "data-info": key }, g, "ⓘ"));
    }
    for (const leg of legsOf(p.type)) {
      const { x, y } = legPos(p, leg);
      el("line", { x1: x, y1: y - 22, x2: x, y2: y, stroke: "#8e8e93", "stroke-width": 2 }, g);
      el("circle", { cx: x, cy: y, r: 6, class: "leg", "data-id": p.id, "data-leg": leg, fill: w[leg] ? "#ffd60a" : "#f5f5f7", stroke: "#000" }, g);
      if (settings.labels) el("text", { x, y: y + 16, "text-anchor": "middle", style: `fill:${settings.boardColor === "white" ? "#1c1c1e" : "#f5f5f7"};font-size:9px;font-weight:600` }, g, leg);
    }
    el("text", { x: p.x + T.w - 2, y: p.y + 4, style: "font-size:14px;fill:#ff453a;pointer-events:auto;cursor:pointer", "data-del": p.id }, g, "✕");
  }

  const point = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x: q.x, y: q.y }; };
  const byId = id => parts.find(p => p.id === +id);
  svg.addEventListener("pointerdown", e => {
    const d = e.target.dataset, m = point(e);
    svg.setPointerCapture(e.pointerId);
    if (d.del) remove(byId(d.del));
    else if (d.wire) { delete byId(d.wire).wires[d.leg]; save(); }
    else if (d.info) say(t(d.info));
    else if (d.card) holdCard(byId(d.id), +d.card);
    else if (d.press) { const p = byId(d.press); press(p, true); drag = { press: p }; }
    else if (d.toggle) toggle(byId(d.toggle));
    else if (d.turn) { const p = byId(d.turn); drag = { turn: p, y: m.y, v: p.val }; }
    else if (d.turn2) { const p = byId(d.turn2); drag = { turn: p, y: m.y, v: p.val2, second: true }; }
    else if (d.leg) { pending = { p: byId(d.id), leg: d.leg }; mouse = m; say(t("hintPin")); }
    else if (d.pin && pending) connect(d.pin);
    else if (d.part) { const p = byId(d.part); drag = { move: p, dx: m.x - p.x, dy: m.y - p.y }; }
    else pending = null;
    draw();
  });
  svg.addEventListener("pointermove", e => {
    mouse = point(e);
    if (drag && drag.move) move(drag.move, mouse.x - drag.dx, mouse.y - drag.dy);
    if (drag && drag.turn) { const v = drag.v + (drag.y - mouse.y) * 30; if (drag.second) setValue(drag.turn, drag.turn.val, v); else setValue(drag.turn, v); }
    if (drag || pending) draw();
  });
  svg.addEventListener("pointerup", e => {
    if (drag && drag.press) press(drag.press, false);
    drag = null;
    if (pending) { const hit = document.elementFromPoint(e.clientX, e.clientY); if (hit && hit.dataset.pin) connect(hit.dataset.pin); }
    save(); draw();
  });
  function connect(pin) {
    pending.p.wires[pending.leg] = pin;
    const analog = ["analog", "joystick"].includes(TYPES[pending.p.type].kind) && /^(SIG|VRx|VRy)$/.test(pending.leg);
    say(t(analog && !mcu().adc.includes(pin) ? "hintAdc" : "connected"));
    pending = null; save();
  }

  let audio = null, osc = null;
  function beep(freq) {
    if (freq && !osc) { audio = audio || new AudioContext(); osc = audio.createOscillator(); const g = audio.createGain(); g.gain.value = 0.05; osc.type = "square"; osc.connect(g).connect(audio.destination); osc.start(); }
    if (freq && osc) osc.frequency.value = freq;
    if (!freq && osc) { osc.stop(); osc = null; }
  }
  addEventListener("settings-changed", refresh);
  setTimeout(refresh, 0);                                            // Beschriftungen, sobald auch bk3d.js geladen ist

  setInterval(() => {
    fitDisplay();
    const prog = simMode ? simName : "";
    if (prog !== lastProg) { lastProg = prog; if (prog) setTimeout(() => parts.forEach(sendValue), 600); }
    if (lastDisp && lastDisp !== disp.id) {                           // anderes Display: dessen Kabel neu legen
      const d = parts.find(p => p.type === "display");
      if (d && Object.keys(d.wires).length) { d.wires = {}; autoWire([d]); }
    }
    lastDisp = disp.id;
    beep(settings.sound && simMode && (window.simTone || parts.some(p => TYPES[p.type].load === "buzzer" && powered(p) > 0)) ? window.simTone || 880 : 0);
    if (active && !drag && !pending) draw();
  }, 100);

  return { reading, start, TYPES, BOARD, board, mcu, pinLabel, pins: () => mcu().pins, parts: () => parts, legsOf, legPos, pinPos, wireColor, boardColors, level, gpio, powered, ledOn, displayOk, nameOf,
    press, holdCard, joyPress, toggle, setValue, move, remove, save, say, refresh, load, restore };
})();
