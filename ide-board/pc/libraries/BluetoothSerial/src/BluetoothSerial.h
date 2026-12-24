// Bluetooth im Display Simulator: was gesendet wird, erscheint in der Konsole; die Eingabe dort kommt hier an.
#pragma once
#include <Arduino.h>

class BluetoothSerial : public Print {
 public:
  template <class... A> bool begin(A...) { return true; }
  void end() {}
  bool hasClient() { return true; }
  size_t write(uint8_t c) override { return Serial.write(c); }
  size_t write(const uint8_t *b, size_t n) override { return Serial.write(b, n); }
  int available() { return Serial.available(); }
  int read() { return Serial.read(); }
  int peek() { return Serial.peek(); }
  String readString() { return Serial.readString(); }
  String readStringUntil(char t) { return Serial.readStringUntil(t); }
  void flush() {}
};
