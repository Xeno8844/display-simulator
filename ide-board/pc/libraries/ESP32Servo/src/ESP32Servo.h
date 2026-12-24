// Servo im Display Simulator: der Winkel geht als PWM-Wert an den Servo im Steckbrett.
#pragma once
#include <Arduino.h>

class Servo {
 public:
  int attach(int pin) { _pin = pin; return 1; }
  int attach(int pin, int minUs, int maxUs) { _min = minUs; _max = maxUs; return attach(pin); }
  void detach() { _pin = -1; }
  bool attached() { return _pin >= 0; }
  void setPeriodHertz(int) {}
  void write(int v) {                                    // bis 200: Grad, darueber Mikrosekunden
    if (v > 200) { writeMicroseconds(v); return; }
    _angle = v < 0 ? 0 : v > 180 ? 180 : v;
    if (_pin >= 0) analogWrite(_pin, (_angle * 255 + 90) / 180);
  }
  void writeMicroseconds(int us) { write((int)constrain(map(us, _min, _max, 0, 180), 0, 180)); }
  int read() { return _angle; }
  int readMicroseconds() { return map(_angle, 0, 180, _min, _max); }

 private:
  int _pin = -1, _angle = 90, _min = 544, _max = 2400;
};

struct ESP32PWM { static void allocateTimer(int) {} };
