#pragma once
#include "Adafruit_ST7789.h"
#define INITR_GREENTAB 0x00
#define INITR_REDTAB 0x01
#define INITR_BLACKTAB 0x02
#define INITR_144GREENTAB 0x01
#define INITR_MINI160x80 0x04
#define ST7735_BLACK ST77XX_BLACK
#define ST7735_WHITE ST77XX_WHITE
#define ST7735_RED ST77XX_RED
#define ST7735_GREEN ST77XX_GREEN
#define ST7735_BLUE ST77XX_BLUE
#define ST7735_CYAN ST77XX_CYAN
#define ST7735_MAGENTA ST77XX_MAGENTA
#define ST7735_YELLOW ST77XX_YELLOW
#define ST7735_ORANGE ST77XX_ORANGE
class Adafruit_ST7735 : public SimPanel {
 public:
  template <class... A> Adafruit_ST7735(A...) : SimPanel(128, 160, false, false, "ST7735") {}
  void initR(uint8_t tab = INITR_GREENTAB) { if (tab == INITR_MINI160x80) setSize(80, 160); else setSize(128, 160); }
  void initB() { setSize(128, 160); }
  void initG() { setSize(128, 160); }
  void initS(uint8_t = 0) { setSize(128, 160); }
  void enableDisplay(bool) {}
  void setSPISpeed(uint32_t) {}
};
