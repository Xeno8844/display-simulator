#pragma once
#include "Adafruit_GFX.h"
#define GC9A01A_BLACK 0x0000
#define GC9A01A_WHITE 0xFFFF
#define GC9A01A_RED 0xF800
#define GC9A01A_GREEN 0x07E0
#define GC9A01A_BLUE 0x001F
#define GC9A01A_CYAN 0x07FF
#define GC9A01A_MAGENTA 0xF81F
#define GC9A01A_YELLOW 0xFFE0
class Adafruit_GC9A01A : public SimPanel {
 public:
  template <class... A> Adafruit_GC9A01A(A...) : SimPanel(240, 240, false, false, "GC9A01") {}
  void begin(uint32_t = 0) { setSize(240, 240); }
};
