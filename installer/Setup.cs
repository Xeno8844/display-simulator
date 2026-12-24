// Display Simulator - Setup. Gebaut mit dem csc.exe, das Windows mitbringt (C# 5).
// Stille Installation (zum Testen): Setup.exe /silent [/dir=ORDNER] [/sketchbook=ORDNER] [/noshortcuts] [/arduino] [/u8g2]
// Ohne eingebettetes Paket ist dieselbe EXE der Deinstaller.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Display Simulator Setup")]
[assembly: AssemblyProduct("Display Simulator")]
[assembly: AssemblyVersion("1.0.0.0")]

/* ---------- Sprachen (en, de, fr, es, ru, zh) ---------- */
static class L
{
    public static readonly string[] Codes = { "en", "de", "fr", "es", "ru", "zh" };
    public static readonly string[] Names = { "English", "Deutsch", "Français", "Español", "Русский", "中文" };
    public static int I = 0;                                    // Standard: Englisch
    public static void Set(string code) { var n = Array.IndexOf(Codes, (code ?? "").Trim()); I = n < 0 ? 0 : n; }
    public static string closeFirst { get { return new[] { "Please close the Display Simulator first.", "Bitte zuerst den Display Simulator schließen.", "Fermez d’abord Display Simulator.", "Cierra primero Display Simulator.", "Сначала закройте Display Simulator.", "请先关闭 Display Simulator。" }[I]; } }
    public static string askUn { get { return new[] { "Really uninstall Display Simulator?\n\nThe app, the compiler, the Arduino IDE board and the shortcuts are removed from:\n{0}\n\nYour sketches are kept.", "Display Simulator wirklich deinstallieren?\n\nEntfernt werden App, Compiler, das Board in der Arduino IDE und die Verknüpfungen aus:\n{0}\n\nDeine Sketches bleiben erhalten.", "Désinstaller Display Simulator ?\n\nL’application, le compilateur, la carte Arduino et les raccourcis sont supprimés de :\n{0}\n\nVos sketches sont conservés.", "¿Desinstalar Display Simulator?\n\nSe eliminan la aplicación, el compilador, la placa de Arduino IDE y los accesos directos de:\n{0}\n\nTus sketches se conservan.", "Удалить Display Simulator?\n\nБудут удалены приложение, компилятор, плата Arduino IDE и ярлыки из:\n{0}\n\nВаши скетчи сохранятся.", "确定卸载 Display Simulator？\n\n将从以下位置删除应用、编译器、Arduino IDE 开发板和快捷方式：\n{0}\n\n你的程序会保留。" }[I]; } }
    public static string unTitle { get { return new[] { "Uninstall Display Simulator", "Display Simulator deinstallieren", "Désinstaller Display Simulator", "Desinstalar Display Simulator", "Удаление Display Simulator", "卸载 Display Simulator" }[I]; } }
    public static string removed { get { return new[] { "Display Simulator has been removed.", "Display Simulator wurde entfernt.", "Display Simulator a été supprimé.", "Display Simulator se ha eliminado.", "Display Simulator удалён.", "Display Simulator 已删除。" }[I]; } }
    public static string done { get { return new[] { "Done", "Fertig", "Terminé", "Listo", "Готово", "完成" }[I]; } }
    public static string error { get { return new[] { "Error", "Fehler", "Erreur", "Error", "Ошибка", "错误" }[I]; } }
    public static string sWelcome { get { return new[] { "Welcome", "Willkommen", "Bienvenue", "Bienvenida", "Начало", "欢迎" }[I]; } }
    public static string sFolder { get { return new[] { "Install folder", "Installationsordner", "Dossier d’installation", "Carpeta de instalación", "Папка установки", "安装文件夹" }[I]; } }
    public static string sArduino { get { return new[] { "Arduino folder", "Arduino-Ordner", "Dossier Arduino", "Carpeta de Arduino", "Папка Arduino", "Arduino 文件夹" }[I]; } }
    public static string sOptions { get { return new[] { "Options", "Optionen", "Options", "Opciones", "Параметры", "选项" }[I]; } }
    public static string sInstall { get { return new[] { "Installation", "Installation", "Installation", "Instalación", "Установка", "安装" }[I]; } }
    public static string cancel { get { return new[] { "Cancel", "Abbrechen", "Annuler", "Cancelar", "Отмена", "取消" }[I]; } }
    public static string back { get { return new[] { "Back", "Zurück", "Retour", "Atrás", "Назад", "上一步" }[I]; } }
    public static string next { get { return new[] { "Next", "Weiter", "Suivant", "Siguiente", "Далее", "下一步" }[I]; } }
    public static string install { get { return new[] { "Install", "Installieren", "Installer", "Instalar", "Установить", "安装" }[I]; } }
    public static string where { get { return new[] { "Where to install?", "Wohin installieren?", "Où installer ?", "¿Dónde instalar?", "Куда установить?", "安装到哪里？" }[I]; } }
    public static string shortcuts { get { return new[] { "Shortcuts", "Verknüpfungen", "Raccourcis", "Accesos directos", "Ярлыки", "快捷方式" }[I]; } }
    public static string intro { get { return new[] { "Display Simulator runs Arduino and ESP32 programs with displays, buttons and sensors right on your PC, without any hardware.", "Der Display Simulator zeigt Arduino- und ESP32-Programme mit Display, Tastern und Sensoren direkt am PC, ganz ohne Hardware.", "Display Simulator exécute vos programmes Arduino et ESP32 avec écrans, boutons et capteurs sur votre PC, sans matériel.", "Display Simulator ejecuta programas de Arduino y ESP32 con pantallas, botones y sensores en tu PC, sin hardware.", "Display Simulator запускает программы Arduino и ESP32 с дисплеями, кнопками и датчиками прямо на ПК, без железа.", "Display Simulator 无需任何硬件，即可在电脑上运行带屏幕、按钮和传感器的 Arduino 与 ESP32 程序。" }[I]; } }
    public static string list { get { return new[] { "This will be installed:\n\n•  the Display Simulator app\n•  the compiler\n•  the “Display Simulator (PC)” board for the Arduino IDE", "Installiert werden:\n\n•  die App Display Simulator\n•  der Compiler\n•  das Board „Display Simulator (PC)“ für die Arduino IDE", "Seront installés :\n\n•  l’application Display Simulator\n•  le compilateur\n•  la carte « Display Simulator (PC) » pour l’IDE Arduino", "Se instalará:\n\n•  la aplicación Display Simulator\n•  el compilador\n•  la placa «Display Simulator (PC)» para Arduino IDE", "Будет установлено:\n\n•  приложение Display Simulator\n•  компилятор\n•  плата «Display Simulator (PC)» для Arduino IDE", "将安装：\n\n•  Display Simulator 应用\n•  编译器\n•  Arduino IDE 的“Display Simulator (PC)”开发板" }[I]; } }
    public static string found { get { return new[] { "✔  Arduino IDE 2 found", "✔  Arduino IDE 2 gefunden", "✔  IDE Arduino 2 détecté", "✔  Arduino IDE 2 encontrado", "✔  Arduino IDE 2 найдена", "✔  已找到 Arduino IDE 2" }[I]; } }
    public static string missing { get { return new[] { "Arduino IDE 2 is missing. Without it no sketch runs.", "Arduino IDE 2 fehlt noch. Ohne sie läuft kein Sketch.", "L’IDE Arduino 2 manque. Sans lui, aucun sketch ne tourne.", "Falta Arduino IDE 2. Sin él no se ejecuta ningún sketch.", "Нет Arduino IDE 2. Без неё скетчи не запустятся.", "缺少 Arduino IDE 2，没有它无法运行程序。" }[I]; } }
    public static string download { get { return new[] { "Download from arduino.cc", "Auf arduino.cc herunterladen", "Télécharger sur arduino.cc", "Descargar en arduino.cc", "Скачать с arduino.cc", "从 arduino.cc 下载" }[I]; } }
    public static string space { get { return new[] { "The app goes into this folder. It needs about 800 MB.", "In diesen Ordner kommt die App. Er braucht rund 800 MB.", "L’application va dans ce dossier (environ 800 Mo).", "La aplicación va en esta carpeta (unos 800 MB).", "Приложение будет в этой папке (около 800 МБ).", "应用将安装到此文件夹，约需 800 MB。" }[I]; } }
    public static string browse { get { return new[] { "Browse …", "Durchsuchen …", "Parcourir …", "Examinar …", "Обзор …", "浏览 …" }[I]; } }
    public static string std { get { return new[] { "Default", "Standard", "Par défaut", "Predeterminado", "По умолчанию", "默认" }[I]; } }
    public static string pickDir { get { return new[] { "Choose install folder", "Installationsordner wählen", "Choisir le dossier d’installation", "Elegir carpeta de instalación", "Выберите папку установки", "选择安装文件夹" }[I]; } }
    public static string sub { get { return new[] { "If the chosen folder is not empty, a “DisplaySimulator” subfolder is created inside it.", "Ist der gewählte Ordner nicht leer, wird darin ein Unterordner „DisplaySimulator“ angelegt.", "Si le dossier n’est pas vide, un sous-dossier « DisplaySimulator » y est créé.", "Si la carpeta no está vacía, se crea dentro la subcarpeta «DisplaySimulator».", "Если папка не пуста, в ней создаётся подпапка «DisplaySimulator».", "如果所选文件夹非空，会在其中创建“DisplaySimulator”子文件夹。" }[I]; } }
    public static string sketchHint { get { return new[] { "This is the Arduino IDE sketch folder (where your programs are). The board is added here.", "Das ist der Sketch-Ordner der Arduino IDE (dort liegen deine Programme). Hier wird das Board eingetragen.", "C’est le dossier des sketches de l’IDE Arduino. La carte y est ajoutée.", "Es la carpeta de sketches de Arduino IDE. Aquí se añade la placa.", "Это папка скетчей Arduino IDE. Сюда добавляется плата.", "这是 Arduino IDE 的程序文件夹，开发板会添加到这里。" }[I]; } }
    public static string looksOk { get { return new[] { "✔  Looks like an Arduino folder.", "✔  Sieht nach einem Arduino-Ordner aus.", "✔  Cela ressemble à un dossier Arduino.", "✔  Parece una carpeta de Arduino.", "✔  Похоже на папку Arduino.", "✔  看起来是 Arduino 文件夹。" }[I]; } }
    public static string exists { get { return new[] { "The folder exists but does not look like Arduino yet.", "Ordner ist da, sieht aber noch nicht nach Arduino aus.", "Le dossier existe mais ne ressemble pas à Arduino.", "La carpeta existe pero no parece de Arduino.", "Папка есть, но не похожа на Arduino.", "文件夹存在，但还不像 Arduino 文件夹。" }[I]; } }
    public static string willCreate { get { return new[] { "The folder does not exist yet. It will be created.", "Ordner gibt es noch nicht. Er wird angelegt.", "Le dossier n’existe pas encore ; il sera créé.", "La carpeta aún no existe; se creará.", "Папки ещё нет, она будет создана.", "文件夹尚不存在，将会创建。" }[I]; } }
    public static string auto { get { return new[] { "Find automatically", "Automatisch suchen", "Détecter", "Buscar automáticamente", "Найти автоматически", "自动查找" }[I]; } }
    public static string pickSketch { get { return new[] { "Choose Arduino sketch folder", "Arduino-Sketch-Ordner wählen", "Choisir le dossier des sketches", "Elegir carpeta de sketches", "Выберите папку скетчей", "选择 Arduino 程序文件夹" }[I]; } }
    public static string getIde { get { return new[] { "Install Arduino IDE 2 (needed to run sketches)", "Arduino IDE 2 installieren (nötig für Sketches)", "Installer l’Arduino IDE 2 (requis pour les sketches)", "Instalar Arduino IDE 2 (necesario para los sketches)", "Установить Arduino IDE 2 (нужна для скетчей)", "安装 Arduino IDE 2（运行程序所必需）" }[I]; } }
    public static string getLib { get { return new[] { "Install the U8g2 library (for OLED sketches)", "Bibliothek U8g2 installieren (für OLED-Sketches)", "Installer la bibliothèque U8g2 (sketches OLED)", "Instalar la biblioteca U8g2 (sketches OLED)", "Установить библиотеку U8g2 (для OLED)", "安装 U8g2 库（用于 OLED 程序）" }[I]; } }
    public static string terms { get { return new[] { "Downloaded from the internet. By ticking you accept their license terms.", "Wird aus dem Internet geladen. Mit dem Häkchen stimmst du deren Lizenzbedingungen zu.", "Téléchargé sur Internet. En cochant, vous acceptez leurs licences.", "Se descarga de internet. Al marcarlo aceptas sus licencias.", "Загружается из интернета. Отмечая, вы принимаете их лицензии.", "从网络下载。勾选即表示接受其许可条款。" }[I]; } }
    public static string loading { get { return new[] { "Downloading {0} …", "{0} wird heruntergeladen …", "Téléchargement de {0} …", "Descargando {0} …", "Загрузка {0} …", "正在下载 {0} …" }[I]; } }
    public static string extraFailed { get { return new[] { "The app is installed, but this could not be installed: {0}\n\nPlease add it yourself (arduino.cc or the library manager of the Arduino IDE).", "Die App ist installiert, aber das hat nicht geklappt: {0}\n\nBitte selbst nachholen (arduino.cc bzw. Bibliotheksverwaltung der Arduino IDE).", "L’application est installée, mais ceci a échoué : {0}\n\nAjoutez-le vous-même (arduino.cc ou le gestionnaire de bibliothèques).", "La aplicación está instalada, pero esto falló: {0}\n\nAñádelo tú (arduino.cc o el gestor de bibliotecas).", "Приложение установлено, но не удалось: {0}\n\nУстановите вручную (arduino.cc или менеджер библиотек).", "应用已安装，但以下内容安装失败：{0}\n\n请自行安装（arduino.cc 或 Arduino IDE 的库管理器）。" }[I]; } }
    public static string sources { get { return new[] { "Sources on GitHub:", "Quellen auf GitHub:", "Sources sur GitHub :", "Fuentes en GitHub:", "Исходники на GitHub:", "GitHub 源码：" }[I]; } }
    public static string deskLink { get { return new[] { "Desktop shortcut", "Verknüpfung auf dem Desktop", "Raccourci sur le Bureau", "Acceso directo en el escritorio", "Ярлык на рабочем столе", "桌面快捷方式" }[I]; } }
    public static string menuLink { get { return new[] { "Start menu entry", "Eintrag im Startmenü", "Entrée dans le menu Démarrer", "Entrada en el menú Inicio", "Пункт в меню «Пуск»", "开始菜单项" }[I]; } }
    public static string taskbar { get { return new[] { "Pin to taskbar: Windows does not allow programs to do that. After installing, start the app, right-click its taskbar icon and choose “Pin to taskbar”.", "An die Taskleiste anheften: Das erlaubt Windows keinem Programm. Nach der Installation die App starten, mit der rechten Maustaste auf ihr Symbol in der Taskleiste klicken und „An Taskleiste anheften“ wählen.", "Épingler à la barre des tâches : Windows l’interdit aux programmes. Lancez l’application, clic droit sur son icône, puis « Épingler à la barre des tâches ».", "Anclar a la barra de tareas: Windows no lo permite a los programas. Abre la app, clic derecho en su icono y «Anclar a la barra de tareas».", "Закрепить на панели задач: Windows не разрешает это программам. Запустите приложение, щёлкните значок правой кнопкой и выберите «Закрепить».", "固定到任务栏：Windows 不允许程序自动固定。安装后启动应用，右键任务栏图标，选择“固定到任务栏”。" }[I]; } }
    public static string start { get { return new[] { "Start", "Starten", "Lancer", "Iniciar", "Запустить", "启动" }[I]; } }
    public static string badPath { get { return new[] { "This path is not valid.", "Dieser Pfad ist nicht gültig.", "Ce chemin n’est pas valide.", "Esta ruta no es válida.", "Недопустимый путь.", "路径无效。" }[I]; } }
    public static string folder { get { return new[] { "Folder", "Ordner", "Dossier", "Carpeta", "Папка", "文件夹" }[I]; } }
    public static string working { get { return new[] { "Installing, this takes a few minutes …", "Wird installiert, das dauert ein paar Minuten …", "Installation en cours, quelques minutes …", "Instalando, tarda unos minutos …", "Установка, это займёт несколько минут …", "正在安装，需要几分钟 …" }[I]; } }
    public static string finished { get { return new[] { "✔  Done. Restart the Arduino IDE once.", "✔  Fertig. Die Arduino IDE einmal neu starten.", "✔  Terminé. Redémarrez l’IDE Arduino.", "✔  Listo. Reinicia Arduino IDE.", "✔  Готово. Перезапустите Arduino IDE.", "✔  完成。请重启一次 Arduino IDE。" }[I]; } }
    public static string closeBtn { get { return new[] { "Close", "Schließen", "Fermer", "Cerrar", "Закрыть", "关闭" }[I]; } }
    public static string failed { get { return new[] { "The installation failed.", "Die Installation ist fehlgeschlagen.", "L’installation a échoué.", "La instalación ha fallado.", "Установка не удалась.", "安装失败。" }[I]; } }
    public static string stillOpen { get { return new[] { "Is Display Simulator still open? Then please close it.", "Ist der Display Simulator noch geöffnet? Dann bitte schließen.", "Display Simulator est-il encore ouvert ? Fermez-le.", "¿Sigue abierto Display Simulator? Ciérralo.", "Display Simulator всё ещё открыт? Закройте его.", "Display Simulator 还开着吗？请先关闭。" }[I]; } }
}

static class Setup
{
    const string RegKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\DisplaySimulator";

    static string Arg(string[] a, string name)
    {
        foreach (var x in a) if (x.StartsWith("/" + name + "=", StringComparison.OrdinalIgnoreCase)) return x.Substring(name.Length + 2).Trim('"');
        return null;
    }
    static bool Has(string[] a, string name) { return Array.Exists(a, x => x.Equals("/" + name, StringComparison.OrdinalIgnoreCase)); }

    public static string DefaultDir { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "DisplaySimulator"); } }

    // Sketch-Ordner der Arduino IDE: zuerst aus deren Einstellungen, sonst Dokumente\Arduino
    public static string FindSketchbook()
    {
        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        var yaml = Path.Combine(home, ".arduinoIDE", "arduino-cli.yaml");
        try
        {
            if (File.Exists(yaml))
            {
                var m = Regex.Match(File.ReadAllText(yaml), @"^[ \t]+user:[ \t]*(.+?)[ \t\r]*$", RegexOptions.Multiline);
                if (m.Success && Directory.Exists(m.Groups[1].Value.Trim('"', '\''))) return m.Groups[1].Value.Trim('"', '\'').Replace('/', '\\');
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "Arduino");
    }

    public static bool ArduinoFound() { return ArduinoCli() != null; }

    static string ArduinoCli()
    {
        var rel = @"Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe";
        foreach (var v in new[] { "LOCALAPPDATA", "ProgramFiles", "ProgramFiles(x86)" })
        {
            var b = Environment.GetEnvironmentVariable(v);
            if (b == null) continue;
            var file = Path.Combine(b, v == "LOCALAPPDATA" ? "Programs" : "", rel);
            if (File.Exists(file)) return file;
        }
        return null;
    }
    public static bool HasU8g2(string sketchbook) { return Directory.Exists(Path.Combine(sketchbook, "libraries", "U8g2")); }

    static bool Run(string exe, string arguments, string sketchbook)
    {
        try
        {
            var info = new ProcessStartInfo(exe, arguments) { UseShellExecute = false, CreateNoWindow = true };
            if (sketchbook != null) info.EnvironmentVariables["ARDUINO_DIRECTORIES_USER"] = sketchbook;
            using (var p = Process.Start(info))
            {
                if (!p.WaitForExit(15 * 60 * 1000)) { p.Kill(); return false; }
                return p.ExitCode == 0;
            }
        }
        catch (Exception) { return false; }   // z. B. winget fehlt
    }

    // Wahlweise Arduino IDE (ueber winget) und U8g2 (ueber arduino-cli). Liefert, was nicht geklappt hat.
    public static List<string> Extras(string sketchbook, bool ide, bool u8g2, Action<string> now)
    {
        var missing = new List<string>();
        if (ide && !ArduinoFound())
        {
            now("Arduino IDE 2");
            Run("winget", "install --id ArduinoSA.IDE.stable --exact --source winget --silent --accept-source-agreements --accept-package-agreements", null);
            if (!ArduinoFound()) missing.Add("Arduino IDE 2");
        }
        if (u8g2 && !HasU8g2(sketchbook))
        {
            now("U8g2");
            var cli = ArduinoCli();
            if (cli == null || !Run(cli, "lib install U8g2", sketchbook)) missing.Add("U8g2");
        }
        return missing;
    }

    // Nie in einen fremden, gefuellten Ordner entpacken (der Deinstaller loescht Unterordner)
    public static string SafeDir(string dir)
    {
        dir = Path.GetFullPath(dir.Trim()).TrimEnd('\\');
        if (!Directory.Exists(dir) || Directory.GetFileSystemEntries(dir).Length == 0 || File.Exists(Path.Combine(dir, "uninstall.exe"))) return dir;
        return SafeDir(Path.Combine(dir, "DisplaySimulator"));
    }

    public static void Install(string dir, string sketchbook, bool desktop, bool startMenu, bool register, Action<int> progress)
    {
        using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip"))
        using (var zip = new ZipArchive(s, ZipArchiveMode.Read))
        {
            int n = 0, last = -1;
            var root = Path.GetFullPath(dir) + Path.DirectorySeparatorChar;
            foreach (var e in zip.Entries)
            {
                var target = Path.GetFullPath(Path.Combine(root, e.FullName));
                if (!target.StartsWith(root, StringComparison.OrdinalIgnoreCase) || e.FullName.EndsWith("/")) continue;
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                e.ExtractToFile(target, true);
                int p = ++n * 95 / zip.Entries.Count;
                if (p != last) { last = p; progress(p); }
            }
        }
        var board = Path.Combine(sketchbook, "hardware", "dispsim", "pc");
        if (Directory.Exists(board)) Directory.Delete(board, true);
        CopyDir(Path.Combine(dir, "ide-board", "pc"), board);
        var zig = Path.Combine(dir, "zig", "zig.exe").Replace('\\', '/');
        var app = Path.Combine(dir, "app", "DisplaySimulator.exe");
        foreach (var f in new[] { Path.Combine(board, "platform.txt"), Path.Combine(board, "tools", "launch.ps1") })
            File.WriteAllText(f, File.ReadAllText(f, Encoding.UTF8).Replace("@ZIG@", zig).Replace("@APP@", app.Replace('\\', '/')), new UTF8Encoding(false));
        var demo = Path.Combine(sketchbook, "DisplaySimDemo");
        var demoFile = Path.Combine(demo, "DisplaySimDemo.ino");
        if (!File.Exists(demoFile)) { Directory.CreateDirectory(demo); File.Copy(Path.Combine(dir, "ide-board", "examples", "Demo.ino"), demoFile); }
        if (desktop) Shortcut(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), app);
        if (startMenu) Shortcut(Environment.GetFolderPath(Environment.SpecialFolder.Programs), app);
        File.WriteAllText(Path.Combine(dir, "sketchbook.txt"), sketchbook, Encoding.UTF8);
        File.WriteAllText(Path.Combine(dir, "app", "language.txt"), L.Codes[L.I]);
        if (register) Register(dir);
        progress(100);
    }

    static void CopyDir(string from, string to)
    {
        Directory.CreateDirectory(to);
        foreach (var f in Directory.GetFiles(from)) File.Copy(f, Path.Combine(to, Path.GetFileName(f)), true);
        foreach (var d in Directory.GetDirectories(from)) CopyDir(d, Path.Combine(to, Path.GetFileName(d)));
    }

    static object Link(string file, out Type type)
    {
        var shellType = Type.GetTypeFromProgID("WScript.Shell");
        var link = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, Activator.CreateInstance(shellType), new object[] { file });
        type = link.GetType();
        return link;
    }
    static void Shortcut(string folder, string app)
    {
        Type t; var link = Link(Path.Combine(folder, "Display Simulator.lnk"), out t);
        t.InvokeMember("TargetPath", BindingFlags.SetProperty, null, link, new object[] { app });
        t.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, link, new object[] { Path.GetDirectoryName(app) });
        t.InvokeMember("Save", BindingFlags.InvokeMethod, null, link, null);
    }

    /* ---------- Deinstallieren ---------- */
    static void Register(string dir)
    {
        using (var k = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(RegKey))
        {
            k.SetValue("DisplayName", "Display Simulator");
            k.SetValue("DisplayVersion", "1.0");
            k.SetValue("DisplayIcon", Path.Combine(dir, "app", "DisplaySimulator.exe"));
            k.SetValue("InstallLocation", dir);
            k.SetValue("UninstallString", "\"" + Path.Combine(dir, "uninstall.exe") + "\"");
            k.SetValue("NoModify", 1); k.SetValue("NoRepair", 1);
        }
    }

    // Entfernt nur, was das Setup angelegt hat. Eigene Sketches bleiben.
    public static void Uninstall(string dir, string sketchbook)
    {
        var app = Path.Combine(dir, "app", "DisplaySimulator.exe");
        foreach (var p in Process.GetProcessesByName("DisplaySimulator"))
        {
            string path = null;
            try { path = p.MainModule.FileName; } catch { }
            if (string.Equals(path, app, StringComparison.OrdinalIgnoreCase)) throw new Exception(L.closeFirst);
        }
        var platform = Path.Combine(sketchbook, "hardware", "dispsim", "pc", "platform.txt");
        if (File.Exists(platform) && File.ReadAllText(platform).IndexOf(dir.Replace('\\', '/') + "/", StringComparison.OrdinalIgnoreCase) >= 0)
            Directory.Delete(Path.Combine(sketchbook, "hardware", "dispsim"), true);
        foreach (var f in new[] { Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs })
        {
            var file = Path.Combine(Environment.GetFolderPath(f), "Display Simulator.lnk");
            if (!File.Exists(file)) continue;
            Type t; var link = Link(file, out t);
            if (string.Equals(t.InvokeMember("TargetPath", BindingFlags.GetProperty, null, link, null) as string, app, StringComparison.OrdinalIgnoreCase)) File.Delete(file);
        }
        foreach (var sub in new[] { "app", "zig", "ide-board" })
            if (Directory.Exists(Path.Combine(dir, sub))) Directory.Delete(Path.Combine(dir, sub), true);
        foreach (var f in new[] { "uninstall.exe", "sketchbook.txt" })
            if (File.Exists(Path.Combine(dir, f))) File.Delete(Path.Combine(dir, f));
        if (Directory.Exists(dir) && Directory.GetFileSystemEntries(dir).Length == 0) Directory.Delete(dir);
        using (var k = Microsoft.Win32.Registry.CurrentUser.OpenSubKey(RegKey))
            if (k == null || !string.Equals(k.GetValue("InstallLocation") as string, dir, StringComparison.OrdinalIgnoreCase)) return;
        Microsoft.Win32.Registry.CurrentUser.DeleteSubKeyTree(RegKey, false);
    }

    // uninstall.exe kann sich nicht selbst loeschen: Kopie im Temp-Ordner starten
    static int RunUninstaller(string[] args)
    {
        var self = Assembly.GetExecutingAssembly().Location;
        var dir = Arg(args, "dir") ?? Path.GetDirectoryName(self);
        var note = Path.Combine(dir, "sketchbook.txt");
        var sketchbook = Arg(args, "sketchbook") ?? (File.Exists(note) ? File.ReadAllText(note).Trim() : FindSketchbook());
        var silent = Has(args, "silent");
        var langFile = Path.Combine(dir, "app", "language.txt");
        L.Set(Arg(args, "lang") ?? (File.Exists(langFile) ? File.ReadAllText(langFile) : "en"));
        if (!Has(args, "temp"))
        {
            var copy = Path.Combine(Path.GetTempPath(), "DisplaySimulator-uninstall.exe");
            File.Copy(self, copy, true);
            Process.Start(new ProcessStartInfo(copy, "/temp \"/dir=" + dir + "\" \"/sketchbook=" + sketchbook + "\"" + (silent ? " /silent" : "") + " /lang=" + L.Codes[L.I]) { UseShellExecute = false });
            return 0;
        }
        Application.EnableVisualStyles();
        if (!silent && MessageBox.Show(string.Format(L.askUn, dir), L.unTitle, MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return 0;
        Thread.Sleep(800);
        try { Uninstall(dir, sketchbook); if (!silent) MessageBox.Show(L.removed, L.done); return 0; }
        catch (Exception ex) { if (!silent) MessageBox.Show(ex.Message, L.error); else File.WriteAllText(Path.Combine(Path.GetTempPath(), "displaysim-setup-error.txt"), ex.ToString()); return 1; }
    }

    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();

    [STAThread]
    static int Main(string[] args)
    {
        if (Assembly.GetExecutingAssembly().GetManifestResourceInfo("payload.zip") == null) return RunUninstaller(args);
        L.Set(Arg(args, "lang"));
        var dir = Arg(args, "dir") ?? DefaultDir;
        var sketchbook = Arg(args, "sketchbook") ?? FindSketchbook();
        if (Has(args, "silent"))
        {
            var links = !Has(args, "noshortcuts");
            try
            {
                Install(dir, sketchbook, links, links, links, p => { });
                return Extras(sketchbook, Has(args, "arduino"), Has(args, "u8g2"), x => { }).Count == 0 ? 0 : 2;
            }
            catch (Exception ex) { File.WriteAllText(Path.Combine(Path.GetTempPath(), "displaysim-setup-error.txt"), ex.ToString()); return 1; }
        }
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.Run(new SetupForm(dir, sketchbook));
        return 0;
    }
}

/* ---------- Oberflaeche ---------- */
class SetupForm : Form
{
    static readonly Color Back = Color.FromArgb(36, 36, 42), Side = Color.FromArgb(26, 26, 31), Field = Color.FromArgb(52, 52, 60);
    static readonly Color Fg = Color.FromArgb(232, 232, 237), Dim = Color.FromArgb(152, 152, 163), Accent = Color.FromArgb(10, 132, 255);
    static string[] Steps { get { return new[] { L.sWelcome, L.sFolder, L.sArduino, L.sOptions, L.sInstall }; } }

    readonly float z;
    readonly Panel side = new Panel(), page = new Panel();
    readonly Button back, next, cancel;
    readonly string[] args = new string[2];                       // 0 = Ziel, 1 = Arduino-Ordner
    bool desktop = true, startMenu = true, getIde = true, getLib = true, busy, done, failed;
    int step;

    int S(int v) { return (int)Math.Round(v * z); }

    public SetupForm(string dir, string sketchbook)
    {
        args[0] = dir; args[1] = sketchbook;
        using (var g = CreateGraphics()) z = g.DpiX / 96f;
        AutoScaleMode = AutoScaleMode.None;
        Text = "Display Simulator – Setup"; ClientSize = new Size(S(700), S(440)); FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen; Font = new Font("Segoe UI", 9.5f); BackColor = Back; ForeColor = Fg;
        try { Icon = Icon.ExtractAssociatedIcon(Assembly.GetExecutingAssembly().Location); } catch { }
        side.SetBounds(0, 0, S(210), S(440)); side.BackColor = Side; side.Paint += PaintSide; Controls.Add(side);
        page.SetBounds(S(210), 0, S(490), S(380)); Controls.Add(page);
        cancel = Btn(this, L.cancel, 234, 392, 110, false);
        back = Btn(this, L.back, 450, 392, 108, false);
        next = Btn(this, L.next, 568, 392, 108, true);
        cancel.Click += (s, e) => Close();
        back.Click += (s, e) => Go(step - 1);
        next.Click += (s, e) => Next();
        AcceptButton = next;
        FormClosing += (s, e) => { if (busy) e.Cancel = true; };
        Go(0);
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        int on = 1; DwmSetWindowAttribute(Handle, 20, ref on, 4);   // dunkle Titelleiste
    }
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int attr, ref int value, int size);

    public static void DrawLogo(Graphics g, int x, int y, int size)
    {
        g.SmoothingMode = SmoothingMode.AntiAlias;
        float u = size / 64f;
        using (var p = Round(new RectangleF(x, y, size, size), 15 * u))
        using (var b = new LinearGradientBrush(new Rectangle(x, y, size + 1, size + 1), Color.FromArgb(125, 216, 255), Color.FromArgb(10, 92, 230), 55f)) g.FillPath(b, p);
        using (var p = Round(new RectangleF(x + 11 * u, y + 15 * u, 42 * u, 30 * u), 5 * u)) using (var b = new SolidBrush(Color.FromArgb(14, 16, 24))) g.FillPath(b, p);
        var bars = new[] { new { y = 22f, w = 30f, c = Color.White }, new { y = 29f, w = 20f, c = Color.FromArgb(48, 209, 88) }, new { y = 36f, w = 25f, c = Color.FromArgb(255, 214, 10) } };
        foreach (var r in bars) using (var b = new SolidBrush(r.c)) g.FillRectangle(b, x + 17 * u, y + r.y * u, r.w * u, 3.5f * u);
        using (var b = new SolidBrush(Color.White)) for (int i = 0; i < 5; i++) g.FillRectangle(b, x + (19 + i * 6) * u, y + 49 * u, 3 * u, 6 * u);
    }
    static GraphicsPath Round(RectangleF r, float rad)
    {
        var p = new GraphicsPath(); float d = rad * 2;
        p.AddArc(r.X, r.Y, d, d, 180, 90); p.AddArc(r.Right - d, r.Y, d, d, 270, 90); p.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90); p.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
        p.CloseFigure(); return p;
    }

    void PaintSide(object sender, PaintEventArgs e)
    {
        var g = e.Graphics;
        DrawLogo(g, S(24), S(26), S(64));
        using (var f = new Font("Segoe UI", 13f, FontStyle.Bold)) TextRenderer.DrawText(g, "Display Simulator", f, new Point(S(20), S(102)), Fg);
        TextRenderer.DrawText(g, "Version 1.0", Font, new Point(S(22), S(128)), Dim);
        for (int i = 0; i < Steps.Length; i++)
        {
            int y = S(186 + i * 34);
            using (var b = new SolidBrush(i == step ? Accent : i < step ? Color.FromArgb(48, 209, 88) : Field)) g.FillEllipse(b, S(24), y + S(5), S(9), S(9));
            TextRenderer.DrawText(g, Steps[i], Font, new Point(S(42), y), i == step ? Fg : Dim);
        }
    }

    Label Lbl(string text, int x, int y, int w, int h, Color color, float size = 9.5f, FontStyle style = FontStyle.Regular)
    {
        var l = new Label { Text = text, ForeColor = color, Font = new Font("Segoe UI", size, style), UseMnemonic = false };
        l.SetBounds(S(x), S(y), S(w), S(h)); page.Controls.Add(l); return l;
    }
    Button Btn(Control parent, string text, int x, int y, int w, bool primary)
    {
        var b = new Button { Text = text, FlatStyle = FlatStyle.Flat, BackColor = primary ? Accent : Field, ForeColor = Color.White, Cursor = Cursors.Hand };
        b.FlatAppearance.BorderSize = 0; b.SetBounds(S(x), S(y), S(w), S(32)); parent.Controls.Add(b); return b;
    }
    TextBox Box(int index, int y)
    {
        var t = new TextBox { Text = args[index], BackColor = Field, ForeColor = Fg, BorderStyle = BorderStyle.FixedSingle };
        t.SetBounds(S(28), S(y), S(434), S(26)); t.TextChanged += (s, e) => args[index] = t.Text; page.Controls.Add(t); return t;
    }
    void Browse(TextBox box, string title)
    {
        using (var d = new FolderBrowserDialog { Description = title, SelectedPath = Directory.Exists(box.Text) ? box.Text : "", ShowNewFolderButton = true })
            if (d.ShowDialog(this) == DialogResult.OK) box.Text = d.SelectedPath;
    }
    CheckBox Check(string text, int y, bool value, Action<bool> set)
    {
        var c = new CheckBox { Text = text, Checked = value, Cursor = Cursors.Hand };
        c.SetBounds(S(28), S(y), S(434), S(28)); c.CheckedChanged += (s, e) => set(c.Checked); page.Controls.Add(c); return c;
    }

    // Offizielle Projektseiten, damit man sieht, woher die Sachen kommen
    void SourceLink(string text, string url, int x, int y)
    {
        var l = new LinkLabel { Text = text, LinkColor = Accent, ForeColor = Dim, AutoSize = true, UseMnemonic = false };
        l.Location = new Point(S(x), S(y));
        l.LinkArea = new LinkArea(text.IndexOf(text.Contains("Arduino IDE") ? "Arduino IDE" : "U8g2", StringComparison.Ordinal), text.Contains("Arduino IDE") ? 11 : text.Length);
        l.LinkClicked += (s, e) => Process.Start(url);
        page.Controls.Add(l);
    }

    void Go(int to)
    {
        step = to; page.Controls.Clear(); side.Invalidate();
        back.Visible = step > 0 && step < 4; cancel.Visible = step < 4;
        next.Text = step == 3 ? L.install : L.next; back.Text = L.back; cancel.Text = L.cancel; next.Enabled = true;
        var titles = new[] { L.sWelcome, L.where, L.sArduino, L.sOptions, L.sInstall };
        if (step == 0)
        {
            var pick = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList, FlatStyle = FlatStyle.Flat, BackColor = Field, ForeColor = Fg, Cursor = Cursors.Hand };
            pick.Items.AddRange(L.Names); pick.SelectedIndex = L.I; pick.SetBounds(S(336), S(30), S(126), S(28));
            pick.SelectedIndexChanged += (s, e) => { L.I = pick.SelectedIndex; BeginInvoke((Action)(() => Go(0))); };
            page.Controls.Add(pick);
        }
        Lbl(titles[step], 26, 26, 300, 36, Fg, 16f, FontStyle.Bold);

        if (step == 0)
        {
            Lbl(L.intro, 28, 78, 440, 60, Fg);
            Lbl(L.list, 28, 148, 440, 110, Dim);
            if (Setup.ArduinoFound()) Lbl(L.found, 28, 280, 440, 24, Color.FromArgb(48, 209, 88));
            else
            {
                Lbl(L.missing, 28, 272, 440, 22, Color.FromArgb(255, 159, 10));
                var link = new LinkLabel { Text = L.download, LinkColor = Accent };
                link.SetBounds(S(28), S(296), S(440), S(24)); link.LinkClicked += (s, e) => Process.Start("https://www.arduino.cc/en/software"); page.Controls.Add(link);
            }
        }
        if (step == 1)
        {
            Lbl(L.space, 28, 78, 440, 24, Dim);
            var box = Box(0, 112);
            Btn(page, L.browse, 28, 150, 140, false).Click += (s, e) => Browse(box, L.pickDir);
            Btn(page, L.std, 176, 150, 100, false).Click += (s, e) => box.Text = Setup.DefaultDir;
            Lbl(L.sub, 28, 200, 440, 44, Dim);
        }
        if (step == 2)
        {
            Lbl(L.sketchHint, 28, 74, 440, 44, Dim);
            var box = Box(1, 128);
            var state = Lbl("", 28, 208, 440, 44, Dim);
            Action check = () =>
            {
                bool there = Directory.Exists(box.Text);
                bool used = there && (Directory.Exists(Path.Combine(box.Text, "libraries")) || Directory.GetFiles(box.Text, "*.ino", SearchOption.TopDirectoryOnly).Length > 0 || Directory.Exists(Path.Combine(box.Text, "hardware")));
                state.ForeColor = used ? Color.FromArgb(48, 209, 88) : Color.FromArgb(255, 159, 10);
                state.Text = used ? L.looksOk : there ? L.exists : L.willCreate;
            };
            box.TextChanged += (s, e) => check();
            Btn(page, L.auto, 28, 166, 170, false).Click += (s, e) => { box.Text = Setup.FindSketchbook(); check(); };
            Btn(page, L.browse, 206, 166, 140, false).Click += (s, e) => Browse(box, L.pickSketch);
            check();
        }
        if (step == 3)
        {
            Check(L.deskLink, 82, desktop, v => desktop = v);
            Check(L.menuLink, 116, startMenu, v => startMenu = v);
            int y = 150;
            bool noIde = !Setup.ArduinoFound(), noLib = !Setup.HasU8g2(args[1]);
            if (noIde) { Check(L.getIde, y, getIde, v => getIde = v); y += 30; }
            if (noLib) { Check(L.getLib, y, getLib, v => getLib = v); y += 30; }
            if (noIde || noLib) { Lbl(L.terms, 46, y, 420, 38, Dim, 8.5f); y += 42; }
            SourceLink(L.sources + "  Arduino IDE", "https://github.com/arduino/arduino-ide", 28, y);
            SourceLink("U8g2 (olikraus)", "https://github.com/olikraus/u8g2", 270, y);
            y += 28;
            Lbl(L.taskbar, 28, y, 440, 50, Dim, 8.5f);
            Lbl("App:  " + args[0] + "\nArduino:  " + args[1], 28, 340, 440, 40, Dim, 8.5f);
        }
    }

    void Next()
    {
        if (done) { Process.Start(Path.Combine(args[0], "app", "DisplaySimulator.exe")); Close(); return; }
        if (failed) { Close(); return; }
        try
        {
            if (step == 1) args[0] = Setup.SafeDir(args[0]);
            if (step == 2) args[1] = Path.GetFullPath(args[1].Trim());
        }
        catch (Exception) { MessageBox.Show(this, L.badPath, L.folder); return; }
        if (step < 3) { Go(step + 1); return; }

        Go(4); busy = true; next.Enabled = false;
        var state = Lbl(L.working, 28, 90, 440, 24, Dim);
        var bar = new ProgressBar(); bar.SetBounds(S(28), S(124), S(434), S(14)); page.Controls.Add(bar);
        string dir = args[0], sketch = args[1]; bool d = desktop, m = startMenu, ide = getIde, lib = getLib;
        var missing = new List<string>();
        var t = new Thread(() =>
        {
            string error = null;
            try
            {
                Setup.Install(dir, sketch, d, m, true, p => BeginInvoke((Action)(() => bar.Value = p)));
                missing = Setup.Extras(sketch, ide, lib, what => BeginInvoke((Action)(() => { state.Text = string.Format(L.loading, what); bar.Style = ProgressBarStyle.Marquee; })));
                BeginInvoke((Action)(() => bar.Style = ProgressBarStyle.Blocks));
            }
            catch (Exception ex) { error = ex.Message; }
            BeginInvoke((Action)(() =>
            {
                busy = false; next.Enabled = true;
                if (error == null) { done = true; next.Text = L.start; state.ForeColor = Color.FromArgb(48, 209, 88); state.Text = L.finished;
                    if (missing.Count > 0) { state.ForeColor = Color.FromArgb(255, 159, 10); Lbl(string.Format(L.extraFailed, string.Join(", ", missing.ToArray())), 28, 156, 440, 100, Dim); } }
                else { failed = true; next.Text = L.closeBtn; state.ForeColor = Color.FromArgb(255, 69, 58); state.Text = L.failed; Lbl(error + "\n\n" + L.stillOpen, 28, 156, 440, 150, Dim); }
            }));
        });
        t.IsBackground = true; t.Start();
    }
}
