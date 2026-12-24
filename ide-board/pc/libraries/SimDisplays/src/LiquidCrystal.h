#pragma once
#include "LiquidCrystalSim.h"
class LiquidCrystal : public LiquidCrystalSim {
 public:
  template <class... A> LiquidCrystal(A...) {}
  void begin(uint8_t c, uint8_t r, uint8_t = 0) { cols = c; rows = r; announce(); }
};
