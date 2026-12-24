// Display Simulator - Electron-Hauptprozess
const { shell, app, BrowserWindow, ipcMain, dialog, Tray, Menu } = require("electron");
const updater = require("./updater");
const path = require("path");
const fs = require("fs");
const { spawn, execFile } = require("child_process");
const os = require("os");

let win = null, child = null, curProg = null, runFile = null;
let curW = 240, curH = 320, queue = [], partial = "";

function progFromArgs(argv) {
  const i = argv.indexOf("--program");
  return i >= 0 ? (argv.slice(i + 1).find(a => !a.startsWith("--")) || null) : null;  // Electron kann eigene Flags dazwischenschieben
}
// Vom Setup gewaehlte Sprache (language.txt neben der EXE)
function installedLang() { try { return fs.readFileSync(path.join(path.dirname(process.execPath), "language.txt"), "utf8").trim(); } catch { return "en"; } }
function send(ch, ...a) { if (win && !win.isDestroyed()) win.webContents.send(ch, ...a); }

function stopProgram() {
  if (child) { try { child.removeAllListeners("exit"); child.kill(); } catch {} child = null; }
  if (runFile) { const f = runFile; runFile = null; setTimeout(() => fs.unlink(f, () => {}), 500); }
  queue = []; partial = "";
}

function dlog(m) { try { fs.mkdirSync(path.join(app.getPath("temp"), "display-simulator"), { recursive: true }); fs.appendFileSync(path.join(app.getPath("temp"), "display-simulator", "log.txt"), new Date().toISOString() + " " + m + "\n"); } catch {} }
function startProgram(p, label) {
  dlog("start " + p);
  stopProgram();
  if (!p || !fs.existsSync(p)) { dlog("nicht gefunden"); send("sim-state", { running: false, error: "Datei nicht gefunden: " + p }); return; }
  curProg = p;
  // Kopie ausfuehren, damit die IDE die Original-Datei beim naechsten Build ueberschreiben kann
  const dir = path.join(app.getPath("temp"), "display-simulator");
  fs.mkdirSync(dir, { recursive: true });
  runFile = path.join(dir, "prog-" + Date.now() + ".exe");
  try { fs.copyFileSync(p, runFile); } catch (e) { send("sim-state", { running: false, error: e.message }); return; }
  const env = { ...process.env, SIM_W: String(curW), SIM_H: String(curH) };
  const c = child = spawn(runFile, [], { env, stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
  c.stdin.on("error", () => {});
  c.stdout.setEncoding("latin1");
  c.stdout.on("data", d => {
    partial += d; const parts = partial.split("\n"); partial = parts.pop();
    for (const l of parts) queue.push(l.replace(/\r$/, ""));
  });
  c.stderr.on("data", d => queue.push("[stderr] " + String(d).trim()));
  c.on("error", e => dlog("spawn-error " + e.message) || send("sim-state", { running: false, error: e.message }));
  c.on("exit", code => {
    if (child !== c) return;
    child = null;
    setTimeout(() => send("sim-state", { running: false, code, name: label || path.basename(p) }), 60);
  });
  send("sim-state", { running: true, name: label || path.basename(p), path: p });
}


/* ---------- Arduino-Sketch (.ino) direkt oeffnen, kompilieren, ausfuehren ---------- */
let curSketch = null, sketchWatcher = null, reloadTimer = null, compiling = false, recompileAgain = false;

function findCli() {
  const c = [];
  if (process.env.ARDUINO_CLI) c.push(process.env.ARDUINO_CLI);
  const rel = path.join("Arduino IDE", "resources", "app", "lib", "backend", "resources", "arduino-cli.exe");
  if (process.env.LOCALAPPDATA) c.push(path.join(process.env.LOCALAPPDATA, "Programs", rel));
  if (process.env.ProgramFiles) c.push(path.join(process.env.ProgramFiles, rel));
  if (process.env["ProgramFiles(x86)"]) c.push(path.join(process.env["ProgramFiles(x86)"], rel));
  for (const f of c) if (f && fs.existsSync(f)) return f;
  return "arduino-cli";   // evtl. im PATH
}

function sketchDirFor(ino) {
  // Arduino verlangt: Ordnername == Sketchname
  const name = path.basename(ino, ".ino"), dir = path.dirname(ino);
  if (path.basename(dir) === name) return dir;
  const tmp = path.join(app.getPath("temp"), "display-simulator", "sketch", name);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isFile()) fs.copyFileSync(path.join(dir, e.name), path.join(tmp, e.name === path.basename(ino) ? name + ".ino" : e.name));
  return tmp;
}

function watchSketch(ino) {
  if (sketchWatcher) { try { sketchWatcher.close(); } catch {} sketchWatcher = null; }
  try {
    sketchWatcher = fs.watch(path.dirname(ino), { persistent: false }, (ev, f) => {
      if (!f || !/\.(ino|h|hpp|c|cpp)$/i.test(f)) return;
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => { send("sim-state", { running: false, info: "Änderung erkannt – kompiliere neu …" }); compileAndRun(ino); }, 700);
    });
  } catch (e) { dlog("watch-error " + e.message); }
}

function compileAndRun(ino) {
  if (compiling) { recompileAgain = true; return; }
  compiling = true;
  const name = path.basename(ino, ".ino");
  stopProgram();
  send("sim-state", { running: false, compiling: true, name });
  let dir;
  try { dir = sketchDirFor(ino); } catch (e) { compiling = false; send("sim-state", { running: false, error: "Sketch-Ordner nicht lesbar: " + e.message }); return; }
  const out = path.join(app.getPath("temp"), "display-simulator", "build-" + name);
  fs.mkdirSync(out, { recursive: true });
  execFile(findCli(), ["compile", "--fqbn", "dispsim:pc:sim", "--output-dir", out, dir], { maxBuffer: 64 * 1024 * 1024, windowsHide: true }, (err, so, se) => {
    compiling = false;
    const text = (String(so || "") + "\n" + String(se || "")).trim();
    dlog("compile " + (err ? "FEHLER " : "ok ") + name);
    if (err) {
      let hint = "";
      if (err.code === "ENOENT") hint = "arduino-cli nicht gefunden. Bitte die Arduino IDE 2 installieren (sie bringt arduino-cli mit).";
      else if (/platform|Unknown FQBN|dispsim/i.test(text) && !/error:/i.test(text)) hint = "Das Board „Display Simulator“ ist nicht in der Arduino-Umgebung installiert. Einmalig im Ordner display-sim ausführen:  node install-ide-board.js";
      send("sim-state", { running: false, error: "✖ Kompilieren fehlgeschlagen" + (hint ? "\n" + hint : "") + "\n" + text.split("\n").slice(-25).join("\n") });
    } else {
      const elf = path.join(out, name + ".ino.elf");
      if (fs.existsSync(elf)) startProgram(elf, name + ".ino");
      else send("sim-state", { running: false, error: "Kompiliert, aber keine Programmdatei gefunden: " + elf });
    }
    if (recompileAgain) { recompileAgain = false; compileAndRun(ino); }
  });
}

function openAny(p) {
  if (!p) return;
  if (/\.ino$/i.test(p)) { curSketch = p; watchSketch(p); compileAndRun(p); }
  else { curSketch = null; if (sketchWatcher) { try { sketchWatcher.close(); } catch {} sketchWatcher = null; } startProgram(p); }
}

/* ---------- Infobereich: das X versteckt das Fenster, statt die App zu beenden ---------- */
let tray = null, toTray = true, quitting = false;
const trayFile = () => path.join(app.getPath("userData"), "tray.json");
let uiLang = "en", checking = false;
async function checkUpdate(manual) {
  if (checking) return;
  checking = true;
  try { await updater.check({ app, dialog, shell, win, lang: uiLang, manual }); } finally { checking = false; }
}
function trayMenu(lang) {
  uiLang = lang;
  const upd = { de: "Nach Updates suchen", fr: "Rechercher des mises à jour", es: "Buscar actualizaciones", ru: "Проверить обновления", zh: "检查更新" }[lang] || "Check for updates";
  const [open, quit] = { de: ["Öffnen", "Beenden"], fr: ["Ouvrir", "Quitter"], es: ["Abrir", "Salir"], ru: ["Открыть", "Выход"], zh: ["打开", "退出"] }[lang] || ["Open", "Quit"];
  tray.setContextMenu(Menu.buildFromTemplate([{ label: open, click: raise }, { label: upd, click: () => { raise(); checkUpdate(true); } }, { label: quit, click: () => app.quit() }]));
}
function setupTray() {
  try { toTray = JSON.parse(fs.readFileSync(trayFile(), "utf8")).toTray !== false; } catch {}
  tray = new Tray(path.join(__dirname, "logo.ico"));
  tray.setToolTip("Display Simulator " + app.getVersion().replace(/\.0$/, ""));
  tray.on("click", raise);
  trayMenu(installedLang());
  app.on("before-quit", () => quitting = true);
  ipcMain.handle("get-tray", () => toTray);
  ipcMain.on("set-tray", (e, v) => { toTray = !!v; try { fs.writeFileSync(trayFile(), JSON.stringify({ toTray })); } catch {} });
  ipcMain.on("check-update", () => checkUpdate(true));
  ipcMain.on("set-lang", (e, v) => trayMenu(String(v)));
}

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(__dirname, "logo.ico"), width: 1400, height: 840, minWidth: 980, minHeight: 640, title: "Display Simulator", autoHideMenuBar: true,
    backgroundColor: "#1c1c1e",
    titleBarStyle: "hidden",
    titleBarOverlay: { color: "#1c1c1e", symbolColor: "#f5f5f7", height: 38 },
    webPreferences: { additionalArguments: ["--ui-lang=" + installedLang(), "--app-version=" + app.getVersion()], preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, "index.html"));
  win.on("close", e => { if (toTray && !quitting) { e.preventDefault(); win.hide(); } });
  win.on("closed", () => { win = null; stopProgram(); });
  win.webContents.once("did-finish-load", () => win.webContents.executeJavaScript("UI.lang").then(trayMenu).catch(() => {}));
}

function raise() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.setAlwaysOnTop(true); win.focus(); win.setAlwaysOnTop(false);
}

app.setAppUserModelId("DisplaySimulator.App");   // eigenes Taskleisten-Symbol, nicht das von Electron
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (e, argv) => { dlog("second-instance " + JSON.stringify(argv)); raise(); const p = progFromArgs(argv); if (p) openAny(p); });
  app.whenReady().then(() => {
    setupTray();
    createWindow();
    const p = progFromArgs(process.argv);
    if (p) win.webContents.once("did-finish-load", () => openAny(p));
    if (!process.argv.includes("--shot")) setTimeout(() => checkUpdate(false), 6000);   // beim Start still pruefen, nur bei neuer Version fragen
    if (!process.argv.includes("--shot")) setInterval(() => checkUpdate(false), 6 * 3600 * 1000);   // und alle 6 Stunden, solange die App laeuft
    const si = process.argv.indexOf("--shot");   // Testhilfe: Screenshot speichern und beenden
    if (si >= 0) setTimeout(async () => { const ei = process.argv.indexOf("--eval"); if (ei >= 0) { await win.webContents.executeJavaScript(process.argv[ei + 1]).catch(() => {}); await new Promise(r => setTimeout(r, 600)); } win.webContents.capturePage().then(img => { fs.writeFileSync(process.argv[si + 1], img.toPNG()); app.quit(); }); }, 4500);
    setInterval(() => { if (queue.length) send("sim-lines", queue.splice(0, queue.length)); }, 16);
  });
  app.on("window-all-closed", () => { stopProgram(); app.quit(); });
}

ipcMain.handle("open-program", async () => {
  const title = await win.webContents.executeJavaScript('UI.tr("Arduino-Sketch (.ino) oder Programm wählen")');
  const r = await dialog.showOpenDialog(win, { title, filters: [{ name: "Arduino-Sketch", extensions: ["ino"] }, { name: "Kompiliertes Programm", extensions: ["elf", "exe"] }], properties: ["openFile"] });
  if (!r.canceled && r.filePaths[0]) openAny(r.filePaths[0]);
});
ipcMain.on("open-path", (e, p) => openAny(String(p)));
// Beispiel als .ino in den App-Daten ablegen (dort kann man es bearbeiten); Aenderungen bleiben als .bak
ipcMain.on("open-example", (e, name, code) => {
  if (!/^[A-Za-z]{3,30}$/.test(name)) return;
  try {
    const dir = path.join(app.getPath("userData"), "examples", name), file = path.join(dir, name + ".ino");
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(file) && fs.readFileSync(file, "utf8") !== String(code)) fs.copyFileSync(file, file + ".bak");
    fs.writeFileSync(file, String(code));
    openAny(file);
  } catch (err) { send("sim-state", { running: false, error: err.message }); }
});
ipcMain.on("reload-sketch", () => { if (curSketch) compileAndRun(curSketch); else if (curProg) startProgram(curProg); });
ipcMain.on("stop-program", () => { clearTimeout(reloadTimer); stopProgram(); send("sim-state", { running: false, stopped: true }); });
ipcMain.on("restart-program", () => { if (curProg) startProgram(curProg); });
ipcMain.on("set-display", (e, w, h) => { curW = w | 0; curH = h | 0; });
ipcMain.on("send-input", (e, line) => { if (child && child.stdin.writable) child.stdin.write(String(line) + "\n"); });
