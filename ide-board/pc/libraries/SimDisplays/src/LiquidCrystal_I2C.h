#pragma once
#include "LiquidCrystalSim.h"
#include <Wire.h>
class LiquidCrystal_I2C : public LiquidCrystalSim {
 public:
  LiquidCrystal_I2C(uint8_t, uint8_t c, uint8_t r) { cols = c; rows = r; }
  void init() { announce(); }
  void begin(uint8_t = 0, uint8_t = 0) { announce(); }
};
