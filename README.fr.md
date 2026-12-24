# Display Simulator

[English](README.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md) · [Русский](README.ru.md) · [中文](README.zh.md)

**Essayez vos programmes Arduino et ESP32 avec écrans, boutons et capteurs directement sur votre PC, sans aucun matériel.**

![Vue d’ensemble](docs/en/start.png)

*Les captures montrent l’interface en anglais. Pour le français : **⚙ Settings → Language**, ou choisissez le français dans l’installateur.*

## Fonctions

- **Écrans :** TFT, IPS, OLED, e-paper, Nokia 5110 et LCD à caractères, plus vos propres écrans de toute taille
- **Platine d’essai en 3D :** LED, feu tricolore, moteurs, servo, relais, buzzer, boutons, potentiomètre, joystick et capteurs
- **Vrais sketches Arduino** (`.ino`), compilés et exécutés, aussi depuis l’IDE Arduino
- **Exemples en un clic** qui montent la platine et lancent le programme
- **Cartes :** ESP32 DevKit, Arduino Uno, Arduino Nano, Raspberry Pi Pico (pour le câblage)
- **Recherche automatique des mises à jour**

## Installation

Il faut **Windows 10 ou 11** et l’[**Arduino IDE 2**](https://www.arduino.cc/en/software), gratuit.

1. Installez l’Arduino IDE 2 et lancez-le une fois.
2. Téléchargez `DisplaySimulator-Setup.exe` dans les [Releases](../../releases/latest) et lancez-le.
3. Choisissez la langue et suivez les étapes : dossier d’installation, dossier Arduino, raccourcis.
4. Redémarrez l’IDE Arduino.

L’installateur peut aussi installer **Arduino IDE 2** et la bibliothèque **U8g2** (cases à cocher à l’étape *Options*, téléchargées sur Internet). Projets officiels : [Arduino IDE](https://github.com/arduino/arduino-ide), [U8g2 par olikraus](https://github.com/olikraus/u8g2).

![Installateur](docs/en/setup.png)

L’installateur contient l’application, le compilateur (Zig) et la carte **Display Simulator (PC)**. Ni pilote ni ESP32 nécessaires.
Il n’est pas signé : si Windows affiche « Windows a protégé votre ordinateur », choisissez *Informations complémentaires → Exécuter quand même*.

## Premiers pas

Le plus simple est le bouton **✨ Exemples** dans la barre de titre :

![Exemples](docs/en/beispiele.png)

| Exemple | Ce que vous faites |
|---|---|
| Le bouton allume la LED | maintenir le bouton |
| Feu tricolore | regarder |
| Le potentiomètre tourne le servo | tirer le potentiomètre |
| Alarme de mouvement | cliquer sur le détecteur |
| Affichage sur l’OLED | tirer le potentiomètre |

La fenêtre a trois parties : à **gauche** l’écran et le programme, au **milieu** l’écran ou la platine, à **droite** *Essayer* (petit bac à sable en JavaScript) et *Brancher en vrai* (câbles et code).

## Platine d’essai

![Platine d’essai](docs/en/steckbrett.png)

- **+ Composants** ouvre le catalogue. Un composant est câblé tout de suite.
- **Écran personnalisé :** technologie, pixels, pouces, rond ou rectangulaire.
- **Vue 3D :** glisser = tourner, clic droit glissé = déplacer, molette = zoom, double-clic = réinitialiser la caméra.
- **Schéma :** tirez vous-même les câbles d’une patte à une broche. Un clic sur un câble le retire.

**Ultrasons (HC-SR04) et DHT11/DHT22 :** tirez les boutons pour la distance, la température (rouge) ou l’humidité (bleu). Le sketch les lit avec `pulseIn` et `DHT.h` (inclus).

**BME280, RFID RC522, son et servos :** `Adafruit_BME280.h`, `MFRC522.h` et `Servo.h` / `ESP32Servo.h` sont inclus. Cliquez sur une des deux cartes pour la présenter au lecteur. `tone()` produit un vrai son et, avec Uno, Nano ou Pico, `analogRead` renvoie 0–1023.

![BME280, RFID](docs/en/sensoren.png)

![Catalogue](docs/en/teile.png)

## Vos programmes

**Dans l’application :** *Ouvrir un sketch (.ino) …* ou glissez le fichier dans la fenêtre. Il est recompilé à chaque enregistrement.

**Depuis l’IDE Arduino :** *Outils → Type de carte → Display Simulator → Display Simulator (PC)*, laissez le port vide et cliquez sur **Téléverser**.

Bibliothèques prises en charge (versions PC simplifiées) : `Adafruit_GFX`, `Adafruit_ST7789`, `Adafruit_ST7735`, `Adafruit_ILI9341`, `Adafruit_GC9A01A`, `Adafruit_SSD1306`, `Adafruit_SH110X`, `Adafruit_PCD8544`, `TFT_eSPI` (bases, sans sprites), `LiquidCrystal`, `LiquidCrystal_I2C`, `U8g2` (OLED I2C SSD1306 ; à installer dans l’IDE).

`Serial.println("@btn Nom|commande")` ajoute un bouton dans l’application ; un clic renvoie `commande` à votre programme par Serial.

## Brancher en vrai

Inutile pour simuler. L’onglet indique les câbles entre l’écran choisi et une vraie carte, avec le début du code.

![Brancher en vrai](docs/en/anschliessen.png)

## Mises à jour

Au démarrage puis toutes les 6 heures, l’application cherche une nouvelle version sur GitHub et demande s’il faut la **télécharger et l’installer** ou **plus tard**. À la main : **⚙ Réglages → Rechercher des mises à jour** ou l’icône près de l’horloge. La somme de contrôle est vérifiée avant l’exécution. Cela ne fonctionne que si ce dépôt est public.

## Réglages et désinstallation

**⚙ Réglages** : langue, couleur, *Réduire dans la zone de notification*, vue 3D, platine, câbles, son, préréglages. Avec la réduction activée, **X** garde l’application près de l’horloge ; pour quitter : clic droit sur l’icône → **Quitter**.

Désinstallation : quittez l’application, puis *Paramètres Windows → Applications → Display Simulator → Désinstaller*, ou lancez `uninstall.exe`. Vos sketches sont conservés.

## Problèmes

| Problème | Solution |
|---|---|
| `arduino-cli` introuvable | Installer l’Arduino IDE 2. |
| Carte absente dans l’IDE | Redémarrer complètement l’IDE. |
| La compilation échoue | Lire le message en bas à droite. Souvent une bibliothèque inconnue du simulateur (ex. `FastLED.h`). |
| Un composant ne réagit pas | Vérifier que le programme utilise la bonne broche. |

## Limites

- Le Wi-Fi est simulé : la connexion réussit toujours et `getLocalTime` prend l’heure du PC, mais rien n’est envoyé. `HTTPClient` renvoie une erreur.
- Bluetooth : `BluetoothSerial` passe par la console série. BLE n’est pas simulé.
- Non simulé : registres matériels et temps réel des pilotes d’écran
- Vérifiez les fiches techniques avant de câbler en vrai.

Compiler depuis les sources : voir le [README anglais](README.md#build-from-source).

## Licence

[MIT](LICENSE). Le programme d'installation contient aussi Electron et Zig, fournis avec leurs propres fichiers de licence.
