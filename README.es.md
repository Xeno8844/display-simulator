# Display Simulator

[English](README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español** · [Русский](README.ru.md) · [中文](README.zh.md)

**Prueba programas de Arduino y ESP32 con pantallas, botones y sensores directamente en tu PC, sin ningún hardware.**

![Vista inicial](docs/en/start.png)

*Las capturas muestran la interfaz en inglés. Para español: **⚙ Settings → Language**, o elige español en el instalador.*

## Funciones

- **Pantallas:** TFT, IPS, OLED, e-paper, Nokia 5110 y LCD de caracteres, además de pantallas propias de cualquier tamaño
- **Protoboard en 3D:** LED, semáforo, motores, servo, relé, zumbador, pulsadores, potenciómetro, joystick y sensores
- **Sketches reales de Arduino** (`.ino`), compilados y ejecutados, también desde Arduino IDE
- **Ejemplos con un clic** que montan la placa y arrancan el programa
- **Placas:** ESP32 DevKit, Arduino Uno, Arduino Nano, Raspberry Pi Pico (para el cableado)
- **Búsqueda automática de actualizaciones**

## Instalación

Necesitas **Windows 10 u 11** y el [**Arduino IDE 2**](https://www.arduino.cc/en/software), gratuito.

1. Instala Arduino IDE 2 y ábrelo una vez.
2. Descarga `DisplaySimulator-Setup.exe` de [Releases](../../releases/latest) y ejecútalo.
3. Elige idioma y sigue los pasos: carpeta de instalación, carpeta de Arduino, accesos directos.
4. Reinicia Arduino IDE.

El instalador también puede instalar **Arduino IDE 2** y la biblioteca **U8g2** (casillas en el paso *Opciones*, se descargan de internet). Proyectos oficiales: [Arduino IDE](https://github.com/arduino/arduino-ide), [U8g2 de olikraus](https://github.com/olikraus/u8g2).

![Instalador](docs/en/setup.png)

El instalador incluye la aplicación, el compilador (Zig) y la placa **Display Simulator (PC)**. No hacen falta controladores ni un ESP32.
No está firmado: si Windows dice «Windows protegió su PC», elige *Más información → Ejecutar de todas formas*.

## Primeros pasos

Lo más rápido es el botón **✨ Ejemplos** de la barra de título:

![Ejemplos](docs/en/beispiele.png)

| Ejemplo | Qué haces |
|---|---|
| El pulsador enciende el LED | mantener el pulsador |
| Semáforo | mirar |
| El potenciómetro gira el servo | arrastrar el potenciómetro |
| Alarma de movimiento | hacer clic en el sensor |
| Mostrar en el OLED | arrastrar el potenciómetro |

La ventana tiene tres partes: a la **izquierda** la pantalla y el programa, en el **centro** la pantalla o la protoboard, a la **derecha** *Probar* (pequeño campo de pruebas en JavaScript) y *Conectar de verdad* (cables y código).

## Protoboard

![Protoboard](docs/en/steckbrett.png)

- **+ Piezas** abre el catálogo. La pieza se conecta al momento.
- **Pantalla propia:** tecnología, píxeles, pulgadas, redonda o rectangular.
- **Vista 3D:** arrastrar = girar, arrastrar con botón derecho = mover, rueda = zoom, doble clic = reiniciar cámara.
- **Esquema:** tira los cables tú mismo de una patilla a un pin. Un clic en un cable lo quita.

**Ultrasonidos (HC-SR04) y DHT11/DHT22:** arrastra los mandos para la distancia, la temperatura (rojo) o la humedad (azul). El sketch los lee con `pulseIn` y `DHT.h` (incluida).

**BME280, RFID RC522, sonido y servos:** `Adafruit_BME280.h`, `MFRC522.h` y `Servo.h` / `ESP32Servo.h` están incluidas. Haz clic en una de las dos tarjetas para acercarla al lector. `tone()` suena de verdad y con Uno, Nano o Pico `analogRead` devuelve 0–1023.

![BME280, RFID](docs/en/sensoren.png)

![Catálogo](docs/en/teile.png)

## Tus programas

**En la aplicación:** *Abrir sketch (.ino) …* o arrastra el archivo a la ventana. Se recompila cada vez que lo guardas.

**Desde Arduino IDE:** *Herramientas → Placa → Display Simulator → Display Simulator (PC)*, deja el puerto vacío y pulsa **Subir**.

Bibliotecas compatibles (versiones simplificadas para PC): `Adafruit_GFX`, `Adafruit_ST7789`, `Adafruit_ST7735`, `Adafruit_ILI9341`, `Adafruit_GC9A01A`, `Adafruit_SSD1306`, `Adafruit_SH110X`, `Adafruit_PCD8544`, `TFT_eSPI` (básico, sin sprites), `LiquidCrystal`, `LiquidCrystal_I2C`, `U8g2` (OLED I2C SSD1306; instálala en el IDE).

`Serial.println("@btn Nombre|orden")` añade un botón a la aplicación; al pulsarlo se envía `orden` a tu programa por Serial.

## Conectar de verdad

No hace falta para simular. La pestaña muestra los cables entre la pantalla elegida y una placa real, y el comienzo del código.

![Conectar de verdad](docs/en/anschliessen.png)

## Actualizaciones

Al arrancar y cada 6 horas, la aplicación busca una versión nueva en GitHub y pregunta si quieres **descargarla e instalarla** o hacerlo **más tarde**. A mano: **⚙ Ajustes → Buscar actualizaciones** o el icono junto al reloj. Antes de ejecutar se comprueba la suma de verificación. Solo funciona mientras este repositorio sea público.

## Ajustes y desinstalación

**⚙ Ajustes**: idioma, color, *Al cerrar, seguir en la bandeja*, vista 3D, placa, cables, sonido, preajustes. Con esa opción, **X** deja la aplicación junto al reloj; para salir: clic derecho en el icono → **Salir**.

Desinstalar: cierra la aplicación y ve a *Configuración de Windows → Aplicaciones → Display Simulator → Desinstalar*, o ejecuta `uninstall.exe`. Tus sketches se conservan.

## Problemas

| Problema | Solución |
|---|---|
| No se encuentra `arduino-cli` | Instala Arduino IDE 2. |
| Falta la placa en el IDE | Reinicia el IDE por completo. |
| Falla la compilación | Lee el mensaje abajo a la derecha. A menudo es una biblioteca que el simulador no conoce (p. ej. `FastLED.h`). |
| Una pieza no reacciona | Comprueba que tu programa usa el pin correcto. |

## Límites

- El Wi-Fi es fingido: la conexión siempre funciona y `getLocalTime` usa el reloj del PC, pero no se envía nada. `HTTPClient` devuelve un error.
- Bluetooth: `BluetoothSerial` va a la consola serie. BLE no se simula.
- No se simulan: registros de hardware ni los tiempos reales de los controladores
- Consulta las hojas de datos antes de montar de verdad.

Compilar desde el código: ver el [README en inglés](README.md#build-from-source).

## Licencia

[MIT](LICENSE). El instalador incluye además Electron y Zig, con sus propios archivos de licencia.
