#pragma once
#include "Adafruit_GFX.h"
#define ST77XX_BLACK 0x0000
#define ST77XX_WHITE 0xFFFF
#define ST77XX_RED 0xF800
#define ST77XX_GREEN 0x07E0
#define ST77XX_BLUE 0x001F
#define ST77XX_CYAN 0x07FF
#define ST77XX_MAGENTA 0xF81F
#define ST77XX_YELLOW 0xFFE0
#define ST77XX_ORANGE 0xFC00
#define ST7789_BLACK ST77XX_BLACK
#define ST7789_WHITE ST77XX_WHITE
#define ST7789_RED ST77XX_RED
#define ST7789_GREEN ST77XX_GREEN
#define ST7789_BLUE ST77XX_BLUE
#define ST7789_YELLOW ST77XX_YELLOW
#define ST7789_CYAN ST77XX_CYAN
#define ST7789_MAGENTA ST77XX_MAGENTA
#define ST7789_ORANGE ST77XX_ORANGE
class Adafruit_ST7789 : public SimPanel {
 public:
  template <class... A> Adafruit_ST7789(A...) : SimPanel(240, 320, false, false, "ST7789") {}
  void init(uint16_t w, uint16_t h, uint8_t = 0) { setSize(w, h); }
  void enableDisplay(bool) {}
  void enableTearing(bool) {}
  void enableSleep(bool) {}
  void setSPISpeed(uint32_t) {}
};
typedef Adafruit_ST7789 Adafruit_ST77xx;
