# Display Simulator

[English](README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Русский](README.ru.md) · **中文**

**无需任何硬件，直接在电脑上运行带屏幕、按钮和传感器的 Arduino 与 ESP32 程序。**

![主界面](docs/en/start.png)

*截图为英文界面。切换中文：**⚙ Settings → Language**，或在安装程序中选择中文。*

## 功能

- **显示屏：** TFT、IPS、OLED、电子墨水屏、Nokia 5110、字符 LCD，也可自定义任意尺寸
- **3D 面包板：** LED、红绿灯、电机、舵机、继电器、蜂鸣器、按钮、电位器、摇杆和传感器
- **运行真正的 Arduino 程序**（`.ino`），也可直接从 Arduino IDE 上传
- **一键示例：** 自动搭好面包板并启动程序
- **开发板：** ESP32 DevKit、Arduino Uno、Arduino Nano、Raspberry Pi Pico（用于接线）
- **自动检查更新**

## 安装

需要 **Windows 10 或 11** 和免费的 [**Arduino IDE 2**](https://www.arduino.cc/en/software)。

1. 安装 Arduino IDE 2 并启动一次。
2. 从 [Releases](../../releases/latest) 下载 `DisplaySimulator-Setup.exe` 并运行。
3. 选择语言，按步骤完成：安装文件夹、Arduino 文件夹、快捷方式。
4. 重启 Arduino IDE。

安装程序还可以替你安装 **Arduino IDE 2** 和 **U8g2** 库（在“选项”步骤勾选，从网络下载）。官方项目：[Arduino IDE](https://github.com/arduino/arduino-ide)、[olikraus 的 U8g2](https://github.com/olikraus/u8g2)。

![安装程序](docs/en/setup.png)

安装程序包含应用、编译器（Zig）和开发板 **Display Simulator (PC)**。不需要驱动，也不需要 ESP32。
安装程序没有数字签名：如果出现“Windows 已保护你的电脑”，请选择 *更多信息 → 仍要运行*。

## 快速上手

最快的方式是点击标题栏的 **✨ 示例**：

![示例](docs/en/beispiele.png)

| 示例 | 操作 |
|---|---|
| 按钮控制 LED | 按住按钮 |
| 红绿灯 | 观看即可 |
| 电位器控制舵机 | 拖动电位器 |
| 移动警报 | 点击人体传感器 |
| 在 OLED 上显示 | 拖动电位器 |

窗口分三部分：**左侧**选择屏幕和程序，**中间**是屏幕或面包板，**右侧**是*试一试*（JavaScript 小沙盒）和*实物接线*（接线表和代码）。

## 面包板

![面包板](docs/en/steckbrett.png)

- **+ 元件** 打开元件库，添加后自动接线。
- **自定义显示屏：** 类型、像素、英寸、圆形或矩形。
- **3D 视图：** 拖动旋转，右键拖动平移，滚轮缩放，双击复位视角。
- **原理图：** 自己从引脚脚位拉线；点击导线即可删除。

**超声波（HC-SR04）和 DHT11/DHT22：** 拖动旋钮调整距离、温度（红色）或湿度（蓝色）。程序用 `pulseIn` 和 `DHT.h`（已内置）读取。

**BME280、RFID RC522、声音和舵机：** 已内置 `Adafruit_BME280.h`、`MFRC522.h` 和 `Servo.h` / `ESP32Servo.h`。点击两张卡片之一即可贴近读卡器。`tone()` 会发出真实声音；选择 Uno、Nano 或 Pico 时 `analogRead` 返回 0–1023。

![BME280, RFID](docs/en/sensoren.png)

![元件库](docs/en/teile.png)

## 运行自己的程序

**在应用中：** *打开程序 (.ino) …*，或把文件拖进窗口。每次保存都会自动重新编译。

**从 Arduino IDE：** *工具 → 开发板 → Display Simulator → Display Simulator (PC)*，端口留空，点击**上传**。

支持的库（简化的电脑版）：`Adafruit_GFX`、`Adafruit_ST7789`、`Adafruit_ST7735`、`Adafruit_ILI9341`、`Adafruit_GC9A01A`、`Adafruit_SSD1306`、`Adafruit_SH110X`、`Adafruit_PCD8544`、`TFT_eSPI`（基础功能，无 sprite）、`LiquidCrystal`、`LiquidCrystal_I2C`、`U8g2`（I2C SSD1306 OLED；需在 IDE 中安装）。

`Serial.println("@btn 名称|命令")` 会在应用中添加一个按钮，点击后通过 Serial 把`命令`发回你的程序。

## 实物接线

仅模拟时不需要。该标签页显示所选屏幕与真实开发板之间的接线，以及代码开头。

![实物接线](docs/en/anschliessen.png)

## 更新

启动时以及之后每 6 小时，应用会在 GitHub 上查找新版本，并询问**下载并安装**还是**稍后**。也可手动：**⚙ 设置 → 检查更新**，或使用时钟旁的图标。运行前会校验文件。仅当本仓库公开时有效。

## 设置与卸载

**⚙ 设置**：语言、颜色、*关闭时最小化到托盘*、3D 视图、面包板、导线、声音、预设。开启后点 **X** 应用仍在时钟旁运行；退出：右键图标 → **退出**。

卸载：先退出应用，然后在 *Windows 设置 → 应用 → Display Simulator → 卸载*，或运行 `uninstall.exe`。你的程序会保留。

## 常见问题

| 问题 | 解决办法 |
|---|---|
| 找不到 `arduino-cli` | 安装 Arduino IDE 2。 |
| IDE 里没有该开发板 | 完全重启 IDE。 |
| 编译失败 | 查看右下角的提示，常见原因是使用了模拟器不支持的库（如 `FastLED.h`）。 |
| 元件没反应 | 确认程序使用的引脚与元件一致。 |

## 限制

- Wi-Fi 只是模拟：连接总是成功，`getLocalTime` 使用电脑时钟，但不会发送任何数据。`HTTPClient` 返回错误。
- 蓝牙：`BluetoothSerial` 输出到串口控制台。不支持 BLE。
- 不支持模拟：硬件寄存器和屏幕驱动的真实时序
- 实物接线前请查阅数据手册。

从源码构建：见[英文 README](README.md#build-from-source)。

## 许可证

[MIT](LICENSE)。安装程序中还包含 Electron 和 Zig，它们附带各自的许可证文件。
