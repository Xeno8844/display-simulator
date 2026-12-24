#pragma once
#include "Arduino.h"
#define SPI_MODE0 0
#define SPI_MODE1 1
#define SPI_MODE2 2
#define SPI_MODE3 3
#define VSPI 3
#define HSPI 2
struct SPISettings { SPISettings(uint32_t = 1000000, uint8_t = MSBFIRST, uint8_t = SPI_MODE0) {} };
class SPIClass {
 public:
  SPIClass(uint8_t = 3) {}
  void begin(int8_t = -1, int8_t = -1, int8_t = -1, int8_t = -1) {}
  void end() {}
  void beginTransaction(SPISettings) {}
  void endTransaction() {}
  uint8_t transfer(uint8_t d) { return d; }
  void transfer(void *, size_t) {}
  uint16_t transfer16(uint16_t d) { return d; }
  void setFrequency(uint32_t) {}
  void setDataMode(uint8_t) {}
  void setBitOrder(uint8_t) {}
};
extern SPIClass SPI;
