#pragma once
#include "Adafruit_GFX.h"
#define ILI9341_BLACK 0x0000
#define ILI9341_NAVY 0x000F
#define ILI9341_DARKGREEN 0x03E0
#define ILI9341_BLUE 0x001F
#define ILI9341_RED 0xF800
#define ILI9341_GREEN 0x07E0
#define ILI9341_CYAN 0x07FF
#define ILI9341_MAGENTA 0xF81F
#define ILI9341_YELLOW 0xFFE0
#define ILI9341_WHITE 0xFFFF
#define ILI9341_ORANGE 0xFD20
#define ILI9341_LIGHTGREY 0xC618
#define ILI9341_DARKGREY 0x7BEF
#define ILI9341_PINK 0xFC18
class Adafruit_ILI9341 : public SimPanel {
 public:
  template <class... A> Adafruit_ILI9341(A...) : SimPanel(240, 320, false, false, "ILI9341") {}
  void begin(uint32_t = 0) { setSize(240, 320); }
  void setScrollMargins(uint16_t, uint16_t) {}
  void scrollTo(uint16_t) {}
};
