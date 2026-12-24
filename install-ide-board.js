// Installiert das Board "Display Simulator (PC)" in die Arduino IDE (Sketchbook/hardware/dispsim/pc)
const fs = require("fs"), path = require("path"), os = require("os");
const root = __dirname;
const zig = path.join(root, "tools", fs.readdirSync(path.join(root, "tools")).find(d => d.startsWith("zig-")), "zig.exe").replace(/\\/g, "/");
const app = path.join(root, "dist-neu", "DisplaySimulator-win32-x64", "DisplaySimulator.exe").replace(/\\/g, "/");
const sketchbook = process.argv[2] || path.join(os.homedir(), "Documents", "Arduino");
const dest = path.join(sketchbook, "hardware", "dispsim", "pc");
function copy(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copy(s, d); else fs.copyFileSync(s, d);
  }
}
fs.rmSync(dest, { recursive: true, force: true });
copy(path.join(root, "ide-board", "pc"), dest);
const pf = path.join(dest, "platform.txt");
for (const f of [pf, path.join(dest, "tools", "launch.ps1")]) fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/@ZIG@/g, zig).replace(/@APP@/g, app));
const demo = path.join(sketchbook, "DisplaySimDemo");
fs.mkdirSync(demo, { recursive: true });
fs.copyFileSync(path.join(root, "ide-board", "examples", "Demo.ino"), path.join(demo, "DisplaySimDemo.ino"));
console.log("Board installiert in:", dest);
console.log("Beispiel-Sketch:", demo);
console.log("Compiler:", zig);
console.log("App:", app);
