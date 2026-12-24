"use strict";
/* Oberflaechensprache. Im Code steht Deutsch; hier wird beim Anzeigen uebersetzt.
   Reihenfolge je Zeile: Deutsch | English | Français | Español | Русский | 中文  (leer = wie Deutsch) */
const UI = (() => {
  const LANGS = [["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"], ["ru", "Русский"], ["zh", "中文"]];
  const ROWS = `
⚙ Einstellungen|⚙ Settings|⚙ Réglages|⚙ Ajustes|⚙ Настройки|⚙ 设置
❓ Hilfe|❓ Help|❓ Aide|❓ Ayuda|❓ Помощь|❓ 帮助
Display|Display|Écran|Pantalla|Дисплей|显示屏
Displays|Displays|Écrans|Pantallas|Дисплеи|显示屏
Drehung|Rotation|Rotation|Rotación|Поворот|旋转
Ansicht|View|Affichage|Vista|Вид|视图
Automatisch einpassen|Fit automatically|Ajuster automatiquement|Ajustar automáticamente|Автоподгонка|自动适应
Größe|Size|Taille|Tamaño|Размер|大小
Pixelraster|Pixel grid|Grille de pixels|Rejilla de píxeles|Сетка пикселей|像素网格
Farbe (Monochrom)|Color (monochrome)|Couleur (monochrome)|Color (monocromo)|Цвет (монохром)|颜色（单色）
Weiß-blau|Blue-white|Blanc bleuté|Blanco azulado|Бело-голубой|蓝白
Weiß|White|Blanc|Blanco|Белый|白色
Blau|Blue|Bleu|Azul|Синий|蓝色
Gelb|Yellow|Jaune|Amarillo|Жёлтый|黄色
Grün|Green|Vert|Verde|Зелёный|绿色
Orange|Orange|Orange|Naranja|Оранжевый|橙色
Lila|Purple|Violet|Morado|Фиолетовый|紫色
Dunkel|Dark|Sombre|Oscuro|Тёмный|深色
Programm|Program|Programme|Programa|Программа|程序
Sketch öffnen (.ino) …|Open sketch (.ino) …|Ouvrir un sketch (.ino) …|Abrir sketch (.ino) …|Открыть скетч (.ino) …|打开程序 (.ino) …
↻ Neu kompilieren|↻ Recompile|↻ Recompiler|↻ Recompilar|↻ Пересобрать|↻ 重新编译
Stopp|Stop|Arrêter|Detener|Стоп|停止
Bouncing Ball|Bouncing Ball|Balle rebondissante|Pelota que rebota|Прыгающий мяч|弹跳球
Analoguhr|Analog clock|Horloge analogique|Reloj analógico|Аналоговые часы|指针时钟
Dashboard (Balken + Werte)|Dashboard (bars + values)|Tableau de bord (barres + valeurs)|Panel (barras + valores)|Панель (шкалы + значения)|仪表盘（条形和数值）
Touch-Zeichnen|Touch drawing|Dessin tactile|Dibujo táctil|Рисование касанием|触摸绘画
Bild speichern|Save image|Enregistrer l’image|Guardar imagen|Сохранить снимок|保存图片
wählen, dann|then|puis|y luego|затем|然后点击
Hochladen|Upload|Téléverser|Subir|Загрузка|上传
Steckbrett|Breadboard|Platine d’essai|Protoboard|Макетная плата|面包板
+ Teile|+ Parts|+ Composants|+ Piezas|+ Детали|+ 元件
Teile|Parts|Composants|Piezas|Детали|元件
Plan|Schematic|Schéma|Esquema|Схема|原理图
Kabel: alle|Wires: all|Câbles : tous|Cables: todos|Провода: все|导线：全部
Kabel: Auswahl|Wires: selected|Câbles : sélection|Cables: selección|Провода: выбранные|导线：选中
Kabel: aus|Wires: off|Câbles : masqués|Cables: ocultos|Провода: скрыты|导线：隐藏
⚡ Verkabeln & ordnen|⚡ Wire & tidy up|⚡ Câbler et ranger|⚡ Cablear y ordenar|⚡ Соединить и упорядочить|⚡ 接线并整理
Brett leeren|Clear board|Vider la platine|Vaciar placa|Очистить плату|清空面包板
Pins & Verdrahtung|Pins & wiring|Broches et câblage|Pines y cableado|Выводы и схема|引脚与接线
JavaScript im Arduino-Stil:|Arduino-style JavaScript:|JavaScript façon Arduino :|JavaScript estilo Arduino:|JavaScript в стиле Arduino:|Arduino 风格的 JavaScript：
· Strg+Enter startet. Echte Arduino-Sketches (C++) kommen aus der Arduino IDE.|· Ctrl+Enter runs it. Real Arduino sketches (C++) come from the Arduino IDE.|· Ctrl+Entrée pour lancer. Les vrais sketches Arduino (C++) viennent de l’IDE Arduino.|· Ctrl+Intro lo ejecuta. Los sketches reales de Arduino (C++) vienen del Arduino IDE.|· Ctrl+Enter запускает. Настоящие скетчи Arduino (C++) берутся из Arduino IDE.|· 按 Ctrl+Enter 运行。真正的 Arduino 程序 (C++) 来自 Arduino IDE。
API-Referenz (JS-Sketch)|API reference (JS sketch)|Référence API (sketch JS)|Referencia API (sketch JS)|Справка API (JS-скетч)|API 参考（JS 程序）
Farben: BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY|Colors: BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY|Couleurs : BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY|Colores: BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY|Цвета: BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY|颜色：BLACK WHITE RED GREEN BLUE CYAN MAGENTA YELLOW ORANGE GREY
LCD-Anschluss|LCD connection|Liaison LCD|Conexión LCD|Подключение LCD|LCD 接口
I²C-Adapter|I²C adapter|Adaptateur I²C|Adaptador I²C|Адаптер I²C|I²C 转接板
Parallel (4-Bit)|Parallel (4-bit)|Parallèle (4 bits)|Paralelo (4 bits)|Параллельно (4 бита)|并行（4 位）
Code für dein Projekt (passend zum gewählten Display)|Code for your project (for the selected display)|Code pour votre projet (selon l’écran choisi)|Código para tu proyecto (según la pantalla elegida)|Код для проекта (под выбранный дисплей)|项目代码（对应所选显示屏）
Code kopieren|Copy code|Copier le code|Copiar código|Копировать код|复制代码
Live-Pins des laufenden Programms|Live pins of the running program|Broches en direct du programme|Pines en vivo del programa|Состояние выводов программы|运行中程序的实时引脚
Noch kein Programm gestartet.|No program started yet.|Aucun programme lancé.|Aún no se ha iniciado ningún programa.|Программа ещё не запущена.|尚未启动任何程序。
Das Programm nutzt noch keine Pins.|The program does not use any pins yet.|Le programme n’utilise encore aucune broche.|El programa aún no usa pines.|Программа пока не использует выводы.|程序尚未使用任何引脚。
Einstellungen|Settings|Réglages|Ajustes|Настройки|设置
Allgemein|General|Général|General|Общие|常规
Sprache|Language|Langue|Idioma|Язык|语言
Akzentfarbe|Accent color|Couleur d’accent|Color de acento|Цвет акцента|强调色
3D-Ansicht|3D view|Vue 3D|Vista 3D|3D-вид|3D 视图
Brettfarbe|Board color|Couleur de la platine|Color de la placa|Цвет платы|面包板颜色
Kabel|Wires|Câbles|Cables|Провода|导线
Aufgeräumt|Tidy|Rangés|Ordenados|Аккуратно|整齐
Gerade|Straight|Droits|Rectos|Прямые|直线
Beschriftungen|Labels|Étiquettes|Etiquetas|Подписи|标签
Summer mit Ton|Buzzer makes sound|Buzzer sonore|Zumbador con sonido|Зуммер со звуком|蜂鸣器发声
Speichern|Save|Enregistrer|Guardar|Сохранить|保存
Zurücksetzen|Reset|Réinitialiser|Restablecer|Сбросить|重置
Fertig|Done|Terminé|Listo|Готово|完成
Name für das Preset|Preset name|Nom du préréglage|Nombre del preajuste|Название пресета|预设名称
Preset löschen|Delete preset|Supprimer le préréglage|Eliminar preajuste|Удалить пресет|删除预设
Eigenes Display|Custom display|Écran personnalisé|Pantalla propia|Свой дисплей|自定义显示屏
Mein Display|My display|Mon écran|Mi pantalla|Мой дисплей|我的显示屏
Technik|Type|Technologie|Tecnología|Технология|类型
OLED (einfarbig)|OLED (monochrome)|OLED (monochrome)|OLED (monocromo)|OLED (монохромный)|OLED（单色）
OLED (farbig)|OLED (color)|OLED (couleur)|OLED (color)|OLED (цветной)|OLED（彩色）
IPS (Farbe)|IPS (color)|IPS (couleur)|IPS (color)|IPS (цветной)|IPS（彩色）
TFT / TN (Farbe)|TFT / TN (color)|TFT / TN (couleur)|TFT / TN (color)|TFT / TN (цветной)|TFT / TN（彩色）
LCD grün (einfarbig)|Green LCD (monochrome)|LCD vert (monochrome)|LCD verde (monocromo)|Зелёный LCD (монохромный)|绿色 LCD（单色）
Breite (Pixel)|Width (pixels)|Largeur (pixels)|Ancho (píxeles)|Ширина (пикс.)|宽度（像素）
Höhe (Pixel)|Height (pixels)|Hauteur (pixels)|Alto (píxeles)|Высота (пикс.)|高度（像素）
Größe (Zoll)|Size (inches)|Taille (pouces)|Tamaño (pulgadas)|Размер (дюймы)|尺寸（英寸）
Rund|Round|Rond|Redonda|Круглый|圆形
Abbrechen|Cancel|Annuler|Cancelar|Отмена|取消
Erstellen|Create|Créer|Crear|Создать|创建
Breite und Höhe: ganze Zahlen von 8 bis 800.|Width and height: whole numbers from 8 to 800.|Largeur et hauteur : entiers de 8 à 800.|Ancho y alto: números enteros de 8 a 800.|Ширина и высота: целые числа от 8 до 800.|宽度和高度：8 到 800 的整数。
🗑 löschen|🗑 delete|🗑 supprimer|🗑 eliminar|🗑 удалить|🗑 删除
Größe und Technik wählen|Choose size and type|Choisir taille et technologie|Elige tamaño y tecnología|Размер и технология|选择尺寸和类型
Hilfe & FAQ|Help & FAQ|Aide et FAQ|Ayuda y preguntas|Помощь и FAQ|帮助与常见问题
Arduino-Sketch (.ino) wählen – wird automatisch kompiliert und hier ausgeführt. Du kannst die Datei auch ins Fenster ziehen.|Choose an Arduino sketch (.ino). It is compiled and run here automatically. You can also drag the file into the window.|Choisissez un sketch Arduino (.ino) : il est compilé et exécuté ici. Vous pouvez aussi glisser le fichier dans la fenêtre.|Elige un sketch Arduino (.ino): se compila y ejecuta aquí. También puedes arrastrar el archivo a la ventana.|Выберите скетч Arduino (.ino): он соберётся и запустится здесь. Файл можно перетащить в окно.|选择 Arduino 程序 (.ino)，会自动编译并在此运行。也可以把文件拖入窗口。
Sketch neu kompilieren und starten|Recompile and start the sketch|Recompiler et lancer le sketch|Recompilar e iniciar el sketch|Пересобрать и запустить скетч|重新编译并启动
JS-Sketch rechts starten (Strg+Enter)|Run the JS sketch on the right (Ctrl+Enter)|Lancer le sketch JS à droite (Ctrl+Entrée)|Ejecutar el sketch JS de la derecha (Ctrl+Intro)|Запустить JS-скетч справа (Ctrl+Enter)|运行右侧的 JS 程序 (Ctrl+Enter)
Knöpfe, die das Programm per Serial anmeldet|Buttons the program registers via Serial|Boutons déclarés par le programme via Serial|Botones que el programa registra por Serial|Кнопки, объявленные программой через Serial|程序通过串口注册的按钮
Serial-Eingabe an das Programm (Enter)|Serial input to the program (Enter)|Saisie Serial vers le programme (Entrée)|Entrada Serial al programa (Intro)|Ввод в Serial (Enter)|向程序发送串口输入 (Enter)
Suchen …|Search …|Rechercher …|Buscar …|Поиск …|搜索 …
Controller|Controller|Contrôleur|Controlador|Контроллер|控制器
SPI, 262k Farben, sehr verbreitet (z.B. ESP32 CYD)|SPI, 262k colors, very common (e.g. ESP32 CYD)|SPI, 262k couleurs, très répandu (p. ex. ESP32 CYD)|SPI, 262k colores, muy común (p. ej. ESP32 CYD)|SPI, 262 тыс. цветов, очень распространён (напр. ESP32 CYD)|SPI，262k 色，非常常见（如 ESP32 CYD）
SPI, 3.5" Touch-Displays|SPI, 3.5" touch displays|SPI, écrans tactiles 3,5"|SPI, pantallas táctiles de 3,5"|SPI, сенсорные дисплеи 3,5"|SPI，3.5 寸触摸屏
SPI IPS, quadratisch|SPI IPS, square|SPI IPS, carré|SPI IPS, cuadrada|SPI IPS, квадратный|SPI IPS，方形
SPI, 18-bit Farbe|SPI, 18-bit color|SPI, couleur 18 bits|SPI, color de 18 bits|SPI, 18-битный цвет|SPI，18 位色彩
Rundes IPS-Display|Round IPS display|Écran IPS rond|Pantalla IPS redonda|Круглый IPS-дисплей|圆形 IPS 屏
I2C/SPI, monochrom (typisch weiß/blau/gelb)|I2C/SPI, monochrome (usually white/blue/yellow)|I2C/SPI, monochrome (blanc/bleu/jaune)|I2C/SPI, monocromo (blanco/azul/amarillo)|I2C/SPI, монохромный (белый/синий/жёлтый)|I2C/SPI，单色（常见白/蓝/黄）
I2C, schmale Variante|I2C, narrow version|I2C, version étroite|I2C, versión estrecha|I2C, узкий вариант|I2C，窄屏版
I2C, monochrom|I2C, monochrome|I2C, monochrome|I2C, monocromo|I2C, монохромный|I2C，单色
SPI, LCD grünlich|SPI, greenish LCD|SPI, LCD verdâtre|SPI, LCD verdoso|SPI, зеленоватый LCD|SPI，绿色背光 LCD
SPI, Schwarz/Weiß, langsames Refresh|SPI, black/white, slow refresh|SPI, noir/blanc, rafraîchissement lent|SPI, blanco y negro, refresco lento|SPI, чёрно-белый, медленное обновление|SPI，黑白，刷新慢
SPI, Schwarz/Weiß|SPI, black/white|SPI, noir/blanc|SPI, blanco y negro|SPI, чёрно-белый|SPI，黑白
Mini-IPS|Mini IPS|Mini IPS|Mini IPS|Мини-IPS|迷你 IPS
Vom Programm gemeldet|Reported by the program|Signalé par le programme|Indicado por el programa|Сообщено программой|由程序报告
Typ: Farbe (RGB565)|Type: color (RGB565)|Type : couleur (RGB565)|Tipo: color (RGB565)|Тип: цветной (RGB565)|类型：彩色 (RGB565)
Typ: Monochrom|Type: monochrome|Type : monochrome|Tipo: monocromo|Тип: монохромный|类型：单色
Typ: Zeichen-LCD|Type: character LCD|Type : LCD à caractères|Tipo: LCD de caracteres|Тип: символьный LCD|类型：字符 LCD
Ziehen: drehen · Rechtsklick ziehen: verschieben · Mausrad: zoomen · Teile ziehen, anklicken, bedienen · Doppelklick: Kamera zurück|Drag: rotate · Right-drag: move · Wheel: zoom · Drag, click and use parts · Double-click: reset camera|Glisser : tourner · Clic droit : déplacer · Molette : zoomer · Glisser et utiliser les composants · Double-clic : caméra|Arrastrar: girar · Botón derecho: mover · Rueda: zoom · Arrastra y usa las piezas · Doble clic: cámara inicial|Тянуть: вращать · Правой: сдвиг · Колесо: масштаб · Детали можно двигать и нажимать · Двойной клик: сброс камеры|拖动：旋转 · 右键拖动：平移 · 滚轮：缩放 · 可拖动和操作元件 · 双击：复位视角
Licht|Light|Lumière|Luz|Свет|灯光
LED rot|Red LED|LED rouge|LED roja|Красный светодиод|红色 LED
LED grün|Green LED|LED verte|LED verde|Зелёный светодиод|绿色 LED
LED gelb|Yellow LED|LED jaune|LED amarilla|Жёлтый светодиод|黄色 LED
LED blau|Blue LED|LED bleue|LED azul|Синий светодиод|蓝色 LED
LED weiß|White LED|LED blanche|LED blanca|Белый светодиод|白色 LED
RGB-LED|RGB LED|LED RVB|LED RGB|RGB-светодиод|RGB LED
3 Widerstände|3 resistors|3 résistances|3 resistencias|3 резистора|3 个电阻
Ampel|Traffic light|Feu tricolore|Semáforo|Светофор|红绿灯
LED-Streifen 5 V|LED strip 5 V|Ruban LED 5 V|Tira LED 5 V|LED-лента 5 В|LED 灯带 5 V
über Transistor|via transistor|via transistor|con transistor|через транзистор|经晶体管
Lasermodul|Laser module|Module laser|Módulo láser|Лазерный модуль|激光模块
Motoren & Schalter|Motors & switching|Moteurs et commutation|Motores y conmutación|Моторы и коммутация|电机与开关
DC-Motor|DC motor|Moteur CC|Motor CC|Двигатель постоянного тока|直流电机
Transistor + Diode|Transistor + diode|Transistor + diode|Transistor + diodo|Транзистор + диод|晶体管 + 二极管
Lüfter|Fan|Ventilateur|Ventilador|Вентилятор|风扇
Vibrationsmotor|Vibration motor|Moteur vibrant|Motor vibrador|Вибромотор|振动电机
Mini-Pumpe|Mini pump|Mini pompe|Mini bomba|Мини-насос|微型水泵
Relais|Relay|Relais|Relé|Реле|继电器
Servomotor|Servo motor|Servomoteur|Servomotor|Сервопривод|舵机
mit Kondensator|with capacitor|avec condensateur|con condensador|с конденсатором|带电容
Ton|Sound|Son|Sonido|Звук|声音
Summer|Buzzer|Buzzer|Zumbador|Зуммер|蜂鸣器
Bedienen|Controls|Commandes|Controles|Управление|操作
Taster|Push button|Bouton poussoir|Pulsador|Кнопка|按钮
Schalter|Switch|Interrupteur|Interruptor|Выключатель|开关
Potentiometer|Potentiometer|Potentiomètre|Potenciómetro|Потенциометр|电位器
Joystick|Joystick|Joystick|Joystick|Джойстик|摇杆
Sensoren|Sensors|Capteurs|Sensores|Датчики|传感器
Bewegungsmelder|Motion sensor|Détecteur de mouvement|Sensor de movimiento|Датчик движения|人体感应器
Touch-Sensor|Touch sensor|Capteur tactile|Sensor táctil|Сенсорный датчик|触摸传感器
Magnetsensor|Magnetic sensor|Capteur magnétique|Sensor magnético|Магнитный датчик|磁传感器
Hindernissensor|Obstacle sensor|Capteur d’obstacle|Sensor de obstáculos|Датчик препятствий|避障传感器
Lichtsensor|Light sensor|Capteur de lumière|Sensor de luz|Датчик света|光敏传感器
Echo über Spannungsteiler|Echo via voltage divider|Echo via pont diviseur|Echo con divisor de tensión|Echo через делитель напряжения|Echo 经分压电阻
Temperatursensor (NTC)|Temperature sensor (NTC)|Capteur de température (NTC)|Sensor de temperatura (NTC)|Датчик температуры (NTC)|温度传感器 (NTC)
Bodenfeuchte|Soil moisture|Humidité du sol|Humedad del suelo|Влажность почвы|土壤湿度
Gassensor (MQ-2)|Gas sensor (MQ-2)|Capteur de gaz (MQ-2)|Sensor de gas (MQ-2)|Датчик газа (MQ-2)|气体传感器 (MQ-2)
Noch ohne Simulation|Not simulated yet|Pas encore simulé|Aún sin simulación|Пока без симуляции|暂不支持模拟
Ultraschall HC-SR04|Ultrasonic HC-SR04|Ultrasons HC-SR04|Ultrasonido HC-SR04|Ультразвук HC-SR04|超声波 HC-SR04
Temperatur, Feuchte, Luftdruck (I2C)|Temperature, humidity, pressure (I2C)|Température, humidité, pression (I2C)|Temperatura, humedad, presión (I2C)|Температура, влажность, давление (I2C)|温度、湿度、气压 (I2C)
zwei Karten zum Antippen|two cards to tap|deux cartes à présenter|dos tarjetas para acercar|две карты для касания|两张可点击的卡片
folgt|coming soon|bientôt|próximamente|скоро|即将推出
nicht richtig verkabelt|not wired correctly|mal câblé|mal cableado|неверно подключено|接线不正确
Von einem Beinchen zu einem ESP32-Pin ziehen. Kabel anklicken entfernt es.|Drag from a leg to an ESP32 pin. Click a wire to remove it.|Tirez d’une patte vers une broche ESP32. Cliquez sur un câble pour le retirer.|Arrastra de una patilla a un pin del ESP32. Haz clic en un cable para quitarlo.|Тяните от ножки к выводу ESP32. Клик по проводу удаляет его.|从元件引脚拖到 ESP32 引脚。点击导线即可删除。
Jetzt auf einen ESP32-Pin ziehen oder klicken.|Now drag to or click an ESP32 pin.|Tirez ou cliquez sur une broche ESP32.|Ahora arrastra o haz clic en un pin del ESP32.|Теперь перетащите или щёлкните по выводу ESP32.|现在拖到或点击一个 ESP32 引脚。
Verbunden.|Connected.|Connecté.|Conectado.|Подключено.|已连接。
Tipp: Analoge Werte liest der ESP32 am besten an GPIO 32–35.|Tip: the ESP32 reads analog values best on GPIO 32–35.|Astuce : l’ESP32 lit mieux l’analogique sur GPIO 32–35.|Consejo: el ESP32 lee mejor lo analógico en GPIO 32–35.|Совет: аналоговые значения лучше читать на GPIO 32–35.|提示：ESP32 读取模拟值最好用 GPIO 32–35。
Es gibt schon ein Display auf dem Brett.|There is already a display on the board.|Il y a déjà un écran sur la platine.|Ya hay una pantalla en la placa.|На плате уже есть дисплей.|面包板上已经有一个显示屏。
Kein freier Pin mehr für alle Beinchen. Entferne ein Teil oder verkable es im Plan selbst.|No free pin left for all legs. Remove a part or wire it yourself in the schematic.|Plus de broche libre. Retirez un composant ou câblez-le dans le schéma.|No quedan pines libres. Quita una pieza o cabléala en el esquema.|Свободных выводов не осталось. Уберите деталь или соедините вручную на схеме.|没有足够的空闲引脚。请删除一个元件或在原理图中手动接线。
Widerstand 220 Ω: begrenzt den Strom, damit weder die LED noch der ESP-Pin Schaden nimmt.|220 Ω resistor: limits the current so neither the LED nor the ESP pin gets damaged.|Résistance 220 Ω : limite le courant pour protéger la LED et la broche ESP.|Resistencia de 220 Ω: limita la corriente para proteger el LED y el pin.|Резистор 220 Ом: ограничивает ток, чтобы не повредить светодиод и вывод ESP.|220 Ω 电阻：限制电流，保护 LED 和 ESP 引脚。
Basiswiderstand 1 kΩ: begrenzt den Strom, der vom ESP-Pin in den Transistor fließt.|1 kΩ base resistor: limits the current from the ESP pin into the transistor.|Résistance de base 1 kΩ : limite le courant de la broche ESP vers le transistor.|Resistencia de base de 1 kΩ: limita la corriente del pin al transistor.|Базовый резистор 1 кОм: ограничивает ток от вывода ESP в транзистор.|1 kΩ 基极电阻：限制从 ESP 引脚流入晶体管的电流。
Transistor S8050: ein elektronischer Schalter. Der ESP-Pin steuert ihn mit wenig Strom, er schaltet den größeren Strom aus 5 V.|S8050 transistor: an electronic switch. The ESP pin drives it with little current and it switches the larger 5 V current.|Transistor S8050 : un interrupteur électronique. La broche ESP le commande avec peu de courant ; il commute le 5 V.|Transistor S8050: un interruptor electrónico. El pin lo controla con poca corriente y conmuta la de 5 V.|Транзистор S8050: электронный ключ. Вывод ESP управляет им малым током, а он коммутирует больший ток 5 В.|S8050 晶体管：电子开关。ESP 引脚用小电流控制它，由它开关 5 V 的大电流。
Freilaufdiode 1N4007: Ein Motor erzeugt beim Abschalten eine Spannungsspitze. Die Diode leitet sie ab und schützt den Transistor. Der Strich zeigt zu 5 V.|1N4007 flyback diode: a motor creates a voltage spike when switched off. The diode absorbs it and protects the transistor. The stripe points to 5 V.|Diode de roue libre 1N4007 : absorbe le pic de tension du moteur à l’arrêt et protège le transistor. La bague est vers le 5 V.|Diodo 1N4007: absorbe el pico de tensión del motor al apagarse y protege el transistor. La franja va hacia 5 V.|Диод 1N4007: гасит выброс напряжения при отключении мотора и защищает транзистор. Полоска смотрит на 5 В.|1N4007 续流二极管：电机断电时会产生电压尖峰，二极管将其释放以保护晶体管。色环朝向 5 V。
Kondensator 470 µF zwischen 5 V und GND: fängt die Stromstöße des Servos ab, sonst kann der ESP neu starten. Minus-Streifen an GND.|470 µF capacitor between 5 V and GND: buffers the servo’s current spikes, otherwise the ESP may reboot. Minus stripe to GND.|Condensateur 470 µF entre 5 V et GND : absorbe les pics du servo, sinon l’ESP peut redémarrer. Bande moins vers GND.|Condensador de 470 µF entre 5 V y GND: amortigua los picos del servo; si no, el ESP puede reiniciarse. Franja negativa a GND.|Конденсатор 470 мкФ между 5 В и GND: гасит броски тока сервопривода, иначе ESP может перезагрузиться. Полоса «минус» к GND.|5 V 与 GND 之间的 470 µF 电容：吸收舵机的电流冲击，否则 ESP 可能重启。负极条纹接 GND。
Arduino-Sketch (.ino) oder Programm wählen|Choose an Arduino sketch (.ino) or program|Choisir un sketch Arduino (.ino) ou un programme|Elegir sketch Arduino (.ino) o programa|Выберите скетч Arduino (.ino) или программу|选择 Arduino 程序 (.ino) 或可执行程序
Änderung erkannt – kompiliere neu …|Change detected – recompiling …|Modification détectée – recompilation …|Cambio detectado: recompilando …|Обнаружено изменение – пересборка …|检测到修改，正在重新编译 …
arduino-cli nicht gefunden. Bitte die Arduino IDE 2 installieren (sie bringt arduino-cli mit).|arduino-cli not found. Please install Arduino IDE 2 (it includes arduino-cli).|arduino-cli introuvable. Installez l’IDE Arduino 2 (elle l’inclut).|No se encontró arduino-cli. Instala Arduino IDE 2 (lo incluye).|arduino-cli не найден. Установите Arduino IDE 2 (он входит в комплект).|未找到 arduino-cli。请安装 Arduino IDE 2（自带 arduino-cli）。
Ausprobieren|Try it|Essayer|Probar|Попробовать|试一试
Echt anschließen|Build it for real|Brancher en vrai|Conectar de verdad|Собрать вживую|实物接线
Spielwiese zum Testen|Test playground|Bac à sable|Zona de pruebas|Песочница для тестов|测试区
Ändere unten den Text und drücke Start. Das Display in der Mitte zeigt das Ergebnis sofort.|Change the code below and press Start. The display in the middle shows the result right away.|Modifiez le code ci-dessous et lancez-le. L’écran au milieu montre le résultat.|Cambia el código de abajo y pulsa iniciar. La pantalla del centro muestra el resultado.|Измените код ниже и нажмите «Старт». Дисплей в центре сразу покажет результат.|修改下面的代码并点击开始，中间的屏幕会立刻显示结果。
▶ Diesen Code starten|▶ Run this code|▶ Lancer ce code|▶ Ejecutar este código|▶ Запустить этот код|▶ 运行这段代码
Du hast ein eigenes Arduino-Programm (.ino)?|Do you have your own Arduino program (.ino)?|Vous avez votre propre programme Arduino (.ino) ?|¿Tienes tu propio programa de Arduino (.ino)?|Есть своя программа Arduino (.ino)?|有自己的 Arduino 程序 (.ino)？
Arduino-Programm öffnen|Open Arduino program|Ouvrir un programme Arduino|Abrir programa de Arduino|Открыть программу Arduino|打开 Arduino 程序
Alle Befehle|All commands|Toutes les commandes|Todos los comandos|Все команды|全部命令
Nur für echte Hardware|Only for real hardware|Seulement pour le vrai matériel|Solo para hardware real|Только для настоящего железа|仅用于实物硬件
Zum Simulieren brauchst du das nicht. Hier steht, wie du das Display später in echt anschließt.|You don’t need this to simulate. It shows how to connect the real display later.|Inutile pour la simulation. Voici comment brancher le vrai écran plus tard.|No hace falta para simular. Aquí ves cómo conectar después la pantalla real.|Для симуляции это не нужно. Здесь показано, как потом подключить настоящий дисплей.|模拟时不需要。这里说明以后如何连接真实屏幕。
Board wählen|Choose your board|Choisir la carte|Elige la placa|Выберите плату|选择开发板
Diese Kabel verbinden|Connect these wires|Relier ces fils|Conecta estos cables|Соедините эти провода|连接这些导线
Als Zeichnung anzeigen|Show as drawing|Voir en dessin|Ver como dibujo|Показать схемой|以图示查看
Andere Pins benutzen|Use different pins|Utiliser d’autres broches|Usar otros pines|Использовать другие выводы|使用其他引脚
Diesen Anfang in dein Programm kopieren|Copy this setup into your program|Copiez ce début dans votre programme|Copia este inicio en tu programa|Скопируйте это начало в свою программу|把这段开头复制到你的程序
Live: was dein Programm gerade schaltet|Live: what your program is switching|En direct : ce que pilote le programme|En vivo: qué activa tu programa|Онлайн: что переключает программа|实时：程序正在控制什么
Kopiert ✓|Copied ✓|Copié ✓|Copiado ✓|Скопировано ✓|已复制 ✓
Sketch-Ordner nicht lesbar|Cannot read sketch folder|Dossier du sketch illisible|No se puede leer la carpeta|Не удаётся прочитать папку скетча|无法读取程序文件夹
Beim Schließen in den Infobereich|Keep running in tray on close|Réduire dans la zone de notification|Al cerrar, seguir en la bandeja|Сворачивать в трей при закрытии|关闭时最小化到托盘
Nach Updates suchen|Check for updates|Rechercher des mises à jour|Buscar actualizaciones|Проверить обновления|检查更新
✨ Beispiele|✨ Examples|✨ Exemples|✨ Ejemplos|✨ Примеры|✨ 示例
Beispiele|Examples|Exemples|Ejemplos|Примеры|示例
Ein Klick baut das Steckbrett auf und startet das Programm.|One click builds the breadboard and starts the program.|Un clic monte la platine et lance le programme.|Un clic monta la protoboard e inicia el programa.|Один клик соберёт схему и запустит программу.|点击一下即可搭好面包板并启动程序。
Altes Brett zurück|Restore my board|Retrouver ma platine|Recuperar mi placa|Вернуть мою плату|恢复原来的面包板
Taster schaltet LED|Button switches LED|Le bouton allume la LED|El pulsador enciende el LED|Кнопка включает светодиод|按钮控制 LED
Solange du den Taster drückst, leuchtet die LED.|The LED is on while you hold the button.|La LED reste allumée tant que vous appuyez.|El LED se enciende mientras pulsas.|Светодиод горит, пока нажата кнопка.|按住按钮时 LED 亮起。
Halte den Taster auf dem Steckbrett gedrückt.|Hold down the button on the breadboard.|Maintenez le bouton sur la platine.|Mantén pulsado el botón en la protoboard.|Удерживайте кнопку на плате.|在面包板上按住按钮。
Die Ampel schaltet von allein durch.|The traffic light cycles on its own.|Le feu change tout seul.|El semáforo cambia solo.|Светофор переключается сам.|红绿灯会自动切换。
Zuschauen. Die Zeiten kannst du im Programm ändern.|Just watch. You can change the timings in the program.|Observez. Les durées se changent dans le programme.|Observa. Puedes cambiar los tiempos en el programa.|Наблюдайте. Время можно менять в программе.|观看即可，时间可在程序中修改。
Poti dreht Servo|Potentiometer turns servo|Le potentiomètre tourne le servo|El potenciómetro gira el servo|Потенциометр крутит сервопривод|电位器控制舵机
Mit dem Drehregler stellst du den Winkel ein.|The knob sets the angle.|Le bouton rotatif règle l’angle.|El mando ajusta el ángulo.|Ручка задаёт угол.|旋钮用来设定角度。
Ziehe am Poti und beobachte den Servo.|Drag the potentiometer and watch the servo.|Faites glisser le potentiomètre et observez le servo.|Arrastra el potenciómetro y mira el servo.|Потяните потенциометр и следите за сервоприводом.|拖动电位器，观察舵机。
Bewegungs-Alarm|Motion alarm|Alarme de mouvement|Alarma de movimiento|Сигнализация движения|移动警报
Erkennt der Melder Bewegung, blinkt die LED und der Summer geht.|When motion is detected, the LED blinks and the buzzer sounds.|En cas de mouvement, la LED clignote et le buzzer sonne.|Si detecta movimiento, el LED parpadea y suena el zumbador.|При движении мигает светодиод и звучит зуммер.|检测到移动时 LED 闪烁，蜂鸣器响。
Klicke den Bewegungsmelder an. Ton: in den Einstellungen einschalten.|Click the motion sensor. Sound: turn it on in the settings.|Cliquez sur le détecteur. Son : à activer dans les réglages.|Haz clic en el sensor. Sonido: actívalo en ajustes.|Щёлкните по датчику. Звук включается в настройках.|点击人体感应器。声音需在设置中开启。
Anzeige auf dem OLED|Show it on the OLED|Affichage sur l’OLED|Mostrar en el OLED|Вывод на OLED|在 OLED 上显示
Das kleine Display zeigt den Poti-Wert als Balken.|The small display shows the potentiometer value as a bar.|Le petit écran affiche la valeur sous forme de barre.|La pantalla pequeña muestra el valor como barra.|Маленький дисплей показывает значение шкалой.|小屏幕用进度条显示电位器数值。
Ziehe am Poti. Oben auf „Display“ siehst du die Anzeige groß.|Drag the potentiometer. Click “Display” at the top to see it large.|Faites glisser le potentiomètre. « Écran » en haut l’affiche en grand.|Arrastra el potenciómetro. «Pantalla» arriba lo muestra en grande.|Потяните потенциометр. «Дисплей» сверху покажет крупно.|拖动电位器。点击上方的“显示屏”可放大查看。`;
  const at = { en: 1, de: 0, fr: 2, es: 3, ru: 4, zh: 5 };
  const table = new Map(ROWS.trim().split("\n").map(l => { const c = l.split("|"); return [c[0], c]; }));

  // Zusammengesetzte Texte
  const P = [
    [/^Kompiliere „(.*)“ …$/, "Compiling “$1” …|Compilation de « $1 » …|Compilando «$1» …|Сборка «$1» …|正在编译“$1” …"],
    [/^⚙ Kompiliere (.*) … \(beim ersten Mal ein paar Sekunden\)$/, "⚙ Compiling $1 … (takes a few seconds the first time)|⚙ Compilation de $1 … (quelques secondes la première fois)|⚙ Compilando $1 … (unos segundos la primera vez)|⚙ Сборка $1 … (в первый раз несколько секунд)|⚙ 正在编译 $1 …（首次需要几秒）"],
    [/^Sketch-Ordner nicht lesbar: (.*)$/, "Cannot read sketch folder: $1|Dossier du sketch illisible : $1|No se puede leer la carpeta: $1|Не удаётся прочитать папку: $1|无法读取程序文件夹：$1"],
    [/^Kompiliert, aber keine Programmdatei gefunden: (.*)$/, "Compiled, but no program file found: $1|Compilé, mais aucun fichier trouvé : $1|Compilado, pero no hay archivo: $1|Собрано, но файл программы не найден: $1|已编译，但找不到程序文件：$1"],
    [/^(.*\d") rund( .*)?$/, "$1 round$2|$1 rond$2|$1 redonda$2|$1 круглый$2|$1 圆形$2"],
    [/^(.*) – läuft( · (\d+) loop\/s)?$/, "$1 – running$2|$1 – en cours$2|$1 – en ejecución$2|$1 – работает$2|$1 – 运行中$2"],
    [/^(.*) – gestoppt$/, "$1 – stopped|$1 – arrêté|$1 – detenido|$1 – остановлен|$1 – 已停止"],
    [/^(.*) – Programm „(.*)“ läuft$/, "$1 – program “$2” running|$1 – programme « $2 » en cours|$1 – programa «$2» en ejecución|$1 – программа «$2» работает|$1 – 程序“$2”运行中"],
    [/^Auflösung: (.*)$/, "Resolution: $1|Résolution : $1|Resolución: $1|Разрешение: $1|分辨率：$1"],
    [/^(\d+) Zeichen × (\d+) Zeilen$/, "$1 characters × $2 lines|$1 caractères × $2 lignes|$1 caracteres × $2 líneas|$1 символов × $2 строк|$1 字符 × $2 行"],
    [/^(.*) \((\d+)×(\d+) Zeichen\)$/, "$1 ($2×$3 characters)|$1 ($2×$3 caractères)|$1 ($2×$3 caracteres)|$1 ($2×$3 символов)|$1（$2×$3 字符）"],
    [/^▶ Programm gestartet: (.*)$/, "▶ Program started: $1|▶ Programme lancé : $1|▶ Programa iniciado: $1|▶ Программа запущена: $1|▶ 程序已启动：$1"],
    [/^■ Programm beendet(.*)$/, "■ Program ended$1|■ Programme terminé$1|■ Programa finalizado$1|■ Программа завершена$1|■ 程序已结束$1"],
    [/^Fehler in loop\(\): (.*)$/, "Error in loop(): $1|Erreur dans loop() : $1|Error en loop(): $1|Ошибка в loop(): $1|loop() 出错：$1"],
    [/^(Anzeige-)?Fehler: (.*)$/, "Error: $2|Erreur : $2|Error: $2|Ошибка: $2|错误：$2"],
    [/^Datei nicht gefunden: (.*)$/, "File not found: $1|Fichier introuvable : $1|Archivo no encontrado: $1|Файл не найден: $1|找不到文件：$1"],
    [/^✖ Kompilieren fehlgeschlagen([\s\S]*)$/, "✖ Compilation failed$1|✖ Échec de la compilation$1|✖ Error de compilación$1|✖ Ошибка компиляции$1|✖ 编译失败$1"],
    [/^Ultraschall HC-SR04: (\d+) cm$/, "Ultrasonic HC-SR04: $1 cm|Ultrasons HC-SR04 : $1 cm|Ultrasonido HC-SR04: $1 cm|Ультразвук HC-SR04: $1 см|超声波 HC-SR04：$1 cm"],
    [/^(.*): aktiv$/, "$1: on|$1 : actif|$1: activo|$1: вкл.|$1：开"],
    [/^(.*): aus$/, "$1: off|$1 : inactif|$1: apagado|$1: выкл.|$1：关"],
    [/^(.*): (\d+)$/, "$1: $2|$1 : $2|$1: $2|$1: $2|$1：$2"],
    [/^(.*) (\d+)°$/, "$1 $2°|$1 $2°|$1 $2°|$1 $2°|$1 $2°"],
  ];

  let lang = "en";
  try { lang = localStorage.getItem("dispsim-lang") || window.uiDefaultLang || "en"; } catch {}
  if (!(lang in at)) lang = "en";

  function tr(s) {
    if (lang === "de" || !s) return s;
    const key = s.trim(); if (!key) return s;
    let out = table.get(key)?.[at[lang]];
    if (!out) for (const [re, repl] of P) {
      const m = re.exec(key); if (!m) continue;
      out = repl.split("|")[at[lang] - 1].replace(/\$(\d)/g, (x, i) => i === "1" ? tr(m[1] || "") : m[i] || "");
      break;
    }
    return out ? s.replace(key, () => out) : s;
  }

  // DOM mitlesen: deutschen Ursprung merken, damit man jederzeit umschalten kann
  const seen = new WeakMap();                       // Knoten -> { feld: [deutsch, angezeigt] }
  const skip = el => el && el.closest("script,style,textarea,[data-no-tr]");
  function put(node, field, get, set) {
    const now = get(); let m = seen.get(node); if (!m) seen.set(node, m = {});
    const de = m[field] && m[field][1] === now ? m[field][0] : now, out = tr(de);
    m[field] = [de, out]; if (out !== now) set(out);
  }
  function walk(n) {
    if (n.nodeType === 3) {
      const el = n.parentElement; if (!el || skip(el)) return;
      if (el.tagName === "OPTION" && !el.hasAttribute("value")) el.setAttribute("value", el.textContent);
      return put(n, "text", () => n.nodeValue, v => n.nodeValue = v);
    }
    if (n.nodeType !== 1) return;
    for (const a of ["title", "placeholder"]) if (n.hasAttribute(a)) put(n, a, () => n.getAttribute(a), v => n.setAttribute(a, v));
    if (!skip(n)) n.childNodes.forEach(walk);
  }
  const watch = () => new MutationObserver(list => {
    for (const r of list) { if (r.type === "childList") r.addedNodes.forEach(walk); else if (r.type === "characterData") walk(r.target); else walk(r.target); }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["title", "placeholder"] });
  addEventListener("DOMContentLoaded", () => { document.documentElement.lang = lang; walk(document.body); watch(); });

  return {
    LANGS, tr,
    get lang() { return lang; },
    set(v) { if (!(v in at) || v === lang) return; lang = v; try { localStorage.setItem("dispsim-lang", v); } catch {} document.documentElement.lang = v; walk(document.body); dispatchEvent(new Event("lang-changed")); },
  };
})();
