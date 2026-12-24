#pragma once
#include "Adafruit_GFX.h"
#include <Wire.h>
#define SH110X_BLACK 0
#define SH110X_WHITE 1
#define SH110X_INVERSE 2
class Adafruit_SH110X : public SimPanel {
 public:
  template <class... A> Adafruit_SH110X(uint16_t w, uint16_t h, A...) : SimPanel(w, h, true, true, "SH1106") {}
  bool begin(uint8_t = 0x3C, bool = true) { announce(); return true; }
  void clearDisplay() { fillScreen(0); }
  void oled_command(uint8_t) {}
  void setContrast(uint8_t) {}
  void invertDisplay(bool) override {}
};
typedef Adafruit_SH110X Adafruit_SH1106G;
typedef Adafruit_SH110X Adafruit_SH1107;
