"use strict";
/* Einstellungen und Sprach-Grundgeruest.
   Neue Sprache: in I18N einen Block mit denselben Schluesseln anlegen und bei LANGS auf ready:true setzen.
   Fehlt ein Schluessel, wird der deutsche Text genommen. */
const LANGS = UI.LANGS.map(([id, name]) => ({ id, name, ready: true }));
const I18N = {
  de: {
    settings: "Einstellungen", close: "Fertig", reset: "Zurücksetzen", soon: "folgt",
    secGeneral: "Allgemein", language: "Sprache", accent: "Akzentfarbe", toTray: "Beim Schließen in den Infobereich", update: "Nach Updates suchen",
    secBoard: "Steckbrett", view3d: "3D-Ansicht", boardColor: "Brettfarbe",
    white: "Weiß", green: "Grün", dark: "Dunkel", wires: "Kabel", curved: "Aufgeräumt", straight: "Gerade",
    labels: "Beschriftungen", sound: "Summer mit Ton",
    presets: "Presets", presetName: "Name für das Preset", presetSave: "Speichern", presetDrop: "Preset löschen", cables_all: "Kabel: alle", cables_sel: "Kabel: Auswahl", cables_off: "Kabel: aus", parts: "Teile", hint3d: "Ziehen: drehen · Rechtsklick ziehen: verschieben · Mausrad: zoomen · Teile ziehen, anklicken, bedienen · Doppelklick: Kamera zurück", display: "Display", breadboard: "Steckbrett", led: "LED", button: "Taster", poti: "Poti", buzzer: "Summer", laser: "Laser", motor: "Motor", servo: "Servo",
    infoLedR: "Widerstand 220 Ω: begrenzt den Strom, damit weder die LED noch der ESP-Pin Schaden nimmt.",
    infoBaseR: "Basiswiderstand 1 kΩ: begrenzt den Strom, der vom ESP-Pin in den Transistor fließt.",
    infoTransistor: "Transistor S8050: ein elektronischer Schalter. Der ESP-Pin steuert ihn mit wenig Strom, er schaltet den größeren Strom aus 5 V.",
    infoDiode: "Freilaufdiode 1N4007: Ein Motor erzeugt beim Abschalten eine Spannungsspitze. Die Diode leitet sie ab und schützt den Transistor. Der Strich zeigt zu 5 V.",
    infoCap: "Kondensator 470 µF zwischen 5 V und GND: fängt die Stromstöße des Servos ab, sonst kann der ESP neu starten. Minus-Streifen an GND.",
    wireAll: "⚡ Verkabeln & ordnen", clear: "Brett leeren",
    hintWire: "Von einem Beinchen zu einem ESP32-Pin ziehen. Kabel anklicken entfernt es.",
    hintPin: "Jetzt auf einen ESP32-Pin ziehen oder klicken.", connected: "Verbunden.",
    hintAdc: "Tipp: Analoge Werte liest der ESP32 am besten an GPIO 32–35.",
    oneDisplay: "Es gibt schon ein Display auf dem Brett.", notWired: "nicht richtig verkabelt",
  },
};

const DEFAULTS = { lang: UI.lang, accent: "#0a84ff", view3d: true, boardColor: "white", wires: "curved", cables: "all", labels: true, sound: false };
let settings = { ...DEFAULTS };
try { settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem("dispsim-settings") || "{}") }; } catch {}
settings.lang = UI.lang;
const t = key => (I18N[settings.lang] || {})[key] ?? I18N.de[key] ?? key;

(() => {
  const style = document.createElement("style");
  style.textContent = `
    #set-open { -webkit-app-region:no-drag; margin-left:14px; padding:3px 11px; font-size:12px; }
    #set-dlg { width:380px; max-height:82vh; overflow:auto; border:1px solid var(--line); border-radius:16px; background:#242426; color:var(--fg); padding:18px; box-shadow:0 30px 80px #000b; }
    #set-dlg::backdrop { background:rgba(0,0,0,.55); backdrop-filter:blur(3px); }
    #set-dlg h2 { font-size:17px; margin:0; }
    .set-head { display:flex; align-items:center; justify-content:space-between; }
    .preset { display:flex; gap:6px; margin-top:6px; } .preset button:first-child { flex:1; text-align:left; }
    #preset-name { flex:1; min-width:0; }`;
  document.head.appendChild(style);

  const open = document.createElement("button"); open.id = "set-open";
  document.getElementById("titlebar").appendChild(open);
  if (window.simBridge?.version) document.querySelector("#titlebar > span").textContent += " · v" + window.simBridge.version.replace(/\.0$/, "");
  const dlg = document.createElement("dialog"); dlg.id = "set-dlg";
  document.body.appendChild(dlg);

  const sel = (key, options) => `<select data-set="${key}">${options.map(([v, n, off]) => `<option value="${v}" ${settings[key] === v ? "selected" : ""} ${off ? "disabled" : ""}>${n}</option>`).join("")}</select>`;
  const toggle = key => `<label class="sw"><input type="checkbox" data-set="${key}" ${settings[key] ? "checked" : ""}><i></i></label>`;
  const row = (label, ctl) => `<div class="item"><span>${t(label)}</span>${ctl}</div>`;

  const presets = () => { try { return JSON.parse(localStorage.getItem("dispsim-presets") || "{}"); } catch { return {}; } };
  const storePresets = p => { try { localStorage.setItem("dispsim-presets", JSON.stringify(p)); } catch {} };
  const esc = v => v.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function build() {
    open.textContent = "⚙ " + t("settings");
    dlg.innerHTML = `<div class="set-head"><h2>${t("settings")}</h2><button data-close title="${t("close")}">✕</button></div>
      <div class="gt">${t("secGeneral")}</div><div class="group">
        ${row("language", sel("lang", LANGS.map(l => [l.id, l.ready ? l.name : `${l.name} (${t("soon")})`, !l.ready])))}
        ${row("toTray", toggle("toTray"))}
        <div class="row"><button data-update>${t("update")}</button></div>
        <div class="row"><span>Version</span><span data-no-tr>${(window.simBridge?.version || "").replace(/\.0$/, "")}</span></div>
        ${row("accent", sel("accent", [["#0a84ff", "Blau"], ["#30d158", "Grün"], ["#ff9f0a", "Orange"], ["#bf5af2", "Lila"]]))}
      </div>
      <div class="gt">${t("secBoard")}</div><div class="group">
        ${row("view3d", toggle("view3d"))}
        ${row("boardColor", sel("boardColor", [["white", t("white")], ["green", t("green")], ["dark", t("dark")]]))}
        ${row("wires", sel("wires", [["curved", t("curved")], ["straight", t("straight")]]))}
        ${row("labels", toggle("labels"))}
        ${row("sound", toggle("sound"))}
      </div>
      <div class="gt">${t("presets")}</div>
      <div class="preset"><input type="text" id="preset-name" maxlength="30" placeholder="${t("presetName")}"><button data-save>${t("presetSave")}</button></div>
      ${Object.keys(presets()).map(n => `<div class="preset"><button data-load="${esc(n)}">${esc(n)}</button><button data-drop="${esc(n)}" title="${t("presetDrop")}">🗑</button></div>`).join("")}
      <div class="row" style="margin-top:14px"><button data-reset>${t("reset")}</button><button class="primary" data-close>${t("close")}</button></div>`;
  }
  function apply() {
    document.documentElement.style.setProperty("--acc", settings.accent);
    try { localStorage.setItem("dispsim-settings", JSON.stringify(settings)); } catch {}
    dispatchEvent(new Event("settings-changed"));
  }
  dlg.addEventListener("input", e => {
    const k = e.target.dataset.set; if (!k) return;
    settings[k] = e.target.type === "checkbox" ? e.target.checked : e.target.type === "range" ? +e.target.value : e.target.value;
    if (k === "lang") { UI.set(settings.lang); window.simBridge?.setLang(settings.lang); }
    if (k === "toTray") window.simBridge?.setTray(settings.toTray);
    apply();
  });
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.hasAttribute("data-close")) dlg.close();
    const { load, drop } = e.target.dataset;
    if (e.target.hasAttribute("data-update")) window.simBridge?.checkUpdate();
    if (e.target.hasAttribute("data-save")) {
      const name = document.getElementById("preset-name").value.trim() || `Preset ${Object.keys(presets()).length + 1}`;
      storePresets({ ...presets(), [name]: { ...settings } }); build();
    }
    if (load !== undefined && presets()[load]) { settings = { ...DEFAULTS, ...presets()[load] }; build(); apply(); }
    if (drop !== undefined) { const p = presets(); delete p[drop]; storePresets(p); build(); }
    if (e.target.hasAttribute("data-reset")) { settings = { ...DEFAULTS }; build(); apply(); }
  });
  settings.toTray = true;                                   // gespeichert wird der Wert im Hauptprozess
  window.simBridge?.getTray().then(v => { settings.toTray = v; });
  open.onclick = () => { build(); dlg.showModal(); };
  build(); apply();
})();
