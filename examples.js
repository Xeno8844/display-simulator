"use strict";
/* Beispiele zum Anklicken: Steckbrett (ESP32) und passendes Arduino-Programm in einem Schritt. */
const EXAMPLE_PROJECTS = [
  { id: "ButtonLed", icon: "🔘", title: "Taster schaltet LED", what: "Solange du den Taster drückst, leuchtet die LED.",
    todo: "Halte den Taster auf dem Steckbrett gedrückt.",
    parts: [["button", { S: "4" }], ["led", { "+": "13" }]],
    code: `// Hold the button -> the LED lights up
const int BUTTON = 4;   // button to GND
const int LED = 13;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);   // LOW while pressed
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, digitalRead(BUTTON) == LOW);
  delay(10);
}
` },
  { id: "TrafficLight", icon: "🚦", title: "Ampel", what: "Die Ampel schaltet von allein durch.", todo: "Zuschauen. Die Zeiten kannst du im Programm ändern.",
    parts: [["ampel", { R: "25", Y: "26", G: "27" }]],
    code: `// A traffic light
const int RED = 25, YELLOW = 26, GREEN = 27;

void show(bool r, bool y, bool g, int ms) {
  digitalWrite(RED, r); digitalWrite(YELLOW, y); digitalWrite(GREEN, g);
  delay(ms);
}

void setup() {
  pinMode(RED, OUTPUT); pinMode(YELLOW, OUTPUT); pinMode(GREEN, OUTPUT);
}

void loop() {
  show(1, 0, 0, 2000);   // red
  show(1, 1, 0, 800);    // red + yellow
  show(0, 0, 1, 2000);   // green
  show(0, 1, 0, 800);    // yellow
}
` },
  { id: "PotServo", icon: "🎛️", title: "Poti dreht Servo", what: "Mit dem Drehregler stellst du den Winkel ein.", todo: "Ziehe am Poti und beobachte den Servo.",
    parts: [["poti", { SIG: "34" }], ["servo", { SIG: "18" }]],
    code: `// Potentiometer sets the servo angle
// Note: simulator version. On a real ESP32 use the ESP32Servo library.
const int POT = 34;
const int SERVO = 18;

void setup() {
  pinMode(SERVO, OUTPUT);
}

void loop() {
  int value = analogRead(POT);                      // 0..4095
  analogWrite(SERVO, map(value, 0, 4095, 0, 255));  // simulator: 0..255 = 0..180 degrees
  delay(20);
}
` },
  { id: "MotionAlarm", icon: "🚨", title: "Bewegungs-Alarm", what: "Erkennt der Melder Bewegung, blinkt die LED und der Summer geht.", todo: "Klicke den Bewegungsmelder an. Ton: in den Einstellungen einschalten.",
    parts: [["pir", { OUT: "27" }], ["buzzer", { SIG: "26" }], ["led", { "+": "13" }]],
    code: `// Motion alarm
const int PIR = 27, BUZZER = 26, LED = 13;

void setup() {
  pinMode(PIR, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(PIR) == HIGH) {
    digitalWrite(LED, HIGH); digitalWrite(BUZZER, HIGH); delay(150);
    digitalWrite(LED, LOW);  digitalWrite(BUZZER, LOW);  delay(150);
  } else {
    digitalWrite(LED, LOW);  digitalWrite(BUZZER, LOW);  delay(20);
  }
}
` },
  { id: "OledBar", icon: "📟", title: "Anzeige auf dem OLED", what: "Das kleine Display zeigt den Poti-Wert als Balken.", todo: "Ziehe am Poti. Oben auf „Display“ siehst du die Anzeige groß.",
    display: "ssd1306", parts: [["display", {}], ["poti", { SIG: "34" }]],
    code: `// Potentiometer value as a bar on a 0.96" OLED
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
const int POT = 34;

void setup() {
  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  int percent = map(analogRead(POT), 0, 4095, 0, 100);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(30, 8);
  display.print(percent);
  display.print(" %");
  display.drawRect(4, 40, 120, 16, SSD1306_WHITE);
  display.fillRect(6, 42, percent * 116 / 100, 12, SSD1306_WHITE);
  display.display();
  delay(50);
}
` },
];

(() => {
  const style = document.createElement("style");
  style.textContent = `
    #ex-open { -webkit-app-region:no-drag; margin-left:8px; padding:3px 11px; font-size:12px; }
    #ex-dlg { width:min(560px,92vw); max-height:86vh; overflow:auto; border:1px solid var(--line); border-radius:18px; background:#242429; color:var(--fg); padding:18px; box-shadow:0 30px 90px #000c; }
    #ex-dlg::backdrop { background:rgba(0,0,0,.6); backdrop-filter:blur(4px); }
    #ex-dlg .head { display:flex; justify-content:space-between; align-items:center; } #ex-dlg h2 { margin:0; font-size:17px; }
    #ex-dlg p { color:var(--dim); font-size:12.5px; margin:6px 0 12px; }
    #ex-dlg .ex { display:grid; grid-template-columns:44px 1fr; gap:2px 12px; width:100%; text-align:left; white-space:normal; padding:12px; margin-bottom:8px; border-radius:13px; cursor:pointer; }
    #ex-dlg .ex i { grid-row:span 2; font-style:normal; font-size:28px; align-self:center; } #ex-dlg .ex small { color:var(--dim); font-weight:400; font-size:12px; }
    #ex-tip { position:fixed; left:50%; bottom:52px; transform:translateX(-50%); z-index:5; display:flex; align-items:center; gap:10px; max-width:640px; padding:9px 10px 9px 15px; border-radius:13px; background:#1f3a63; border:1px solid var(--acc); box-shadow:0 12px 40px #000a; font-size:13px; }
    #ex-tip[hidden] { display:none; } #ex-tip button { white-space:nowrap; padding:4px 10px; font-size:12px; }`;
  document.head.appendChild(style);

  const open = document.createElement("button"); open.id = "ex-open"; open.textContent = "✨ Beispiele";
  document.getElementById("titlebar").appendChild(open);
  const dlg = document.createElement("dialog"); dlg.id = "ex-dlg";
  dlg.innerHTML = `<div class="head"><h2>Beispiele</h2><button data-x>✕</button></div>
    <p>Ein Klick baut das Steckbrett auf und startet das Programm.</p>
    ${EXAMPLE_PROJECTS.map(e => `<button class="ex" data-ex="${e.id}"><i>${e.icon}</i><b>${e.title}</b><small>${e.what}</small></button>`).join("")}`;
  const tip = document.createElement("div"); tip.id = "ex-tip"; tip.hidden = true;
  tip.innerHTML = `<span></span><button data-undo>Altes Brett zurück</button><button data-x>✕</button>`;
  document.body.append(dlg, tip);

  let before = null;
  function start(id) {
    const e = EXAMPLE_PROJECTS.find(x => x.id === id); if (!e) return;
    if (e.display) { $("sel-display").value = e.display; $("sel-display").onchange(); }
    document.querySelector('#bk-switch button[data-v="1"]').click();
    const old = BK.load(e.parts);
    if (tip.hidden) before = old;                       // beim Weiterklicken das eigene Brett behalten
    tip.querySelector("span").textContent = e.todo; tip.hidden = false;
    window.simBridge?.openExample(e.id, e.code);
  }
  open.onclick = () => dlg.showModal();
  dlg.onclick = ev => {
    if (ev.target === dlg || ev.target.closest("[data-x]")) return dlg.close();
    const b = ev.target.closest("[data-ex]"); if (b) { dlg.close(); start(b.dataset.ex); }
  };
  tip.onclick = ev => {
    if (ev.target.closest("[data-undo]")) { window.simBridge?.stop(); BK.restore(before); }
    if (ev.target.closest("button")) tip.hidden = true;
  };
  window.startExample = start;
})();
