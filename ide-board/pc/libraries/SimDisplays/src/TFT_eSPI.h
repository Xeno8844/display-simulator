// TFT_eSPI-kompatible Klasse (Auswahl der haeufigsten Funktionen)
#pragma once
#include "Adafruit_GFX.h"
#define TFT_BLACK 0x0000
#define TFT_NAVY 0x000F
#define TFT_DARKGREEN 0x03E0
#define TFT_DARKCYAN 0x03EF
#define TFT_MAROON 0x7800
#define TFT_PURPLE 0x780F
#define TFT_OLIVE 0x7BE0
#define TFT_LIGHTGREY 0xD69A
#define TFT_DARKGREY 0x7BEF
#define TFT_BLUE 0x001F
#define TFT_GREEN 0x07E0
#define TFT_CYAN 0x07FF
#define TFT_RED 0xF800
#define TFT_MAGENTA 0xF81F
#define TFT_YELLOW 0xFFE0
#define TFT_WHITE 0xFFFF
#define TFT_ORANGE 0xFDA0
#define TFT_GREENYELLOW 0xB7E0
#define TFT_PINK 0xFE19
#define TFT_BROWN 0x9A60
#define TFT_GOLD 0xFEA0
#define TFT_SILVER 0xC618
#define TFT_SKYBLUE 0x867D
#define TFT_VIOLET 0x915C
#define TFT_TRANSPARENT 0x0120
#define TL_DATUM 0
#define TC_DATUM 1
#define TR_DATUM 2
#define ML_DATUM 3
#define CL_DATUM 3
#define MC_DATUM 4
#define CC_DATUM 4
#define MR_DATUM 5
#define CR_DATUM 5
#define BL_DATUM 6
#define BC_DATUM 7
#define BR_DATUM 8
class TFT_eSPI : public SimPanel {
 public:
  TFT_eSPI(int16_t w = 0, int16_t h = 0) : SimPanel(w ? w : sim_env_w(), h ? h : sim_env_h(), false, false, "TFT_eSPI") {}
  void init(uint8_t = 0) { announce(); }
  void begin(uint8_t = 0) { init(); }
  void setTextDatum(uint8_t d) { datum = d; }
  void setTextFont(uint8_t) {}
  void setTextPadding(uint16_t) {}
  void setSwapBytes(bool) {}
  void setFreeFont(const GFXfont * = nullptr) {}
  void setViewport(int32_t, int32_t, int32_t, int32_t, bool = true) {}
  void resetViewport() {}
  void writecommand(uint8_t) {}
  void writedata(uint8_t) {}
  void fillRectVGradient(int16_t x, int16_t y, int16_t w, int16_t h, uint32_t c1, uint32_t c2) {
    for (int16_t j = 0; j < h; j++) {
      uint8_t r = (((c1 >> 11) & 31) * (h - j) + ((c2 >> 11) & 31) * j) / h, g = (((c1 >> 5) & 63) * (h - j) + ((c2 >> 5) & 63) * j) / h, b = ((c1 & 31) * (h - j) + (c2 & 31) * j) / h;
      fillRect(x, y + j, w, 1, (r << 11) | (g << 5) | b);
    }
  }
  int16_t textWidth(const String &s, uint8_t = 1) { return s.length() * 6 * textsize_x; }
  int16_t textWidth(const char *s, uint8_t = 1) { return strlen(s) * 6 * textsize_x; }
  int16_t fontHeight(int16_t = 1) { return 8 * textsize_y; }
  int16_t drawString(const String &s, int32_t x, int32_t y, uint8_t = 1) {
    int16_t w = textWidth(s), h = 8 * textsize_y;
    int32_t px = x, py = y;
    switch (datum % 3) { case 1: px -= w / 2; break; case 2: px -= w; break; }
    switch (datum / 3) { case 1: py -= h / 2; break; case 2: py -= h; break; }
    int16_t sx = cursor_x, sy = cursor_y; bool sw = wrap; wrap = false;
    cursor_x = px; cursor_y = py; print(s);
    cursor_x = sx; cursor_y = sy; wrap = sw;
    return w;
  }
  int16_t drawString(const char *s, int32_t x, int32_t y, uint8_t f = 1) { return drawString(String(s), x, y, f); }
  int16_t drawCentreString(const String &s, int32_t x, int32_t y, uint8_t f = 1) { uint8_t d = datum; datum = TC_DATUM; int16_t w = drawString(s, x, y, f); datum = d; return w; }
  int16_t drawRightString(const String &s, int32_t x, int32_t y, uint8_t f = 1) { uint8_t d = datum; datum = TR_DATUM; int16_t w = drawString(s, x, y, f); datum = d; return w; }
  int16_t drawNumber(long n, int32_t x, int32_t y, uint8_t f = 1) { return drawString(String(n), x, y, f); }
  int16_t drawFloat(float v, uint8_t dec, int32_t x, int32_t y, uint8_t f = 1) { return drawString(String(v, dec), x, y, f); }
  void pushImage(int32_t x, int32_t y, int32_t w, int32_t h, const uint16_t *data) { drawRGBBitmap(x, y, data, w, h); }
  void drawEllipse(int16_t x, int16_t y, int32_t rx, int32_t ry, uint16_t c) { sim_cmd("de", x, y, rx, ry, c); }
  void fillEllipse(int16_t x, int16_t y, int32_t rx, int32_t ry, uint16_t c) { sim_cmd("fe", x, y, rx, ry, c); }
  void drawSmoothCircle(int32_t x, int32_t y, int32_t r, uint32_t c, uint32_t) { drawCircle(x, y, r, c); }
  void fillSmoothCircle(int32_t x, int32_t y, int32_t r, uint32_t c, uint32_t = 0) { fillCircle(x, y, r, c); }
  uint16_t color16to8(uint16_t c) { return c; }
  uint16_t color565(uint8_t r, uint8_t g, uint8_t b) { return Adafruit_GFX::color565(r, g, b); }
 private:
  uint8_t datum = TL_DATUM;
};
