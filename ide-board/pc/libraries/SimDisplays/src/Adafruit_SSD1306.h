#pragma once
#include "Adafruit_GFX.h"
#include <Wire.h>
#include <SPI.h>
#define SSD1306_BLACK 0
#define SSD1306_WHITE 1
#define SSD1306_INVERSE 2
#define BLACK SSD1306_BLACK
#define WHITE SSD1306_WHITE
#define INVERSE SSD1306_INVERSE
#define SSD1306_EXTERNALVCC 0x01
#define SSD1306_SWITCHCAPVCC 0x02
class Adafruit_SSD1306 : public SimPanel {
 public:
  template <class... A> Adafruit_SSD1306(uint8_t w, uint8_t h, A...) : SimPanel(w, h, true, true, "SSD1306") {}
  bool begin(uint8_t = SSD1306_SWITCHCAPVCC, uint8_t = 0x3C, bool = true, bool = true) { announce(); return true; }
  void clearDisplay() { fillScreen(0); }
  void ssd1306_command(uint8_t) {}
  void dim(bool) {}
  void invertDisplay(bool) override {}
  uint8_t *getBuffer() { return nullptr; }
  void startscrollright(uint8_t, uint8_t) {}
  void startscrollleft(uint8_t, uint8_t) {}
  void stopscroll() {}
};
