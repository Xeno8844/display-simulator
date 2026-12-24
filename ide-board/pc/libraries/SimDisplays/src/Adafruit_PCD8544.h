#pragma once
#include "Adafruit_GFX.h"
#undef BLACK
#undef WHITE
#define BLACK 1
#define WHITE 0
class Adafruit_PCD8544 : public SimPanel {
 public:
  template <class... A> Adafruit_PCD8544(A...) : SimPanel(84, 48, true, true, "PCD8544") {}
  void begin(uint8_t = 40, uint8_t = 0x04) { announce(); }
  void clearDisplay() { fillScreen(0); }
  void setContrast(uint8_t) {}
  void setBias(uint8_t) {}
};
