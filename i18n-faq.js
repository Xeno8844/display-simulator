"use strict";
/* Hilfe-Texte je Sprache: [Titel, [[Frage, Antwort], ...]]. Deutsch steht in faq.js. */
const FAQ_I18N = {
en: [
["Getting started", [
["What do I need?", "For the simulator just this PC: the Display Simulator app and the installed <b>Arduino IDE 2</b> (it translates the sketch). The simulator board has to be installed once: the setup does that, or run <code>node install-ide-board.js</code> in the <code>display-sim</code> project folder. No ESP32 or wires needed."],
["How do I start a program in the app?", "Click <b>Open sketch (.ino) …</b> or drag the .ino file into the window. The app compiles and starts it, and compiles again whenever you save in your editor."],
["How does it work with the Arduino IDE?", "<ol><li>Restart the Arduino IDE once after installing the board.</li><li>Choose <i>Tools → Board → Display Simulator → Display Simulator (PC)</i>. Leave the port empty.</li><li>Click <b>Upload</b>. The app opens and shows the program.</li></ol>"]]],
["Breadboard", [
["How do I add parts?", "Tab <b>Breadboard</b>, then <b>+ Parts</b>. The part is wired right away. In <b>Schematic</b> you can draw wires yourself from a leg to a controller pin. Click a wire to remove it."],
["How do I move the 3D view?", "Drag empty space to rotate, right-drag (or Shift) to move, use the wheel to zoom, double-click to reset the camera."],
["How do I use the parts?", "Push button: hold it. Switches and on/off sensors: click. Potentiometer and number sensors: drag. Joystick: drag the stick, SW is its button. Drag a part to move it; click it and use 🗑 to remove it."],
["Why is something between pin and device?", "A controller pin only delivers little current. LEDs need a resistor, bigger loads a transistor, motors and relays a diode too. Click the component for an explanation."]]],
["Limits", [
["What is not simulated?", "Wi-Fi, Bluetooth, hardware registers and the real timing of display drivers. BME280 and RFID are not there yet. <code>tone()</code> is silent; the buzzer only beeps with <code>digitalWrite</code>."],
["Is the circuit really correct?", "It shows the usual principle. Before building it, check voltage and current of your parts in the datasheet. A small transistor like the S8050 is not enough for big motors, pumps or LED strips."]]]],
fr: [
["Premiers pas", [
["De quoi ai-je besoin ?", "Seulement de ce PC : l’application Display Simulator et l’<b>IDE Arduino 2</b> (elle compile le sketch). La carte du simulateur s’installe une fois : l’installateur s’en charge, sinon <code>node install-ide-board.js</code> dans le dossier <code>display-sim</code>. Aucun ESP32 ni câble nécessaire."],
["Comment lancer un programme ?", "Cliquez sur <b>Ouvrir un sketch (.ino) …</b> ou glissez le fichier dans la fenêtre. Il est compilé, lancé, puis recompilé à chaque enregistrement."],
["Et avec l’IDE Arduino ?", "<ol><li>Redémarrez l’IDE une fois après l’installation de la carte.</li><li><i>Outils → Carte → Display Simulator → Display Simulator (PC)</i>. Laissez le port vide.</li><li>Cliquez sur <b>Téléverser</b> : l’application s’ouvre.</li></ol>"]]],
["Platine d’essai", [
["Comment ajouter des composants ?", "Onglet <b>Platine d’essai</b>, puis <b>+ Composants</b>. Le composant est câblé aussitôt. Dans <b>Schéma</b>, vous tirez vos câbles vous-même ; un clic sur un câble le retire."],
["Comment bouger la vue 3D ?", "Glisser pour tourner, clic droit (ou Maj) pour déplacer, molette pour zoomer, double-clic pour réinitialiser."],
["Comment utiliser les composants ?", "Bouton : maintenir. Interrupteurs et capteurs marche/arrêt : cliquer. Potentiomètre et capteurs à valeur : glisser. Joystick : tirer le manche. Clic puis 🗑 pour supprimer."],
["Pourquoi un élément entre la broche et l’appareil ?", "Une broche fournit peu de courant : une LED exige une résistance, les charges plus fortes un transistor, les moteurs et relais aussi une diode."]]],
["Limites", [
["Qu’est-ce qui n’est pas simulé ?", "Wi-Fi, Bluetooth, registres matériels et temps réel des pilotes d’écran. BME280 et RFID manquent encore. <code>tone()</code> est muet ; le buzzer sonne seulement avec <code>digitalWrite</code>."],
["Le circuit est-il vraiment correct ?", "Il montre le principe habituel. Avant de le monter, vérifiez tension et courant dans les fiches techniques. Un S8050 ne suffit pas pour de gros moteurs ou des rubans LED."]]]],
es: [
["Primeros pasos", [
["¿Qué necesito?", "Solo este PC: la aplicación Display Simulator y el <b>Arduino IDE 2</b> (compila el sketch). La placa del simulador se instala una vez: lo hace el instalador, o <code>node install-ide-board.js</code> en la carpeta <code>display-sim</code>. No hacen falta ESP32 ni cables."],
["¿Cómo inicio un programa?", "Pulsa <b>Abrir sketch (.ino) …</b> o arrastra el archivo a la ventana. Se compila, se ejecuta y se vuelve a compilar cada vez que guardas."],
["¿Y con el Arduino IDE?", "<ol><li>Reinicia el IDE una vez tras instalar la placa.</li><li><i>Herramientas → Placa → Display Simulator → Display Simulator (PC)</i>. Deja el puerto vacío.</li><li>Pulsa <b>Subir</b> y se abre la aplicación.</li></ol>"]]],
["Protoboard", [
["¿Cómo añado piezas?", "Pestaña <b>Protoboard</b> y luego <b>+ Piezas</b>. La pieza se cablea sola. En <b>Esquema</b> puedes tirar cables tú mismo; un clic en un cable lo quita."],
["¿Cómo muevo la vista 3D?", "Arrastra para girar, botón derecho (o Mayús) para mover, rueda para zoom, doble clic para restablecer."],
["¿Cómo uso las piezas?", "Pulsador: mantener. Interruptores y sensores on/off: clic. Potenciómetro y sensores con valor: arrastrar. Joystick: mueve la palanca. Clic y 🗑 para borrar."],
["¿Por qué hay algo entre el pin y el aparato?", "Un pin da poca corriente: los LED necesitan resistencia, las cargas mayores un transistor, y motores y relés además un diodo."]]],
["Límites", [
["¿Qué no se simula?", "Wi-Fi, Bluetooth, registros de hardware ni los tiempos reales de los controladores. Faltan BME280 y RFID. <code>tone()</code> no suena; el zumbador solo pita con <code>digitalWrite</code>."],
["¿Es correcto el circuito?", "Muestra el principio habitual. Antes de montarlo, revisa tensión y corriente en la hoja de datos. Un S8050 no basta para motores grandes o tiras LED."]]]],
ru: [
["Начало работы", [
["Что мне нужно?", "Только этот компьютер: приложение Display Simulator и <b>Arduino IDE 2</b> (она собирает скетч). Плату симулятора нужно установить один раз: это делает установщик, либо <code>node install-ide-board.js</code> в папке <code>display-sim</code>. ESP32 и провода не нужны."],
["Как запустить программу?", "Нажмите <b>Открыть скетч (.ino) …</b> или перетащите файл в окно. Приложение соберёт и запустит его, а после сохранения соберёт заново."],
["Как это работает с Arduino IDE?", "<ol><li>После установки платы перезапустите IDE.</li><li><i>Инструменты → Плата → Display Simulator → Display Simulator (PC)</i>. Порт оставьте пустым.</li><li>Нажмите <b>Загрузка</b> — откроется приложение.</li></ol>"]]],
["Макетная плата", [
["Как добавить детали?", "Вкладка <b>Макетная плата</b>, затем <b>+ Детали</b>. Деталь подключается сразу. В режиме <b>Схема</b> провода можно тянуть самому; клик по проводу удаляет его."],
["Как управлять 3D-видом?", "Тяните для вращения, правой кнопкой (или Shift) для сдвига, колесо — масштаб, двойной клик — сброс камеры."],
["Как пользоваться деталями?", "Кнопка: удерживать. Выключатели и датчики вкл/выкл: щёлкнуть. Потенциометр и датчики со значением: тянуть. Джойстик: тянуть стик. Клик и 🗑 — удалить."],
["Зачем что-то стоит между выводом и устройством?", "Вывод даёт мало тока: светодиоду нужен резистор, мощной нагрузке — транзистор, моторам и реле ещё и диод."]]],
["Ограничения", [
["Что не симулируется?", "Wi-Fi, Bluetooth, аппаратные регистры и реальные тайминги драйверов. Пока нет BME280 и RFID. <code>tone()</code> без звука; зуммер пищит только от <code>digitalWrite</code>."],
["Правильна ли схема на самом деле?", "Она показывает обычный принцип. Перед сборкой проверьте напряжение и ток по документации. S8050 не подходит для мощных моторов и LED-лент."]]]],
zh: [
["入门", [
["需要什么？", "只需要这台电脑：Display Simulator 应用和已安装的 <b>Arduino IDE 2</b>（用于编译程序）。模拟器开发板只需安装一次：安装程序会自动完成，或在 <code>display-sim</code> 文件夹运行 <code>node install-ide-board.js</code>。不需要 ESP32 和导线。"],
["如何启动程序？", "点击<b>打开程序 (.ino) …</b>，或把文件拖入窗口。应用会编译并运行，保存后自动重新编译。"],
["如何配合 Arduino IDE 使用？", "<ol><li>安装开发板后重启一次 IDE。</li><li>选择<i>工具 → 开发板 → Display Simulator → Display Simulator (PC)</i>，端口留空。</li><li>点击<b>上传</b>，应用会打开并显示程序。</li></ol>"]]],
["面包板", [
["如何添加元件？", "进入<b>面包板</b>标签，点击<b>+ 元件</b>，元件会自动接线。在<b>原理图</b>中可以自己连线，点击导线即可删除。"],
["如何移动 3D 视图？", "拖动旋转，右键（或 Shift）拖动平移，滚轮缩放，双击复位视角。"],
["如何操作元件？", "按钮：按住。开关和开/关类传感器：点击。电位器和数值传感器：拖动。摇杆：拖动摇杆头。点击元件后用 🗑 删除。"],
["为什么引脚和设备之间还有元件？", "引脚电流很小：LED 需要电阻，大负载需要晶体管，电机和继电器还需要二极管。"]]],
["限制", [
["哪些不能模拟？", "Wi-Fi、蓝牙、硬件寄存器和屏幕驱动的真实时序。BME280 和 RFID 暂不支持。<code>tone()</code> 没有声音；蜂鸣器只响应 <code>digitalWrite</code>。"],
["电路图一定正确吗？", "它展示的是常见接法。实际搭建前请查阅元件手册确认电压和电流。S8050 这类小晶体管带不动大电机、水泵或灯带。"]]]],
};
