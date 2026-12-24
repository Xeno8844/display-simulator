"use strict";
/* 3D-Ansicht des Steckbretts mit reinem WebGL (ohne Bibliotheken). Koordinaten: x/z wie im Plan, y = Hoehe. */
window.BK3D = (() => {
  const view = document.getElementById("bk-view");
  const cv = document.createElement("canvas"), ov = document.createElement("canvas"), del = document.createElement("button");
  for (const c of [cv, ov]) c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:none;touch-action:none;border-radius:14px;outline:none";
  ov.style.pointerEvents = "none"; cv.id = "bk-3d"; cv.tabIndex = 0;
  del.style.cssText = "position:absolute;right:10px;top:10px;display:none;font-size:12px";
  view.append(cv, ov, del);
  const gl = cv.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
  if (!gl) return { ok: false, show() {} };
  const g2 = ov.getContext("2d");

  /* ---------- Mathe ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const basis = (ax, ay, az, o) => new Float32Array([...ax, 0, ...ay, 0, ...az, 0, ...o, 1]);   // Spalten = Achsen

  /* ---------- Shader und Grundkoerper ---------- */
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, `attribute vec3 p, n; attribute vec2 uv; uniform mat4 vp, m; varying vec3 vn; varying vec2 vt;
    void main(){ vt = uv; vn = mat3(m) * (n / vec3(dot(m[0].xyz,m[0].xyz), dot(m[1].xyz,m[1].xyz), dot(m[2].xyz,m[2].xyz))); gl_Position = vp * m * vec4(p,1.0); }`));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 vn; varying vec2 vt; uniform vec4 col; uniform float glow, tex; uniform sampler2D s;
    void main(){ vec3 N = normalize(vn); float d = max(dot(N, normalize(vec3(-0.35,0.85,0.4))),0.0);
      vec4 base = tex > 0.5 ? texture2D(s, vt) : col; float light = mix(0.48 + 0.62*d, 1.0, glow);
      gl_FragColor = vec4(base.rgb*light, tex > 0.5 ? 1.0 : col.a); }`));
  gl.linkProgram(prog); gl.useProgram(prog);
  const A = { p: gl.getAttribLocation(prog, "p"), n: gl.getAttribLocation(prog, "n"), uv: gl.getAttribLocation(prog, "uv") };
  const U = {}; for (const k of ["vp", "m", "col", "glow", "tex"]) U[k] = gl.getUniformLocation(prog, k);

  function mesh(tris) {                                              // tris: [x,y,z, nx,ny,nz, u,v]*
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.STATIC_DRAW);
    return { b, count: tris.length / 8 };
  }
  const quadTris = (v, n, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => [0, 1, 2, 0, 2, 3].flatMap(i => [...v[i], ...n, ...uv[i]]);
  const h = 0.5;
  const CUBE = mesh([
    ...quadTris([[-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h]], [0, 1, 0]), ...quadTris([[-h, -h, h], [h, -h, h], [h, -h, -h], [-h, -h, -h]], [0, -1, 0]),
    ...quadTris([[-h, h, h], [h, h, h], [h, -h, h], [-h, -h, h]], [0, 0, 1]), ...quadTris([[h, h, -h], [-h, h, -h], [-h, -h, -h], [h, -h, -h]], [0, 0, -1]),
    ...quadTris([[h, h, h], [h, h, -h], [h, -h, -h], [h, -h, h]], [1, 0, 0]), ...quadTris([[-h, h, -h], [-h, h, h], [-h, -h, h], [-h, -h, -h]], [-1, 0, 0])]);
  const PX_PINS = 136;
  const PLANE = mesh(quadTris([[-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h]], [0, 1, 0]));
  const DISC = (() => { const t = [], N = 48, v = (x, z) => [x, 0, z, 0, 1, 0, x + h, z + h];   // runde Bildschirme
    for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; t.push(...v(0, 0), ...v(Math.cos(a) * h, Math.sin(a) * h), ...v(Math.cos(b) * h, Math.sin(b) * h)); }
    return mesh(t); })();
  const CYL = (() => { const t = [], N = 20; for (let i = 0; i < N; i++) {
    const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, p = (q, y) => [Math.cos(q) * h, y, Math.sin(q) * h], nn = q => [Math.cos(q), 0, Math.sin(q)];
    for (const [v, n] of [[p(a, -h), nn(a)], [p(b, -h), nn(b)], [p(b, h), nn(b)], [p(a, -h), nn(a)], [p(b, h), nn(b)], [p(a, h), nn(a)]]) t.push(...v, ...n, 0, 0);
    for (const v of [[0, h, 0], p(a, h), p(b, h)]) t.push(...v, 0, 1, 0, 0, 0); } return mesh(t); })();
  const BALL = (() => { const t = [], N = 16, M = 10, p = (i, j) => { const a = i / N * 6.2832, b = j / M * 3.1416; return [Math.sin(b) * Math.cos(a) * h, Math.cos(b) * h, Math.sin(b) * Math.sin(a) * h]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const v of [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i, j + 1)]) t.push(...v, v[0] * 2, v[1] * 2, v[2] * 2, 0, 0);
    return mesh(t); })();

  function texture(source, tex) {
    tex = tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, source === screen ? gl.NEAREST : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return tex;
  }
  let boardTex = null, boardKey = "", screenTex = null;
  function makeBoardTexture() {
    if (boardKey === settings.boardColor) return;
    boardKey = settings.boardColor;
    const B = BK.BOARD, c = document.createElement("canvas"); c.width = B.w * 2; c.height = B.h * 2;
    const x = c.getContext("2d"), [top, , hole] = BK.boardColors(); x.scale(2, 2);
    x.fillStyle = top; x.fillRect(0, 0, B.w, B.h);
    x.fillStyle = hole; for (let i = 20; i <= B.w - 20; i += 20) for (let j = 30; j <= B.h - 30; j += 20) x.fillRect(i - 3, j - 3, 6, 6);
    x.fillStyle = "#d33"; x.fillRect(14, 10, B.w - 28, 3); x.fillStyle = "#36c"; x.fillRect(14, B.h - 13, B.w - 28, 3);
    boardTex = texture(c, boardTex);
  }

  /* ---------- Zeichnen ---------- */
  const rgb = (c, a = 1) => { const n = parseInt(c.slice(1), 16), s = c.length === 4; return s ? [((n >> 8) & 15) / 15, ((n >> 4) & 15) / 15, (n & 15) / 15, a] : [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a]; };
  let hits = [], glows = [], labels = [], VP = null, selected = null;
  function draw(m, mdl, color, opt = {}) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    for (const [loc, size, off] of [[A.p, 3, 0], [A.n, 3, 12], [A.uv, 2, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, off); }
    gl.uniformMatrix4fv(U.m, false, mdl);
    gl.uniform4fv(U.col, rgb(color, opt.alpha));
    gl.uniform1f(U.glow, opt.glow || 0);
    gl.uniform1f(U.tex, opt.tex ? 1 : 0);
    if (opt.tex) gl.bindTexture(gl.TEXTURE_2D, opt.tex);
    gl.drawArrays(gl.TRIANGLES, 0, m.count);
    if (opt.hit) hits.push({ m: mdl, ...opt.hit });
  }
  const at = (x, y, z, sx, sy, sz, ry = 0) => { const c = Math.cos(ry), s = Math.sin(ry); return basis([c * sx, 0, -s * sx], [0, sy, 0], [s * sz, 0, c * sz], [x, y, z]); };
  const box = (x, y, z, w, hh, d, col, opt) => draw(CUBE, at(x, y, z, w, hh, d), col, opt);       // y = Mitte
  const cyl = (x, y, z, r, hh, col, opt) => draw(CYL, at(x, y, z, r * 2, hh, r * 2), col, opt);
  const ball = (x, y, z, r, col, opt) => draw(BALL, at(x, y, z, r * 2, r * 2, r * 2), col, opt);
  function rod(a, b, r, col, opt) {                                   // Stab von a nach b (Kabel, Beinchen, Drehteile)
    const d = sub(b, a), len = Math.hypot(...d); if (!len) return;
    const up = norm(d), side = norm(cross(up, Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), fwd = cross(side, up);
    draw(CYL, basis(side.map(v => v * r * 2), d, fwd.map(v => v * r * 2), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]), col, opt);
  }
  const glow = (x, y, z, r, col, strength) => { if (strength > 0) glows.push({ x, y, z, r, col, a: 0.33 * Math.min(1, strength) }); };
  const label = (x, y, z, text, size = 11, color = "#fff") => labels.push({ p: [x, y, z], text: String(text), size, color });

  function resistor(x, y, z, alongZ, key, p) {
    const w = alongZ ? 9 : 28, d = alongZ ? 28 : 9;
    box(x, y, z, w, 9, d, "#d9b98a", { hit: { p, info: key } });
    ["#c0392b", "#8e44ad", "#6b3f1f"].forEach((c, i) => alongZ ? box(x, y, z - 8 + i * 7, w + 0.6, 9.6, 3, c) : box(x - 8 + i * 7, y, z, 3, 9.6, d + 0.6, c));
  }
  function ledDome(x, z, col, on, y = 26) {
    cyl(x, y - 8, z, 15, 4, col);
    cyl(x, y + 2, z, 12, 18, col, { glow: on ? 0.9 : 0, alpha: on ? 1 : 0.8 });
    ball(x, y + 11, z, 12, col, { glow: on ? 0.9 : 0 });
    glow(x, y + 8, z, 30, col, on);
  }

  function part(p, time) {
    const T = BK.TYPES[p.type], cx = p.x + T.w / 2, cz = p.y + (T.h - 22) / 2, k = T.kind, sel = p === selected;
    const move = { p, move: true };
    const pcb = (col, w = T.w, d = T.h - 22) => box(cx, 5, cz, w, 8, d, col, { hit: move });
    if (sel) box(cx, 1.5, cz, T.w + 12, 2, T.h - 10, "#0a84ff", { glow: 1 });
    BK.legsOf(p.type).forEach(leg => {
      const { x, y: z } = BK.legPos(p, leg);
      rod([x, 4, z - 24], [x, 4, z], 1.8, "#c7c7cc"); cyl(x, 4, z, 4.5, 8, p.wires[leg] ? "#ffd60a" : "#f5f5f7", { hit: move });
      if (settings.labels && (sel || cam.dist < 1000)) label(x, 2, z + 15, leg, 10, settings.boardColor === "white" ? "#1c1c1e" : "#fff");
    });
    let name = T.name;
    if (k === "display") {
      const bw = T.sw, bd = T.sh, z = cz - (disp.round ? 14 : 6), on = BK.displayOk(p) && screen.width;
      if (disp.round) {                                              // runde Platine mit Steg zu den Beinchen
        const r = bw / 2 + 16, end = p.y + T.h - 22;
        draw(DISC, at(cx, 9.2, z, r * 2, 1, r * 2), "#12406e", { hit: move });
        cyl(cx, 5, z, r - 0.5, 8, "#12406e"); box(cx, 5, (z + end) / 2, T.w * 0.82, 8, end - z, "#12406e", { hit: move });
        cyl(cx, 13, z, bw / 2 + 5, 8, "#101014", { hit: move });
      } else { pcb("#12406e"); box(cx, 13, z, bw + 8, 8, bd + 8, "#101014", { hit: move }); }
      const face = disp.round ? DISC : PLANE;
      if (on) { screenTex = texture(screen, screenTex); draw(face, at(cx, 17.5, z, bw, 1, bd), "#000", { tex: screenTex, glow: 1, hit: move }); }
      else { draw(face, at(cx, 17.3, z, bw, 1, bd), "#000", { hit: move }); label(cx, 20, z, t("notWired"), 12, "#ff9f0a"); }
      if (!disp.round) for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(cx + dx * (T.w / 2 - 8), 10, cz + dz * ((T.h - 22) / 2 - 8), 4, 2, "#d4af37");
      box(cx, 11, p.y + T.h - 30, T.w * 0.7, 6, 10, "#111114"); if (!disp.round) box(cx, 9.5, p.y + 12, 70, 1, 6, "#e8e8e8");
      name = disp.name;
    } else if (k === "led") {
      const on = BK.ledOn(p, "+");
      ledDome(cx, p.y + 28, T.color, on);
      resistor(p.x + 20, 10, p.y + 76, true, "infoLedR", p);
      rod([p.x + 20, 4, p.y + 90], [p.x + 20, 4, p.y + T.h - 22], 1.8, "#c7c7cc");
      rod([p.x + 40, 4, p.y + 30], [p.x + 40, 4, p.y + T.h - 22], 1.8, "#c7c7cc");
      box(cx, 4, p.y + 28, 40, 6, 40, "#2b2b30", { hit: move });
    } else if (k === "rgb" || k === "ampel") {
      pcb("#1b2433");
      if (k === "rgb") {
        const v = ["R", "G", "B"].map(l => BK.ledOn(p, l)), mix = "#" + v.map(x => Math.round(60 + 195 * x).toString(16).padStart(2, "0")).join("");
        ledDome(cx, p.y + 30, mix, Math.max(...v));
        ["R", "G", "B"].forEach(l => resistor(BK.legPos(p, l).x, 14, p.y + 76, true, "infoLedR", p));
      } else {
        box(cx, 20, p.y + 58, 44, 24, 112, "#111114", { hit: move });
        [["R", "#ff453a"], ["Y", "#ffd60a"], ["G", "#30d158"]].forEach(([l, c], i) => { const on = BK.ledOn(p, l), z = p.y + 24 + i * 34;
          cyl(cx, 34, z, 13, 5, c, { glow: on ? 0.9 : 0, alpha: on ? 1 : 0.3 }); glow(cx, 40, z, 24, c, on); resistor(BK.legPos(p, l).x, 14, p.y + T.h - 34, true, "infoLedR", p); });
      }
    } else if (k === "button") {
      box(cx, 12, p.y + 30, 46, 22, 46, "#3a3a3c", { hit: { p, press: true } });
      cyl(cx, p.val ? 25 : 30, p.y + 30, 14, 10, p.val ? "#0a84ff" : "#d1d1d6", { hit: { p, press: true } });
    } else if (k === "analog") {
      pcb("#1f4f8f"); name = `${T.name}: ${p.val}`;
      const zc = p.y + 38, a = (-135 + p.val / 4095 * 270) * Math.PI / 180, hit = { p, turn: true };
      const cap = { ldr: "#c0662b", ntc: "#222228", soil: "#3f7d3a", gas: "#b9bcc2" }[p.type] || "#d1d1d6";
      cyl(cx, 19, zc, 27, 20, cap, { hit }); cyl(cx, 32, zc, 20, 8, p.type === "poti" ? "#8e8e93" : cap, { hit });
      if (p.type === "ldr") for (let i = 0; i < 4; i++) box(cx, 36.6, zc - 12 + i * 8, i % 2 ? 26 : 30, 1, 3, "#7a1f10", { hit });
      rod([cx, 37, zc], [cx + Math.sin(a) * 20, 37, zc - Math.cos(a) * 20], 2.5, p.type === "poti" ? "#1c1c1e" : "#ffd60a", { hit });
    } else if (k === "sonar") {
      pcb("#1f4f8f"); const hit = { p, turn: true }, zc = p.y + 40, cm = BK.reading(p).cm; name = `${T.name}: ${cm} cm`;
      for (const x of [cx - 30, cx + 30]) { cyl(x, 22, zc, 24, 24, "#c7c7cc", { hit }); cyl(x, 35, zc, 17, 3, "#1c1c1e", { hit }); }
      box(cx, 14, zc + 30, 24, 6, 10, "#d1d1d6", { hit }); label(cx, 46, zc + 30, cm + " cm", 10);
    } else if (k === "dht") {
      pcb("#1b2433"); const r = BK.reading(p), zc = p.y + 34; name = `${T.name}: ${r.temp} °C · ${r.hum} %`;
      box(cx, 20, zc - 4, 46, 20, 30, p.type === "dht" ? "#2f7fe0" : "#f5f5f7");
      for (const [x, v, color, turn] of [[cx - 28, p.val, "#ff453a", true], [cx + 28, p.val2, "#0a84ff", 2]]) {   // rot: Temperatur, blau: Feuchte
        const a = (-135 + v / 4095 * 270) * Math.PI / 180, z = zc + 30, hit = { p, turn };
        cyl(x, 17, z, 15, 14, color, { hit }); rod([x, 26, z], [x + Math.sin(a) * 13, 26, z - Math.cos(a) * 13], 2.5, "#f5f5f7", { hit });
      }
    } else if (k === "bme") {
      pcb("#4b2a7a"); const r = BK.reading(p), zc = p.y + 34; name = `${T.name}: ${r.temp} °C · ${r.hum} %`;
      box(cx, 13, zc - 4, 22, 8, 22, "#c7c7cc"); box(cx + 5, 18, zc - 9, 4, 2, 4, "#1c1c1e");
      for (const [x, v, color, turn] of [[cx - 34, p.val, "#ff453a", true], [cx + 34, p.val2, "#0a84ff", 2]]) {   // rot: Temperatur, blau: Feuchte
        const a = (-135 + v / 4095 * 270) * Math.PI / 180, z = zc + 26, hit = { p, turn };
        cyl(x, 17, z, 15, 14, color, { hit }); rod([x, 26, z], [x + Math.sin(a) * 13, 26, z - Math.cos(a) * 13], 2.5, "#f5f5f7", { hit });
      }
    } else if (k === "rfid") {
      pcb("#12406e"); name = T.name;
      for (let i = 0; i < 3; i++) { const s = 70 - i * 18; box(cx, 9.6 + i * 0.4, p.y + 44, s * 1.6, 0.4, s * 0.7, i % 2 ? "#12406e" : "#d4af37"); }   // Antenne
      for (const [n, x, color] of [[1, cx - 44, "#0a84ff"], [2, cx + 44, "#f5f5f7"]]) {
        const held = p.val === n, hit = { p, card: n };
        box(held ? cx : x, held ? 30 : 14, held ? p.y + 46 : p.y + 90, 52, 5, 34, color, { hit });
      }
    } else if (k === "digital") {
      pcb("#1b5e4a"); const hit = { p, toggle: true }, zc = p.y + 36; name = `${T.name}: ${p.val ? "aktiv" : "aus"}`;
      if (T.sw) { box(cx, 16, zc, 50, 14, 30, "#8e8e93", { hit }); rod([cx, 20, zc], [cx + (p.val ? 18 : -18), 46, zc], 5, "#f5f5f7", { hit }); }
      else if (p.type === "pir") { cyl(cx, 14, zc, 28, 8, "#f5f5f7", { hit }); ball(cx, 18, zc, 24, "#f5f5f7", { hit, alpha: 1 }); }
      else if (p.type === "touch") cyl(cx, 12, zc, 26, 6, p.val ? "#30d158" : "#d4af37", { hit });
      else if (p.type === "reed") { box(cx, 16, zc, 56, 12, 14, "#7fd0c8", { hit }); if (p.val) box(cx, 30, zc - 18, 36, 12, 12, "#c0392b"); }
      else { cyl(cx - 14, 18, zc, 9, 18, "#111114", { hit }); cyl(cx + 14, 18, zc, 9, 18, "#cfe8ff", { hit }); }
      ball(p.x + 14, 12, p.y + 14, 5, p.val ? "#30d158" : "#44444a", { glow: p.val ? 1 : 0 });
    } else if (k === "joystick") {
      pcb("#1b2433"); const zc = p.y + 46, dx = (p.val - 2048) / 2048, dz = (p.val2 - 2048) / 2048;
      box(cx, 18, zc, 70, 18, 70, "#2b2b30", { hit: { p, joy: true } });
      const tip = [cx + dx * 24, 62, zc + dz * 24];
      rod([cx, 26, zc], tip, 6, "#8e8e93", { hit: { p, joy: true } }); cyl(tip[0], tip[1] + 4, tip[2], 20, 9, p.sw ? "#0a84ff" : "#111114", { hit: { p, joy: true } });
      box(p.x + 22, 14, p.y + 20, 18, 12, 18, "#d1d1d6", { hit: { p, joyPress: true } }); label(p.x + 22, 26, p.y + 20, "SW", 9);
    } else if (k === "servo") {
      pcb("#1b2433"); const on = BK.powered(p), a = (on * 180 - 90) * Math.PI / 180, z = p.y + 44;
      box(cx, 24, z, 88, 34, 42, "#1f6fe0", { hit: move }); box(cx, 34, z, 116, 4, 42, "#1f6fe0", { hit: move });
      for (const sx of [-52, 52]) cyl(cx + sx, 37, z, 5, 2, "#c7c7cc");
      box(cx + 14, 42, z, 40, 2, 30, "#e8e8ec"); label(cx + 16, 46, z, "SG90", 9, "#1c3a66");
      cyl(cx - 22, 45, z, 16, 10, "#1a5cc0"); cyl(cx - 22, 52, z, 7, 6, "#f5f5f7");
      rod([cx - 22, 53, z], [cx - 22 + Math.sin(a) * 40, 53, z - Math.cos(a) * 40], 6, "#f5f5f7");
      cyl(cx + 16, 24, p.y + 104, 13, 30, "#1c2f55", { hit: { p, info: "infoCap" } }); box(cx + 27, 24, p.y + 104, 3, 30, 8, "#c7c7cc");
      name = `${T.name} ${Math.round(on * 180)}°`;
    } else {                                                          // Verbraucher mit Transistor
      pcb("#1b2433");
      const on = BK.powered(p), z = p.y + 40, sp = on ? time / 110 * (0.4 + on) : 0;
      if (T.load === "motor") {
        box(cx - 6, 24, z, 76, 30, 34, "#ffd21f", { hit: move }); cyl(cx + 42, 24, z, 15, 26, "#c7c9cf", { hit: move });
        rod([cx - 26, 24, z - 17], [cx - 26, 24, z + 34], 4, "#e8e8ec");
        rod([cx - 26, 24, z + 22], [cx - 26, 24, z + 36], 30, "#1c1c1f", { hit: move }); rod([cx - 26, 24, z + 20], [cx - 26, 24, z + 38], 17, "#ffd21f");
        for (let i = 0; i < 3; i++) { const q = sp + i * 2.0944; rod([cx - 26, 24, z + 39], [cx - 26 + Math.cos(q) * 16, 24 + Math.sin(q) * 16, z + 39], 2.5, "#1c1c1f"); }
      } else if (T.load === "vib" || T.load === "pump") {
        const r = T.load === "vib" ? 16 : 24, jit = T.load === "vib" && on ? Math.sin(time / 12) * 2.5 : 0;
        cyl(cx + jit, 26, z, r, 36, T.load === "pump" ? "#e8e8ec" : "#9a9ca3", { hit: move });
        rod([cx - Math.cos(sp) * 18 + jit, 47, z - Math.sin(sp) * 18], [cx + Math.cos(sp) * 18 + jit, 47, z + Math.sin(sp) * 18], 3.5, "#1c1c1e");
        if (T.load === "pump") rod([cx + 20, 30, z], [cx + 58, 30, z - 8], 6, "#e8e8ec");
      } else if (T.load === "fan") {
        box(cx, 14, z, 66, 10, 66, "#111114", { hit: move }); cyl(cx, 24, z, 10, 12, "#44444a");
        for (let i = 0; i < 5; i++) { const q = sp + i * 1.2566; rod([cx, 24, z], [cx + Math.cos(q) * 29, 24, z + Math.sin(q) * 29], 4.5, "#8e8e93"); }
      } else if (T.load === "laser") {
        box(cx, 22, z, 40, 26, 40, "#b08d57", { hit: move }); rod([cx, 24, z - 18], [cx, 24, z - 34], 7, "#d4af37");
        if (on) { rod([cx, 24, z - 34], [cx, 24, z - 190], 1.6, "#ff2a1f", { glow: 1 }); glow(cx, 24, z - 190, 14, "#ff2a1f", 1); }
      } else if (T.load === "relay") {
        box(cx - 6, 28, z, 66, 40, 44, "#1d5fc4", { hit: move }); label(cx - 6, 50, z - 8, "SRD-05VDC", 9); label(cx - 6, 50, z + 8, "10A 250V", 8);
        box(cx + 46, 19, z - 12, 26, 20, 44, "#1f9d55", { hit: move }); for (let i = -1; i <= 1; i++) cyl(cx + 46, 30, z - 12 + i * 13, 4.5, 3, "#c7c7cc");
        ball(cx + 46, 14, z + 22, 5, on ? "#ff453a" : "#44444a", { glow: on ? 1 : 0 });
      } else if (T.load === "strip") {
        box(cx, 11, z, 126, 4, 28, "#f5f5f7", { hit: move });
        for (let i = 0; i < 6; i++) { const x = cx - 52 + i * 21; box(x, 15, z, 12, 5, 12, "#fff6c8", { glow: on }); glow(x, 18, z, 15, "#fff2a0", on); }
      } else {
        cyl(cx, 22, z, 26, 28, "#111114", { hit: move }); cyl(cx, 37, z, 6, 3, on ? "#ffd60a" : "#44444a", { glow: on ? 1 : 0 });
        if (on) label(cx, 56 + Math.sin(time / 90) * 4, z, "♪", 22, "#ffd60a");
      }
      resistor(p.x + 56, 14, p.y + 108, false, "infoBaseR", p);
      cyl(p.x + 102, 20, p.y + 108, 11, 22, "#0e0e12", { hit: { p, info: "infoTransistor" } });
      rod([p.x + 35, 10, p.y + 108], [p.x + 92, 10, p.y + 108], 1.6, "#ffd60a");
      rod([p.x + 35, 10, p.y + T.h - 24], [p.x + 35, 10, p.y + 108], 1.6, "#ffd60a");
      rod([p.x + 105, 10, p.y + 116], [p.x + 105, 10, p.y + T.h - 24], 1.6, "#8e8e93");
      rod([p.x + 102, 10, p.y + 76], [p.x + 102, 10, p.y + 100], 1.6, "#d1d1d6");
      rod([p.x + 12, 10, p.y + T.h - 24], [p.x + 12, 10, p.y + 76], 1.6, "#ff453a");
      if (settings.labels && (sel || cam.dist < 1000)) { label(p.x + 118, 34, p.y + 108, "S8050", 9); label(p.x + 56, 24, p.y + 108, "1 kΩ", 9); }
      if (T.diode) {
        rod([p.x + 52, 16, p.y + 78], [p.x + 92, 16, p.y + 78], 7, "#222228", { hit: { p, info: "infoDiode" } });
        box(p.x + 57, 16, p.y + 78, 4, 15, 15, "#d1d1d6");
        if (settings.labels && (sel || cam.dist < 1000)) label(p.x + 72, 30, p.y + 78, "1N4007", 9);
      }
    }
    if (settings.labels || sel) label(cx, k === "display" ? 24 : 66, p.y + (k === "display" ? T.h - 34 : 4), name, 11);
  }

  let espTex = null;
  function makeEspTexture() {                                        // Platinendruck: Leiterbahnen, Antenne, Schirmblech
    const c = document.createElement("canvas"); c.width = 260; c.height = 1016;
    const x = c.getContext("2d"); x.scale(2, 2);
    x.fillStyle = "#15171b"; x.fillRect(0, 0, 130, 508);
    x.strokeStyle = "#2a2f38"; x.lineWidth = 1.5;
    for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(118, 24 + i * 20); x.lineTo(96, 24 + i * 20); x.lineTo(80, 200 + i * 6); x.stroke(); }
    x.strokeStyle = "#c9a227"; x.lineWidth = 4; x.beginPath(); x.moveTo(16, 50);
    for (let i = 0; i < 6; i++) { const l = 18 + i * 14; x.lineTo(l, 16); x.lineTo(l + 7, 16); x.lineTo(l + 7, 50); x.lineTo(l + 14, 50); }
    x.stroke();
    const g = x.createLinearGradient(12, 58, 100, 190); g.addColorStop(0, "#e4e6ea"); g.addColorStop(1, "#a9adb6");
    x.fillStyle = g; x.fillRect(12, 58, 88, 132);
    x.fillStyle = "#33363c"; x.textAlign = "center"; x.font = "bold 13px sans-serif"; x.fillText("ESPRESSIF", 56, 90);
    x.font = "bold 11px sans-serif"; x.fillText("ESP32-WROOM-32", 56, 120); x.font = "8px sans-serif"; x.fillText("Wi-Fi + Bluetooth", 56, 138);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i * 7 + j * 5) % 3) x.fillRect(38 + i * 6, 148 + j * 6, 5, 5);
    x.fillStyle = "#e8e8e8"; x.font = "bold 12px sans-serif"; x.fillText("ESP32 DEVKIT V1", 56, 408); x.font = "9px sans-serif";
    x.fillText("EN", 30, 468); x.fillText("BOOT", 92, 468);
    espTex = texture(c, espTex);
  }
  function uno(nano) {                                               // Arduino Uno / Nano
    const col = nano ? "#1b4f9c" : "#0b6f8a", w = nano ? 90 : 130, x = nano ? 99 : 79;
    box(x, 8, 270, w, 12, 508, col); box(PX_PINS, 17, 270, 16, 8, 490, "#111114");
    if (nano) { box(x, 23, 508, 40, 18, 40, "#c7c9cf"); box(x - 4, 19, 250, 44, 10, 44, "#1c1c1f"); box(x, 19, 90, 40, 8, 60, "#1c1c1f"); }
    else {
      box(52, 30, 484, 56, 32, 66, "#c7c9cf"); box(115, 26, 494, 34, 24, 48, "#17171a");                  // USB-B, Hohlstecker
      box(66, 20, 230, 34, 12, 180, "#1c1c1f"); for (let i = 0; i < 14; i++) for (const sx of [46, 86]) box(sx, 17, 147 + i * 12.8, 10, 3, 5, "#d1d1d6");
      for (const z of [392, 420]) cyl(52, 24, z, 11, 20, "#c7c9cf");
    }
    box(x - 30, 20, 446, 18, 10, 18, "#c7c9cf"); cyl(x - 30, 27, 446, 6, 6, "#ff453a");                  // Reset-Taster
    ball(x + 18, 17, 400, 4, "#30d158", { glow: 1 });
    label(x - 6, 24, 344, "ARDUINO", nano ? 11 : 16); label(x - 6, 24, 370, nano ? "NANO" : "UNO", nano ? 13 : 18);
  }
  function pico() {
    box(92, 8, 270, 104, 10, 508, "#1d7a3f"); box(PX_PINS, 16, 270, 16, 8, 490, "#111114");
    box(84, 18, 250, 62, 10, 62, "#1c1c1f"); box(84, 17, 340, 40, 8, 26, "#1c1c1f");
    box(92, 20, 508, 40, 14, 40, "#c7c9cf"); box(60, 18, 440, 22, 10, 30, "#f5f5f7"); cyl(60, 25, 440, 6, 5, "#c9a227");   // Micro-USB, BOOTSEL
    ball(66, 16, 488, 4, "#30d158", { glow: 1 });
    for (const z of [30, 510]) cyl(48, 14, z, 7, 1, "#c9a227");
    label(84, 26, 250, "RP2040", 9); label(86, 20, 130, "Raspberry Pi", 11); label(86, 20, 154, "Pico", 14);
  }
  function esp() {
    const id = BK.board();
    if (id !== "esp32") { if (id === "pico") pico(); else uno(id === "nano"); return pins(); }
    if (!espTex) makeEspTexture();
    box(79, 8, 270, 130, 12, 508, "#0f1114");
    draw(PLANE, at(79, 14.3, 270, 130, 1, 508), "#000", { tex: espTex, glow: 0.3 });
    box(69, 19, 140, 90, 9, 132, "#b9bdc6");                         // Schirmblech (Deckel = Aufdruck)
    label(68, 26, 112, "ESPRESSIF", 11, "#222"); label(68, 26, 142, "ESP32-WROOM-32", 9, "#222");
    box(72, 18, 296, 34, 7, 34, "#1c1c1f"); box(44, 18, 340, 20, 12, 30, "#2a2a2e"); box(100, 17, 350, 14, 8, 22, "#c2873a");   // USB-Chip, Regler, Elko
    box(72, 23, 508, 46, 20, 34, "#c7c9cf"); box(72, 23, 526, 34, 10, 3, "#222226");                                        // USB-Buchse
    for (const bx of [44, 106]) { box(bx, 19, 480, 24, 9, 24, "#c7c9cf"); cyl(bx, 26, 480, 7, 6, "#1c1c1f"); }              // EN / BOOT
    ball(108, 17, 420, 4, "#ff453a", { glow: 1 }); glow(108, 20, 420, 12, "#ff453a", 0.7);                                    // Power-LED
    for (const [mx, mz] of [[24, 24], [24, 516]]) cyl(mx, 14.5, mz, 6, 1, "#c9a227");
    box(PX_PINS, 17, 270, 16, 8, 490, "#111114");                    // Stiftleiste
    pins();
  }
  function pins() {
    const taken = new Set(BK.parts().flatMap(p => Object.values(p.wires)));
    for (const pin of BK.pins()) {
      const { x, y: z } = BK.pinPos(pin), hot = BK.gpio(pin) !== null && BK.level(pin) > 0;
      box(x - 2, 21, z, 8, 3, 8, "#c9a227"); cyl(x, 24, z, 3, 8, hot ? "#30d158" : taken.has(pin) ? "#ffd60a" : "#c7c7cc", { glow: hot ? 1 : 0 });
      if (taken.has(pin) || cam.dist < 900) label(x - 26, 18, z, BK.pinLabel(pin), 10, hot ? "#7dff9c" : "#e8e8ed");
    }
  }
  function wires() {
    const mode = settings.cables || "all";
    if (mode === "off") return;
    for (const p of BK.parts()) for (const [leg, pin] of Object.entries(p.wires)) {
      if (!BK.legsOf(p.type).includes(leg) || (mode === "sel" && p !== selected)) continue;
      const a = BK.pinPos(pin), b = BK.legPos(p, leg), dim = selected && p !== selected;
      const col = dim ? "#77777f" : BK.wireColor(pin), rad = dim ? 1.1 : p === selected ? 3.2 : 2;
      if (settings.wires !== "straight") {                           // jede Leitung hat ihre eigene Spur
        const i = BK.pins().indexOf(pin), lane = 158 + i * 78 / BK.pins().length, zl = b.y + 10 + (i % 6) * 4, y = 5 + (i % 4) * 3 + (p === selected ? 14 : 0);
        const P = [[a.x, 24, a.y], [lane, 24, a.y], [lane, y, a.y], [lane, y, zl], [b.x, y, zl], [b.x, y, b.y], [b.x, 8, b.y]];
        for (let j = 1; j < P.length; j++) { rod(P[j - 1], P[j], rad, col); if (j < P.length - 1) ball(...P[j], rad, col); }
        continue;
      }
      const lift = 0;
      const P = [[a.x, 26, a.y], [a.x + 40, 26 + lift * 1.3, a.y], [b.x, 10 + lift * 1.3, b.y + 14], [b.x, 9, b.y]];
      let prev = P[0];
      for (let i = 1; i <= 18; i++) {
        const q = i / 18, r = 1 - q, w = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q];
        const pt = [0, 1, 2].map(c => w[0] * P[0][c] + w[1] * P[1][c] + w[2] * P[2][c] + w[3] * P[3][c]);
        rod(prev, pt, rad, col); prev = pt;
      }
    }
  }

  /* ---------- Kamera ---------- */
  const HOME = { yaw: 0, pitch: 0.9, dist: 1780, tx: 607, tz: 385 };
  let cam = { ...HOME };
  try { cam = { ...HOME, ...JSON.parse(localStorage.getItem("dispsim-cam") || "{}") }; } catch {}
  const FOV = 0.7;
  function camera() {
    const eye = [cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist, Math.sin(cam.pitch) * cam.dist, cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist];
    const f = norm(sub([cam.tx, 0, cam.tz], eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    return { eye, f, r, u };
  }
  function viewProj(aspect) {
    const { eye, f, r, u } = camera(), near = 20, far = 8000, s = 1 / Math.tan(FOV / 2);
    const V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
    const P = new Float32Array([s / Math.max(1, aspect), 0, 0, 0, 0, s / Math.max(1, aspect) * aspect, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    return mul(P, V);
  }
  const project = p => { const m = VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null;
    return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w + 1) / 2 * ov.clientWidth, (1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) / 2 * ov.clientHeight, w]; };

  /* ---------- Bild ---------- */
  let shown = false, raf = 0;
  function frame(time) {
    if (!shown) return;
    raf = requestAnimationFrame(frame);
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    for (const c of [cv, ov]) if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    VP = viewProj(W / H); gl.uniformMatrix4fv(U.vp, false, VP);
    hits = []; glows = []; labels = [];
    makeBoardTexture();
    const B = BK.BOARD, side = BK.boardColors()[1];
    box(B.x + B.w / 2, -16, B.y + B.h / 2, B.w, 30, B.h, side);
    draw(PLANE, at(B.x + B.w / 2, -0.6, B.y + B.h / 2, B.w, 1, B.h), "#fff", { tex: boardTex, glow: 0.35 });
    esp();
    if (selected && !BK.parts().includes(selected)) select(null);
    BK.parts().forEach(p => part(p, time));
    wires();
    gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    for (const q of glows) ball(q.x, q.y, q.z, q.r, q.col, { alpha: q.a, glow: 1 });
    gl.depthMask(true);
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H); g2.textAlign = "center"; g2.textBaseline = "middle";
    const zoom = H / (2 * Math.tan(FOV / 2)) * Math.min(1, W / H);
    for (const l of labels) {
      const s = project(l.p); if (!s) continue;
      const px = Math.min(22, l.size * zoom / s[2] * 1.15); if (px < 5.5) continue;
      g2.font = `600 ${px}px "Segoe UI",sans-serif`; g2.lineWidth = 3; g2.strokeStyle = l.color === "#fff" || l.color === "#e8e8ed" ? "#000a" : "transparent";
      const txt = UI.tr(String(l.text)); g2.strokeText(txt, s[0], s[1]); g2.fillStyle = l.color; g2.fillText(txt, s[0], s[1]);
    }
  }

  /* ---------- Bedienung ---------- */
  function ray(e) {
    const rc = cv.getBoundingClientRect(), W = rc.width, H = rc.height, aspect = W / H, s = Math.tan(FOV / 2) * Math.max(1, aspect);
    const nx = (e.clientX - rc.x) / W * 2 - 1, ny = 1 - (e.clientY - rc.y) / H * 2, { eye, f, r, u } = camera();
    const d = norm([0, 1, 2].map(i => f[i] + r[i] * nx * s + u[i] * ny * s / aspect));
    return { eye, d };
  }
  const ground = e => { const { eye, d } = ray(e); if (d[1] >= -0.01) return null; const k = -eye[1] / d[1]; return { x: eye[0] + d[0] * k, z: eye[2] + d[2] * k }; };
  function pick(e) {                                                  // Strahl gegen die gedrehten Kaesten
    const { eye, d } = ray(e); let best = null, bt = Infinity;
    for (const hit of hits) {
      const m = hit.m, o = sub(eye, [m[12], m[13], m[14]]); let lo = 0, hi = Infinity;
      for (let a = 0; a < 3 && lo <= hi; a++) {
        const ax = [m[a * 4], m[a * 4 + 1], m[a * 4 + 2]], len = dot(ax, ax);
        if (!len) continue;                                           // flache Flaeche
        const oo = dot(o, ax) / len, dd = dot(d, ax) / len;
        if (Math.abs(dd) < 1e-9) { if (Math.abs(oo) > 0.5) lo = Infinity; continue; }
        const t1 = (-0.5 - oo) / dd, t2 = (0.5 - oo) / dd; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
      }
      if (lo <= hi && lo < bt) { bt = lo; best = hit; }
    }
    return best;
  }
  function select(p) { selected = p; del.style.display = p && shown ? "" : "none"; if (p) del.textContent = `🗑 ${BK.nameOf(p.type)} entfernen`; }
  del.onclick = () => { if (selected) BK.remove(selected); select(null); };
  cv.addEventListener("keydown", e => { if ((e.key === "Delete" || e.key === "Backspace") && selected) del.onclick(); });

  let drag = null;
  const saveCam = () => { try { localStorage.setItem("dispsim-cam", JSON.stringify(cam)); } catch {} };
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); cv.focus(); try { cv.setPointerCapture(e.pointerId); } catch {}
    const hit = e.button === 0 && !e.shiftKey ? pick(e) : null, base = { x: e.clientX, y: e.clientY, cam: { ...cam }, moved: false };
    if (!hit) { drag = { ...base, mode: e.button !== 0 || e.shiftKey ? "pan" : "orbit" }; return; }
    const p = hit.p; select(p);
    if (hit.info) { BK.say(t(hit.info)); drag = null; }
    else if (hit.press) { BK.press(p, true); drag = { ...base, mode: "press", p }; }
    else if (hit.card) BK.holdCard(p, hit.card);
    else if (hit.joyPress) { BK.joyPress(p, true); drag = { ...base, mode: "joyPress", p }; }
    else if (hit.toggle) drag = { ...base, mode: "toggle", p, g: ground(e), px: p.x, py: p.y };
    else if (hit.turn) drag = { ...base, mode: "turn", p, v: hit.turn === 2 ? p.val2 : p.val, second: hit.turn === 2 };
    else if (hit.joy) drag = { ...base, mode: "joy", p };
    else drag = { ...base, mode: "move", p, g: ground(e), px: p.x, py: p.y };
  });
  cv.addEventListener("pointermove", e => {
    if (!drag) {                                                     // Finger ueber allem, was man druecken oder drehen kann
      const h = pick(e);
      cv.style.cursor = !h ? "default" : h.press || h.card || h.toggle || h.turn || h.joy || h.joyPress || h.info ? "pointer" : "grab";
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, m = drag.mode;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (m === "orbit") { cam.yaw = drag.cam.yaw - dx * 0.007; cam.pitch = Math.min(1.55, Math.max(0.12, drag.cam.pitch + dy * 0.006)); }
    else if (m === "pan") { const k = cam.dist / 900, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tx = drag.cam.tx - (dx * c + dy * s) * k; cam.tz = drag.cam.tz - (-dx * s + dy * c) * k; }
    else if (m === "turn") { const v = drag.v + (dx - dy) * 18; if (drag.second) BK.setValue(drag.p, drag.p.val, v); else BK.setValue(drag.p, v); }
    else if (m === "joy") BK.setValue(drag.p, 2048 + dx * 30, 2048 + dy * 30);
    else if ((m === "move" || m === "toggle") && drag.moved) { const g = ground(e); if (g && drag.g) BK.move(drag.p, drag.px + g.x - drag.g.x, drag.py + g.z - drag.g.z); }
  });
  const release = () => {
    if (!drag) return;
    const { mode, p, moved } = drag; drag = null;
    if (mode === "press") BK.press(p, false);
    if (mode === "joyPress") BK.joyPress(p, false);
    if (mode === "joy") BK.setValue(p, 2048, 2048);
    if (mode === "toggle" && !moved) BK.toggle(p);
    if ((mode === "orbit" || mode === "pan") && !moved) select(null);
    saveCam(); BK.save();
  };
  cv.addEventListener("pointerup", release); cv.addEventListener("pointercancel", release);
  cv.addEventListener("wheel", e => { e.preventDefault(); cam.dist = Math.min(3200, Math.max(260, cam.dist * Math.exp(e.deltaY * 0.0012))); saveCam(); }, { passive: false });
  cv.addEventListener("dblclick", e => { if (!pick(e)) fit(); });

  /* ---------- Vorschaubilder fuers Teile-Fenster ---------- */
  const thumbs = {};
  function displayModel(d) {
    const asp = d.type === "char" ? (d.h === 2 ? 3.4 : 2.2) : d.w / d.h;
    const sw = asp >= 1 ? 150 : 150 * asp, sd = asp >= 1 ? 150 / asp : 150, W = sw + 22, D = sd + 34;
    const pcbCol = d.type === "color" ? "#8c1d2c" : d.paper ? "#e8e8e4" : "#12406e";
    box(0, 0, 0, W, 8, D, pcbCol);
    const screenCol = d.paper ? "#f4f2ea" : d.type === "char" ? "#2b55d8" : d.bgc || "#05070a";
    if (d.round) { cyl(0, 7, -6, sw / 2 + 7, 7, "#22232a"); cyl(0, 11, -6, sw / 2, 2, "#05070a"); cyl(0, 12, -6, sw / 3, 1, "#0a84ff", { glow: 1 }); cyl(0, 13, -6, sw / 3 - 9, 1, "#05070a"); }
    else {
      box(0, 7, -6, sw + 8, 7, sd + 8, "#1c1d22"); box(0, 11, -6, sw, 2, sd, screenCol, { glow: 0.6 });
      const line = (z, w, c) => box(-sw / 2 + w / 2 + 6, 12.4, -6 + z, w, 1, Math.max(3, sd / 11), c, { glow: 1 });
      if (d.type === "color") ["#ff453a", "#ffd60a", "#30d158", "#0a84ff"].forEach((c, i) => line(-sd / 2 + sd * (0.18 + i * 0.21), (sw - 12) * [0.9, 0.55, 0.75, 0.4][i], c));
      else [0.3, 0.68].forEach((q, i) => line(-sd / 2 + sd * q, (sw - 12) * (i ? 0.55 : 0.85), d.paper || d.bgc ? "#1b1b1b" : "#cfe8ff"));
    }
    for (let i = 0; i < 5; i++) box(-24 + i * 12, 8, D / 2 - 6, 5, 9, 5, "#d4af37");
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(x * (W / 2 - 7), 5, z * (D / 2 - 7), 4, 2, "#d4af37");
    return { w: W, d: D, cx: 0, cz: 0 };
  }
  function thumb(id, isDisplay) {
    const key = (isDisplay ? "d:" : "p:") + id;
    if (thumbs[key]) return thumbs[key];
    const oldCam = cam, oldVP = VP, oldSel = selected;
    cv.width = 270; cv.height = 180; gl.viewport(0, 0, 270, 180); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    let box3;
    const T = isDisplay ? null : BK.TYPES[id], d = isDisplay ? DISPLAYS.find(q => q.id === id) : null;
    if (T) box3 = { w: T.w, d: T.h - 20, cx: T.w / 2, cz: T.h / 2 - 8 };
    else { const asp = d.type === "char" ? 2.8 : d.w / d.h; box3 = { w: asp >= 1 ? 172 : 150 * asp + 22, d: asp >= 1 ? 150 / asp + 34 : 184, cx: 0, cz: 0 }; }
    cam = { yaw: -0.35, pitch: 0.82, dist: Math.max(box3.d, box3.w / 1.35) * 1.45 + 30, tx: box3.cx, tz: box3.cz };
    VP = viewProj(1.5); gl.uniformMatrix4fv(U.vp, false, VP);
    hits = []; glows = []; labels = []; selected = null;
    if (T) { const [val, val2] = BK.start(T.kind); part({ id: 0, type: id, x: 0, y: 0, wires: {}, val, val2 }, 0); }
    else displayModel(d);
    thumbs[key] = cv.toDataURL();
    cam = oldCam; VP = oldVP; selected = oldSel; hits = [];
    return thumbs[key];
  }

  function fit() {                                                    // Kamera auf ESP und Teile ausrichten
    const ps = BK.parts(), a = (cv.clientWidth || 700) / (cv.clientHeight || 580), k = 2 * Math.tan(FOV / 2);
    const x1 = Math.max(560, ...ps.map(p => p.x + BK.TYPES[p.type].w)) + 30, z1 = Math.max(530, ...ps.map(p => p.y + BK.TYPES[p.type].h)) + 20;
    cam = { yaw: 0, pitch: 0.95, tx: x1 / 2, tz: z1 / 2 + 15, dist: Math.min(2600, Math.max(x1 / (k * Math.max(1, a)), z1 * 0.85 / k) * 1.12 + 60) };
    saveCam();
  }

  return {
    ok: true, thumb, fit,
    show(on) {
      cv.style.display = ov.style.display = on ? "" : "none";
      if (on && !shown) { if (!localStorage.getItem("dispsim-cam")) setTimeout(fit, 0); shown = true; raf = requestAnimationFrame(frame); }
      if (!on) { shown = false; cancelAnimationFrame(raf); del.style.display = "none"; }
    },
    camera: () => cam, project: p => project(p),
  };
})();
