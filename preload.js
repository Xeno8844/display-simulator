const { contextBridge, ipcRenderer, webUtils } = require("electron");
contextBridge.exposeInMainWorld("uiDefaultLang", (process.argv.find(a => a.startsWith("--ui-lang=")) || "").slice(10) || "en");
contextBridge.exposeInMainWorld("simBridge", {
  onLines: cb => ipcRenderer.on("sim-lines", (e, lines) => cb(lines)),
  onState: cb => ipcRenderer.on("sim-state", (e, s) => cb(s)),
  openPath: f => { try { ipcRenderer.send("open-path", webUtils.getPathForFile(f)); } catch {} },
  reload: () => ipcRenderer.send("reload-sketch"),
  openProgram: () => ipcRenderer.invoke("open-program"),
  stop: () => ipcRenderer.send("stop-program"),
  restart: () => ipcRenderer.send("restart-program"),
  setDisplay: (w, h) => ipcRenderer.send("set-display", w, h),
  sendInput: line => ipcRenderer.send("send-input", line),
  openExample: (name, code) => ipcRenderer.send("open-example", name, code),
  getTray: () => ipcRenderer.invoke("get-tray"),
  setTray: v => ipcRenderer.send("set-tray", v),
  version: (process.argv.find(a => a.startsWith("--app-version=")) || "=").split("=")[1],
  checkUpdate: () => ipcRenderer.send("check-update"),
  setLang: v => ipcRenderer.send("set-lang", v)
});
