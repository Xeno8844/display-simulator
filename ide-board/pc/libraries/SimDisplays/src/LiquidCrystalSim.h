#pragma once
#include <Arduino.h>
class LiquidCrystalSim : public Print {
 public:
  void announce() { sim_cmd("LCDI", cols, rows); }
  void clear() { sim_cmd("LCDC"); cx = cy = 0; }
  void home() { cx = cy = 0; }
  void setCursor(uint8_t c, uint8_t r) { cx = c; cy = r; }
  size_t write(uint8_t ch) override {
    if (ch == '\n') { cx = 0; cy++; return 1; }
    sim_cmd("LCDH", cx, cy, ch); cx++; return 1;
  }
  using Print::write;
  void display() {} void noDisplay() {} void cursor() {} void noCursor() {} void blink() {} void noBlink() {}
  void scrollDisplayLeft() {} void scrollDisplayRight() {} void autoscroll() {} void noAutoscroll() {}
  void leftToRight() {} void rightToLeft() {}
  void createChar(uint8_t, const uint8_t *) {}
  void backlight() { sim_cmd("LCDB", 1); }
  void noBacklight() { sim_cmd("LCDB", 0); }
  void setBacklight(uint8_t v) { sim_cmd("LCDB", v ? 1 : 0); }
 protected:
  uint8_t cols = 16, rows = 2, cx = 0, cy = 0;
};
