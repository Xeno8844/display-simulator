"use strict";
/* Update-Check ueber die GitHub-Releases. Ohne Zugangsschluessel: funktioniert nur bei oeffentlichem Repository. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const REPO = "Xeno8844/display-simulator";
const API = `https://api.github.com/repos/${REPO}/releases/latest`;
const PAGE = `https://github.com/${REPO}/releases/latest`;
const ASSET = "DisplaySimulator-Setup.exe";

// Reihenfolge: available, ask, install, later, openPage, latest, failed, downloading
const TEXT = {
  en: ["Version {v} is available.", "Download and install it now?", "Download and install", "Later", "Open download page", "You have the latest version.", "Could not check for updates.", "The download failed."],
  de: ["Version {v} ist da.", "Jetzt herunterladen und installieren?", "Herunterladen und installieren", "Später", "Download-Seite öffnen", "Du hast die neueste Version.", "Die Suche nach Updates ging nicht.", "Der Download ist fehlgeschlagen."],
  fr: ["La version {v} est disponible.", "La télécharger et l’installer ?", "Télécharger et installer", "Plus tard", "Ouvrir la page de téléchargement", "Vous avez la dernière version.", "Impossible de chercher des mises à jour.", "Le téléchargement a échoué."],
  es: ["La versión {v} está disponible.", "¿Descargarla e instalarla ahora?", "Descargar e instalar", "Más tarde", "Abrir página de descarga", "Tienes la última versión.", "No se pudo buscar actualizaciones.", "La descarga falló."],
  ru: ["Доступна версия {v}.", "Скачать и установить сейчас?", "Скачать и установить", "Позже", "Открыть страницу загрузки", "У вас последняя версия.", "Не удалось проверить обновления.", "Загрузка не удалась."],
  zh: ["新版本 {v} 可用。", "现在下载并安装吗？", "下载并安装", "稍后", "打开下载页面", "当前已是最新版本。", "无法检查更新。", "下载失败。"],
};

function newer(tag, current) {
  const n = s => String(s).replace(/^v/i, "").split(".").map(x => parseInt(x, 10) || 0);
  const a = n(tag), b = n(current);
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  return false;
}
// Nur das Setup aus diesem Repository, und nur mit Pruefsumme
function setupAsset(release) {
  const a = (release.assets || []).find(x => x.name === ASSET);
  return a && String(a.browser_download_url).startsWith(`https://github.com/${REPO}/releases/download/`) && /^sha256:[0-9a-f]{64}$/.test(a.digest || "") ? a : null;
}

let asked = null;   // nach "Spaeter" nicht bei jeder Suche erneut fragen
async function check({ app, dialog, shell, win, lang, manual }) {
  const [available, ask, install, later, openPage, latest, failed, broken] = TEXT[lang] || TEXT.en;
  const box = o => dialog.showMessageBox(win, { title: "Display Simulator", noLink: true, ...o });
  let release;
  try {
    const r = await fetch(API, { headers: { "User-Agent": "DisplaySimulator", Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    release = await r.json();
  } catch { if (manual) await box({ type: "info", message: failed }); return; }
  if (!newer(release.tag_name, app.getVersion())) { if (manual) await box({ type: "info", message: latest }); return; }

  if (!manual && asked === release.tag_name) return;
  asked = release.tag_name;
  // Installiert = uninstall.exe liegt eine Ebene ueber der App. Sonst nur die Download-Seite oeffnen.
  const root = path.dirname(path.dirname(process.execPath));
  const asset = fs.existsSync(path.join(root, "uninstall.exe")) ? setupAsset(release) : null;
  const { response } = await box({ type: "info", message: available.replace("{v}", String(release.tag_name).replace(/^v/i, "")), detail: asset ? ask : "", buttons: [asset ? install : openPage, later], defaultId: 0, cancelId: 1 });
  if (response !== 0) return;
  if (!asset) return shell.openExternal(PAGE);
  try {
    win?.setProgressBar(2);
    const r = await fetch(asset.browser_download_url, { headers: { "User-Agent": "DisplaySimulator" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = Buffer.from(await r.arrayBuffer());
    if ("sha256:" + crypto.createHash("sha256").update(data).digest("hex") !== asset.digest) throw new Error("Pruefsumme falsch");
    const file = path.join(app.getPath("temp"), ASSET);
    fs.writeFileSync(file, data);
    const args = ["/dir=" + root, "/lang=" + lang], note = path.join(root, "sketchbook.txt");
    if (fs.existsSync(note)) args.push("/sketchbook=" + fs.readFileSync(note, "utf8").trim());
    await new Promise((ok, no) => { const p = require("child_process").spawn(file, args, { detached: true, stdio: "ignore" }); p.once("error", no); p.once("spawn", () => { p.unref(); ok(); }); });
    app.quit();
  } catch (e) { win?.setProgressBar(-1); await box({ type: "error", message: broken, detail: e.message }); }
}

module.exports = { check, newer, setupAsset };
