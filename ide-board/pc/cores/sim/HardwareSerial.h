#pragma once
#include "Print.h"
#include "WString.h"
class HardwareSerial : public Print {
 public:
  void begin(unsigned long baud = 115200, uint32_t cfg = 0, int8_t rx = -1, int8_t tx = -1) {}
  void end() {}
  size_t write(uint8_t c) override;
  size_t write(const uint8_t *b, size_t n) override;
  using Print::write;
  int available();
  int read();
  int peek();
  void flush() override {}
  explicit operator bool() const { return true; }
  void setTimeout(unsigned long) {}
  String readString();
  String readStringUntil(char term);
  long parseInt();
  float parseFloat();
  bool find(const char *) { return false; }
  size_t readBytes(char *buf, size_t n);
  void setRxBufferSize(size_t) {}
};
extern HardwareSerial Serial;
extern HardwareSerial Serial1;
extern HardwareSerial Serial2;
#define SERIAL_8N1 0
