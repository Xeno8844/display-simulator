# Display Simulator

**English** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Русский](README.ru.md) · [中文](README.zh.md)

**Try Arduino and ESP32 programs with displays, buttons and sensors right on your PC, without any hardware.**

The app is available in English (default), German, French, Spanish, Russian and Chinese. The source code comments are written in German.

![Start view](docs/en/start.png)

## Contents

- [Features](#features)
- [Installation](#installation)
- [Getting started](#getting-started)
- [Breadboard](#breadboard)
- [Your own programs](#your-own-programs)
- [Build it for real](#build-it-for-real)
- [Updates](#updates)
- [Settings](#settings)
- [Uninstall](#uninstall)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)
- [Build from source](#build-from-source)

## Features

- **Displays:** TFT, IPS, OLED, e-paper, Nokia 5110 and character LCDs, plus custom ones in any size
- **3D breadboard:** connect and operate LEDs, traffic light, motors, servo, relay, buzzer, buttons, potentiometer, joystick and sensors
- **Real Arduino sketches** (`.ino`) are compiled and run, also straight from the Arduino IDE
- **One-click examples** that set up the breadboard and the program for you
- **Boards:** ESP32 DevKit, Arduino Uno, Arduino Nano, Raspberry Pi Pico (for wiring)
- **Automatic update check**

## Installation

You need **Windows 10 or 11** and the free [**Arduino IDE 2**](https://www.arduino.cc/en/software).

1. Install Arduino IDE 2 and start it once.
2. Download `DisplaySimulator-Setup.exe` from [Releases](../../releases/latest) and run it.
3. Choose a language and follow the steps: install folder, Arduino folder, shortcuts.
4. Restart the Arduino IDE once.

The setup can also install **Arduino IDE 2** and the **U8g2** library for you (tick boxes in the *Options* step, downloaded from the internet). Official projects: [Arduino IDE](https://github.com/arduino/arduino-ide), [U8g2 by olikraus](https://github.com/olikraus/u8g2).

![Setup](docs/en/setup.png)

The setup includes the app, the compiler (Zig) and the board **Display Simulator (PC)**. No drivers and no ESP32 are needed.
It is not code-signed. If Windows says "Windows protected your PC", choose *More info → Run anyway*.

## Getting started

The quickest way to understand the app is **✨ Examples** in the title bar:

![Examples](docs/en/beispiele.png)

| Example | What you do |
|---|---|
| Button switches LED | hold the button |
| Traffic light | just watch |
| Potentiometer turns servo | drag the potentiometer |
| Motion alarm | click the motion sensor |
| Show it on the OLED | drag the potentiometer |

The window has three parts:

1. **Left:** choose a display, open a program, adjust the view.
2. **Middle:** the display or the breadboard.
3. **Right:** *Try it* (a small JavaScript playground) and *Build it for real* (wiring list and code).

## Breadboard

![Breadboard](docs/en/steckbrett.png)

- **+ Parts** opens the catalog. A part is wired right away.
- **Custom display** (at the end of the displays): technology, pixels, inches, round or rectangular.
- **3D view:** drag = rotate, right-drag = pan, mouse wheel = zoom, double-click = reset camera.
- **Schematic:** draw wires yourself from a leg to a pin. Click a wire to remove it.
- **Operate:** hold buttons, click switches, drag potentiometers, value sensors and the joystick.

**Ultrasonic (HC-SR04) and DHT11/DHT22:** drag the knob for distance, temperature (red) or humidity (blue). Your sketch reads them with `pulseIn` and `DHT.h` (included, nothing to install).

**BME280, RFID RC522, sound and servos:** `Adafruit_BME280.h`, `MFRC522.h` and `Servo.h` / `ESP32Servo.h` are included. Click one of the two cards to hold it to the reader. `tone()` plays real sound, and with an Uno, Nano or Pico selected `analogRead` returns 0–1023.

![BME280, RFID](docs/en/sensoren.png)

![Parts catalog](docs/en/teile.png)

## Your own programs

**In the app:** *Open sketch (.ino) …* or drag the file into the window. It is recompiled whenever you save it in your editor.

**From the Arduino IDE:** choose *Tools → Board → Display Simulator → Display Simulator (PC)*, leave the port empty and click **Upload**. The app opens and shows the program.

Supported libraries (simplified PC versions): `Adafruit_GFX`, `Adafruit_ST7789`, `Adafruit_ST7735`, `Adafruit_ILI9341`, `Adafruit_GC9A01A`, `Adafruit_SSD1306`, `Adafruit_SH110X`, `Adafruit_PCD8544`, `TFT_eSPI` (basics, no sprites), `LiquidCrystal`, `LiquidCrystal_I2C` and `U8g2` (I2C OLEDs with SSD1306; U8g2 must be installed in the Arduino IDE).
Also: `Serial`, `millis`, `delay`, `pinMode`, `digitalRead`, `digitalWrite`, `analogRead`, `analogWrite`, `String`.

**Your own buttons:** `Serial.println("@btn Name|command")` adds a button to the app. Clicking it sends `command` back to your program over serial.

## Build it for real

Not needed for simulating. This tab shows which wires connect the selected display to a real board, and how the code starts.

![Build it for real](docs/en/anschliessen.png)

## Updates

At start, and every 6 hours while it is running, the app asks GitHub for a newer release. If there is one you can **Download and install** it or choose **Later**. You can also check by hand with **⚙ Settings → Check for updates** or the icon next to the clock. The file's checksum is verified before it is run. The check only works while this repository is public.

## Settings

**⚙ Settings**: language, accent color, *Keep running in tray on close*, 3D view, board color, wires, labels, buzzer sound and presets.

With *Keep running in tray on close* switched on, the app stays next to the clock after you press **X** (maybe behind the `^` arrow). To quit, right-click the icon → **Quit**.

## Uninstall

Quit the app first (also in the tray), then *Windows Settings → Apps → Display Simulator → Uninstall*, or run `uninstall.exe` in the install folder. Your sketches are kept.

## Troubleshooting

| Problem | Solution |
|---|---|
| `arduino-cli` not found | Install Arduino IDE 2. |
| Board missing in the Arduino IDE | Restart the IDE completely. |
| Compiling fails | Read the message at the bottom right. Often the sketch uses a library the simulator does not know (for example `FastLED.h`). |
| A part does not react | Check that your program uses the pin the part is connected to. |
| Setup says the app is still open | Choose **Quit** in the tray. |

## Limitations

- Wi-Fi is only pretended: connecting always works and `getLocalTime` uses the PC clock, but nothing is sent. `HTTPClient` requests return an error.
- Bluetooth: `BluetoothSerial` goes to the serial console. BLE is not simulated.
- Not simulated: hardware registers and the real timing of display drivers
- The circuits show the usual principle. Check the data sheets before building them for real.

## Build from source

You need [Node.js](https://nodejs.org), Arduino IDE 2 and [Zig 0.17.1](https://ziglang.org/download/) unpacked to `tools/zig-x86_64-windows-0.17.1/`.

```
npm install
npm start                  # run the app from source
node install-ide-board.js  # add the board to the Arduino IDE
npm run build              # build the app into dist-neu/
npm run build:setup        # build the setup into setup/
```

| File | Content |
|---|---|
| `main.js`, `preload.js` | window, tray, compiling and running sketches |
| `updater.js` | update check via GitHub releases |
| `index.html`, `theme.css` | user interface and display rendering |
| `baukasten.js`, `bk3d.js` | breadboard and 3D view |
| `examples.js` | one-click examples |
| `i18n.js`, `i18n-faq.js` | translations |
| `ide-board/` | board for the Arduino IDE and PC libraries |
| `installer/` | setup and uninstaller (C#, built with the compiler that ships with Windows) |

## License

[MIT](LICENSE). The setup also contains Electron and Zig, which come with their own license files.
