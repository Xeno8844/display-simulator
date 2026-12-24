// Adafruit_GFX-kompatible Basisklasse fuer den Display Simulator
#pragma once
#include <Arduino.h>
struct GFXfont { uint8_t *bitmap; void *glyph; uint16_t first, last; uint8_t yAdvance; };

class Adafruit_GFX : public Print {
 public:
  Adafruit_GFX(int16_t w, int16_t h) : WIDTH(w), HEIGHT(h), _width(w), _height(h) {}
  virtual ~Adafruit_GFX() {}
  using Print::write;
  virtual void drawPixel(int16_t x, int16_t y, uint16_t c) { sim_cmd("P", x, y, c); }
  virtual void startWrite() {}
  virtual void endWrite() {}
  virtual void writePixel(int16_t x, int16_t y, uint16_t c) { drawPixel(x, y, c); }
  virtual void fillRect(int16_t x, int16_t y, int16_t w, int16_t h, uint16_t c) { sim_cmd("R", x, y, w, h, c); }
  virtual void writeFillRect(int16_t x, int16_t y, int16_t w, int16_t h, uint16_t c) { fillRect(x, y, w, h, c); }
  virtual void fillScreen(uint16_t c) { fillRect(0, 0, _width, _height, c); }
  virtual void drawFastHLine(int16_t x, int16_t y, int16_t w, uint16_t c) { fillRect(x, y, w, 1, c); }
  virtual void drawFastVLine(int16_t x, int16_t y, int16_t h, uint16_t c) { fillRect(x, y, 1, h, c); }
  virtual void writeFastHLine(int16_t x, int16_t y, int16_t w, uint16_t c) { drawFastHLine(x, y, w, c); }
  virtual void writeFastVLine(int16_t x, int16_t y, int16_t h, uint16_t c) { drawFastVLine(x, y, h, c); }
  virtual void drawLine(int16_t x0, int16_t y0, int16_t x1, int16_t y1, uint16_t c) { sim_cmd("L", x0, y0, x1, y1, c); }
  virtual void writeLine(int16_t x0, int16_t y0, int16_t x1, int16_t y1, uint16_t c) { drawLine(x0, y0, x1, y1, c); }
  virtual void drawRect(int16_t x, int16_t y, int16_t w, int16_t h, uint16_t c) { sim_cmd("O", x, y, w, h, c); }
  void drawCircle(int16_t x, int16_t y, int16_t r, uint16_t c) { sim_cmd("dc", x, y, r, c); }
  void fillCircle(int16_t x, int16_t y, int16_t r, uint16_t c) { sim_cmd("fc", x, y, r, c); }
  void drawRoundRect(int16_t x, int16_t y, int16_t w, int16_t h, int16_t r, uint16_t c) { sim_cmd("drr", x, y, w, h, r, c); }
  void fillRoundRect(int16_t x, int16_t y, int16_t w, int16_t h, int16_t r, uint16_t c) { sim_cmd("frr", x, y, w, h, r, c); }
  void drawTriangle(int16_t x0, int16_t y0, int16_t x1, int16_t y1, int16_t x2, int16_t y2, uint16_t c) { sim_cmd("dt", x0, y0, x1, y1, x2, y2, c); }
  void fillTriangle(int16_t x0, int16_t y0, int16_t x1, int16_t y1, int16_t x2, int16_t y2, uint16_t c) { sim_cmd("ft", x0, y0, x1, y1, x2, y2, c); }
  void drawCircleHelper(int16_t, int16_t, int16_t, uint8_t, uint16_t) {}

  void drawBitmap(int16_t x, int16_t y, const uint8_t *bm, int16_t w, int16_t h, uint16_t color) {
    int16_t bw = (w + 7) / 8;
    for (int16_t j = 0; j < h; j++) {
      int16_t i = 0;
      while (i < w) {
        if (bm[j * bw + i / 8] & (128 >> (i & 7))) { int16_t s = i; while (i < w && (bm[j * bw + i / 8] & (128 >> (i & 7)))) i++; fillRect(x + s, y + j, i - s, 1, color); }
        else i++;
      }
    }
  }
  void drawBitmap(int16_t x, int16_t y, const uint8_t *bm, int16_t w, int16_t h, uint16_t color, uint16_t bg) {
    fillRect(x, y, w, h, bg); drawBitmap(x, y, bm, w, h, color);
  }
  void drawXBitmap(int16_t x, int16_t y, const uint8_t *bm, int16_t w, int16_t h, uint16_t color) {
    int16_t bw = (w + 7) / 8;
    for (int16_t j = 0; j < h; j++) for (int16_t i = 0; i < w; i++) if (bm[j * bw + i / 8] & (1 << (i & 7))) drawPixel(x + i, y + j, color);
  }
  void drawRGBBitmap(int16_t x, int16_t y, const uint16_t *bm, int16_t w, int16_t h) {
    for (int16_t j = 0; j < h; j++) {
      int16_t i = 0;
      while (i < w) { int16_t s = i; uint16_t c = bm[j * w + i]; while (i < w && bm[j * w + i] == c) i++; fillRect(x + s, y + j, i - s, 1, c); }
    }
  }

  void drawChar(int16_t x, int16_t y, unsigned char c, uint16_t color, uint16_t bg, uint8_t size) {
    sim_cmd("C", x, y, c, color, (bg == color) ? -1 : (long)bg, size);
  }
  void drawChar(int16_t x, int16_t y, unsigned char c, uint16_t color, uint16_t bg, uint8_t sx, uint8_t) { drawChar(x, y, c, color, bg, sx); }
  size_t write(uint8_t c) override {
    if (c == '\n') { cursor_x = 0; cursor_y += textsize_y * 8; }
    else if (c != '\r') {
      if (wrap && (cursor_x + textsize_x * 6 > _width)) { cursor_x = 0; cursor_y += textsize_y * 8; }
      drawChar(cursor_x, cursor_y, c, textcolor, textbgcolor, textsize_x);
      cursor_x += textsize_x * 6;
    }
    return 1;
  }
  void setTextSize(uint8_t s) { textsize_x = textsize_y = s ? s : 1; }
  void setTextSize(uint8_t sx, uint8_t sy) { textsize_x = sx ? sx : 1; textsize_y = sy ? sy : 1; }
  void setTextColor(uint16_t c) { textcolor = textbgcolor = c; }
  void setTextColor(uint16_t c, uint16_t bg) { textcolor = c; textbgcolor = bg; }
  void setTextWrap(bool w) { wrap = w; }
  void setCursor(int16_t x, int16_t y) { cursor_x = x; cursor_y = y; }
  void setFont(const GFXfont * = nullptr) {}
  int16_t getCursorX() const { return cursor_x; }
  int16_t getCursorY() const { return cursor_y; }
  uint8_t getTextSize() const { return textsize_x; }
  void getTextBounds(const char *s, int16_t x, int16_t y, int16_t *x1, int16_t *y1, uint16_t *w, uint16_t *h) {
    int len = 0, best = 0, lines = 1;
    for (const char *p = s; *p; p++) { if (*p == '\n') { lines++; if (len > best) best = len; len = 0; } else if (*p != '\r') len++; }
    if (len > best) best = len;
    *x1 = x; *y1 = y; *w = best * 6 * textsize_x; *h = lines * 8 * textsize_y;
  }
  void getTextBounds(const String &s, int16_t x, int16_t y, int16_t *x1, int16_t *y1, uint16_t *w, uint16_t *h) { getTextBounds(s.c_str(), x, y, x1, y1, w, h); }
  virtual void setRotation(uint8_t r) { rotation = r & 3; _width = (rotation & 1) ? HEIGHT : WIDTH; _height = (rotation & 1) ? WIDTH : HEIGHT; }
  uint8_t getRotation() const { return rotation; }
  virtual void invertDisplay(bool) {}
  int16_t width() const { return _width; }
  int16_t height() const { return _height; }
  static uint16_t color565(uint8_t r, uint8_t g, uint8_t b) { return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3); }

 protected:
  int16_t WIDTH, HEIGHT, _width, _height;
  int16_t cursor_x = 0, cursor_y = 0;
  uint16_t textcolor = 0xFFFF, textbgcolor = 0xFFFF;
  uint8_t textsize_x = 1, textsize_y = 1, rotation = 0;
  bool wrap = true;
};

// Gemeinsame Basis: meldet Aufloesung/Typ an die App
class SimPanel : public Adafruit_GFX {
 public:
  SimPanel(int16_t w, int16_t h, bool mono, bool hold, const char *label) : Adafruit_GFX(w, h), _mono(mono), _hold(hold), _label(label) {}
  void announce() { sim_cmd_begin("I"); sim_cmd_int(_width); sim_cmd_int(_height); sim_cmd_int(_mono); sim_cmd_int(_hold); sim_cmd_str(_label); sim_cmd_end(); }
  void setRotation(uint8_t r) override { Adafruit_GFX::setRotation(r); announce(); }
  void setSize(int16_t w, int16_t h) { WIDTH = w; HEIGHT = h; setRotation(rotation); }
  void display() { sim_cmd("F"); }
 protected:
  bool _mono, _hold; const char *_label;
};
