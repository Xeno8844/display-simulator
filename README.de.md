# Display Simulator

**Arduino- und ESP32-Programme mit Display, Tastern und Sensoren direkt am PC ausprobieren – ganz ohne Hardware.**

[English](README.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md) · [Русский](README.ru.md) · [中文](README.zh.md)

![Startansicht](docs/start.png)

## Inhalt

- [Was kann die App?](#was-kann-die-app)
- [Installieren](#installieren)
- [Erste Schritte](#erste-schritte)
- [Steckbrett](#steckbrett)
- [Eigene Programme](#eigene-programme)
- [Echt anschließen](#echt-anschließen)
- [Updates](#updates)
- [Einstellungen](#einstellungen)
- [Deinstallieren](#deinstallieren)
- [Probleme und Lösungen](#probleme-und-lösungen)
- [Grenzen](#grenzen)
- [Selbst bauen](#selbst-bauen)

## Was kann die App?

- **Displays zeigen:** TFT, IPS, OLED, E-Paper, Nokia 5110 und Zeichen-LCDs, auch eigene mit freier Größe
- **Steckbrett in 3D:** LEDs, Ampel, Motoren, Servo, Relais, Summer, Taster, Poti, Joystick und Sensoren anschließen und bedienen
- **Echte Arduino-Sketches** (`.ino`) übersetzen und ausführen, auch direkt aus der Arduino IDE
- **Beispiele zum Anklicken**, die Steckbrett und Programm fertig aufbauen
- **Boards:** ESP32 DevKit, Arduino Uno, Arduino Nano, Raspberry Pi Pico (für die Verdrahtung)
- **Sprachen:** Englisch, Deutsch, Französisch, Spanisch, Russisch, Chinesisch

## Installieren

Du brauchst **Windows 10 oder 11** und die kostenlose [**Arduino IDE 2**](https://www.arduino.cc/en/software).

1. Arduino IDE 2 installieren und einmal starten.
2. Unter [Releases](../../releases) die Datei `DisplaySimulator-Setup.exe` herunterladen und starten.
3. Sprache wählen, dann durch die Schritte klicken: Installationsordner, Arduino-Ordner, Verknüpfungen.
4. Die Arduino IDE einmal neu starten.

Das Setup kann auch **Arduino IDE 2** und die Bibliothek **U8g2** für dich installieren (Häkchen im Schritt *Optionen*, wird aus dem Internet geladen). Offizielle Projekte: [Arduino IDE](https://github.com/arduino/arduino-ide), [U8g2 von olikraus](https://github.com/olikraus/u8g2).

![Setup](docs/setup.png)

Das Setup bringt die App, den Compiler (Zig) und das Board **Display Simulator (PC)** mit. Treiber oder ein ESP32 sind nicht nötig.
Es ist nicht signiert. Meldet Windows „Der Computer wurde geschützt“, geht es über *Weitere Informationen → Trotzdem ausführen*.

## Erste Schritte

Am schnellsten verstehst du die App über **✨ Beispiele** oben in der Titelleiste:

![Beispiele](docs/beispiele.png)

| Beispiel | Was du machst |
|---|---|
| Taster schaltet LED | Taster gedrückt halten |
| Ampel | zuschauen |
| Poti dreht Servo | am Poti ziehen |
| Bewegungs-Alarm | Bewegungsmelder anklicken |
| Anzeige auf dem OLED | am Poti ziehen |

Die App ist dreigeteilt:

1. **Links:** Display wählen, Programm öffnen, Ansicht einstellen.
2. **Mitte:** das Display oder das Steckbrett.
3. **Rechts:** *Ausprobieren* (kleine Spielwiese in JavaScript) und *Echt anschließen* (Kabelliste und Code).

## Steckbrett

![Steckbrett](docs/steckbrett.png)

- **+ Teile** öffnet den Katalog. Ein Teil wird sofort verkabelt.
- **Eigenes Display** (bei den Displays ganz unten): Technik, Pixel, Zoll, rund oder eckig.
- **3D-Ansicht:** ziehen = drehen, Rechtsklick ziehen = verschieben, Mausrad = zoomen, Doppelklick = Kamera zurück.
- **Plan:** Kabel selbst ziehen, vom Beinchen zum Pin. Ein Klick auf ein Kabel entfernt es.
- **Bedienen:** Taster gedrückt halten, Schalter anklicken, Poti und Zahlen-Sensoren ziehen, Joystick am Stick ziehen.

**Ultraschall (HC-SR04) und DHT11/DHT22:** Am Regler ziehst du Abstand, Temperatur (rot) oder Feuchte (blau). Dein Sketch liest die Werte mit `pulseIn` und `DHT.h` (ist dabei, nichts zu installieren).

**BME280, RFID RC522, Ton und Servo:** `Adafruit_BME280.h`, `MFRC522.h` und `Servo.h` / `ESP32Servo.h` sind dabei. Klicke eine der zwei Karten an, um sie an den Leser zu halten. `tone()` macht echten Ton, und bei Uno, Nano oder Pico liefert `analogRead` 0–1023.

![BME280, RFID](docs/sensoren.png)

![Teile-Katalog](docs/teile.png)

## Eigene Programme

**In der App:** *Sketch öffnen (.ino) …* oder die Datei ins Fenster ziehen. Beim Speichern im Editor wird automatisch neu übersetzt.

**Aus der Arduino IDE:** *Werkzeuge → Board → Display Simulator → Display Simulator (PC)* wählen, Port leer lassen, **Hochladen** klicken. Die App öffnet sich und zeigt das Programm.

Unterstützte Bibliotheken (vereinfachte PC-Versionen): `Adafruit_GFX`, `Adafruit_ST7789`, `Adafruit_ST7735`, `Adafruit_ILI9341`, `Adafruit_GC9A01A`, `Adafruit_SSD1306`, `Adafruit_SH110X`, `Adafruit_PCD8544`, `TFT_eSPI` (Grundfunktionen, ohne Sprites), `LiquidCrystal`, `LiquidCrystal_I2C` und `U8g2` (I2C-OLEDs mit SSD1306; U8g2 muss in der Arduino IDE installiert sein).
Außerdem: `Serial`, `millis`, `delay`, `pinMode`, `digitalRead`, `digitalWrite`, `analogRead`, `analogWrite`, `String`.

**Eigene Knöpfe:** `Serial.println("@btn Name|Befehl")` legt in der App einen Knopf an. Ein Klick schickt `Befehl` per Serial an dein Programm zurück.

## Echt anschließen

Zum Simulieren nicht nötig. Der Reiter zeigt, welche Kabel du für das gewählte Display am echten Board verbindest, und den passenden Code-Anfang.

![Echt anschließen](docs/anschliessen.png)

## Updates

Beim Start schaut die App bei GitHub nach, ob es eine neuere Version gibt, und fragt dann: **Herunterladen und installieren** oder **Später**. Von Hand geht es über **⚙ Einstellungen → Nach Updates suchen** oder das Symbol neben der Uhr. Vor dem Installieren wird die Prüfsumme der Datei verglichen. Die App sucht außerdem alle 6 Stunden, solange sie läuft. Die Suche funktioniert nur, solange das Repository öffentlich ist.

## Einstellungen

Oben auf **⚙ Einstellungen**: Sprache, Akzentfarbe, *Beim Schließen in den Infobereich*, 3D-Ansicht, Brettfarbe, Kabel, Beschriftungen, Ton für den Summer und Presets.

Ist *Beim Schließen in den Infobereich* an, läuft die App nach dem **X** neben der Uhr weiter (eventuell unter dem Pfeil `^`). Ganz beenden: Rechtsklick auf das Symbol → **Beenden**.

## Deinstallieren

Erst die App beenden (auch im Infobereich), dann *Windows-Einstellungen → Apps → Display Simulator → Deinstallieren* oder `uninstall.exe` im Installationsordner. Deine Sketches bleiben erhalten.

## Probleme und Lösungen

| Problem | Lösung |
|---|---|
| `arduino-cli nicht gefunden` | Arduino IDE 2 installieren. |
| Board fehlt in der Arduino IDE | IDE komplett neu starten. |
| Kompilieren schlägt fehl | Die Meldung unten rechts lesen. Oft wird eine Bibliothek benutzt, die der Simulator nicht kennt (z. B. `FastLED.h`). |
| Ein Teil reagiert nicht | Prüfen, ob dein Programm den Pin benutzt, an dem das Teil hängt. |
| Setup sagt, die App sei noch offen | Im Infobereich auf **Beenden** klicken. |

## Grenzen

- WLAN ist nur vorgetäuscht: Verbinden klappt immer und `getLocalTime` nimmt die Uhr des PCs, aber es geht nichts raus. `HTTPClient` meldet einen Fehler.
- Bluetooth: `BluetoothSerial` landet in der seriellen Konsole. BLE wird nicht simuliert.
- Nicht simuliert: Hardware-Register und das echte Timing der Display-Treiber
- Die Schaltungen zeigen das übliche Prinzip. Vor dem echten Aufbau die Datenblätter prüfen.

## Selbst bauen

Voraussetzungen: [Node.js](https://nodejs.org), Arduino IDE 2 und [Zig 0.17.1](https://ziglang.org/download/) entpackt nach `tools/zig-x86_64-windows-0.17.1/`.

```
npm install
npm start                  # App aus dem Quellcode starten
node install-ide-board.js  # Board in die Arduino IDE eintragen
npm run build              # App nach dist-neu/ bauen
npm run build:setup        # Setup nach setup/ bauen
```

| Datei | Inhalt |
|---|---|
| `main.js`, `preload.js` | Fenster, Infobereich, Übersetzen und Ausführen der Sketches |
| `index.html`, `theme.css` | Oberfläche und Display-Zeichnung |
| `baukasten.js`, `bk3d.js` | Steckbrett und 3D-Ansicht |
| `updater.js` | Update-Check über die GitHub-Releases |
| `examples.js` | Beispiele zum Anklicken |
| `i18n.js`, `i18n-faq.js` | Übersetzungen |
| `ide-board/` | Board für die Arduino IDE und PC-Bibliotheken |
| `installer/` | Setup und Deinstaller (C#, mit dem Windows-eigenen Compiler gebaut) |

## Lizenz

[MIT](LICENSE). Im Setup stecken außerdem Electron und Zig mit ihren eigenen Lizenzdateien.
