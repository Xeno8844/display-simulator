"use strict";
/* Eigene Displays: Groesse und Technik selbst festlegen. Nutzt DISPLAYS, $, BK. */
const MYDISP = (() => {
  const TECH = {
    oled:  { name: "OLED (einfarbig)", type: "mono" },
    coled: { name: "OLED (farbig)", type: "color" },
    ips:   { name: "IPS (Farbe)", type: "color" },
    tft:   { name: "TFT / TN (Farbe)", type: "color" },
    lcd:   { name: "LCD grün (einfarbig)", type: "mono", tint: "#1b2a12", bgc: "#9bb58a" },
    epd:   { name: "E-Paper", type: "mono", paper: true },
  };
  const read = () => { try { return JSON.parse(localStorage.getItem("dispsim-mydisplays") || "[]"); } catch { return []; } };
  const write = list => { try { localStorage.setItem("dispsim-mydisplays", JSON.stringify(list)); } catch {} };
  const sel = $("sel-display");

  function register(m) {
    const T = TECH[m.tech] || TECH.ips;
    DISPLAYS.push({ id: m.id, name: m.name, w: m.w, h: m.h, type: T.type, paper: T.paper, tint: T.tint, bgc: T.bgc, round: !!m.round,
      info: `Eigenes Display · ${T.name}${m.inch ? ` · ${m.inch}"` : ""}` });
    sel.add(new Option(`${m.name} (${m.w}×${m.h})`, m.id));
  }
  read().forEach(register);

  const oldChange = sel.onchange;
  sel.onchange = e => { try { localStorage.setItem("dispsim-lastdisp", sel.value); } catch {} oldChange(e); };
  const last = localStorage.getItem("dispsim-lastdisp");
  if (last && last.startsWith("my-") && DISPLAYS.some(d => d.id === last)) { sel.value = last; oldChange(); }

  const style = document.createElement("style");
  style.textContent = `
    #md-dlg { width:400px; border:1px solid var(--line); border-radius:18px; background:#242429; color:var(--fg); padding:18px; box-shadow:0 30px 90px #000c; }
    #md-dlg::backdrop { background:rgba(0,0,0,.55); } #md-dlg h2 { margin:0; font-size:17px; }
    #md-dlg .head { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
    #md-dlg label.f { display:grid; grid-template-columns:120px 1fr; align-items:center; gap:10px; margin:8px 0; font-size:13px; }
    #md-dlg input:not([type=checkbox]), #md-dlg select { width:100%; box-sizing:border-box; }
    #md-dlg input[type=number] { background:#0e0e12; color:var(--fg); border:1px solid var(--line); border-radius:10px; padding:7px 9px; }
    #md-err { color:var(--orange); font-size:12px; min-height:16px; }`;
  document.head.appendChild(style);
  const dlg = document.createElement("dialog"); dlg.id = "md-dlg";
  dlg.innerHTML = `<div class="head"><h2>Eigenes Display</h2><button data-x>✕</button></div>
    <label class="f">Name <input type="text" id="md-name" maxlength="28" placeholder="Mein Display"></label>
    <label class="f">Technik <select id="md-tech">${Object.entries(TECH).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("")}</select></label>
    <label class="f">Breite (Pixel) <input type="number" id="md-w" min="8" max="800" value="240"></label>
    <label class="f">Höhe (Pixel) <input type="number" id="md-h" min="8" max="800" value="240"></label>
    <label class="f">Größe (Zoll) <input type="number" id="md-inch" min="0.3" max="10" step="0.01" value="1.3"></label>
    <label class="f">Rund <span><input type="checkbox" id="md-round"></span></label>
    <div id="md-err"></div><div class="row"><button data-x>Abbrechen</button><button class="primary" data-ok>Erstellen</button></div>`;
  document.body.appendChild(dlg);

  let done = null;
  dlg.onclick = e => {
    if (e.target === dlg || e.target.hasAttribute("data-x")) return dlg.close();
    if (!e.target.hasAttribute("data-ok")) return;
    const w = +$("md-w").value, h = +$("md-h").value, inch = +$("md-inch").value;
    if (![w, h].every(v => Number.isInteger(v) && v >= 8 && v <= 800)) { $("md-err").textContent = "Breite und Höhe: ganze Zahlen von 8 bis 800."; return; }
    const tech = $("md-tech").value;
    const name = ($("md-name").value.trim().replace(/[<>&"]/g, "")) || `${inch || ""}" ${TECH[tech].name.split(" ")[0]} ${w}×${h}`;
    const m = { id: "my-" + Date.now(), name, tech, w, h, inch: inch || 0, round: $("md-round").checked };
    write([...read(), m]); register(m); dlg.close(); if (done) done(m.id);
  };

  function remove(id) {
    write(read().filter(m => m.id !== id));
    const i = DISPLAYS.findIndex(d => d.id === id); if (i >= 0) DISPLAYS.splice(i, 1);
    const used = sel.value === id;
    [...sel.options].filter(o => o.value === id).forEach(o => o.remove());
    if (used) { sel.value = "ili9341"; sel.onchange(); }
  }

  return { open(onDone) { done = onDone; $("md-err").textContent = ""; dlg.showModal(); }, remove };
})();
