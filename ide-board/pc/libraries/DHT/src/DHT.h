// DHT11 / DHT22 im Display Simulator: gleiche Aufrufe wie die Adafruit-Bibliothek,
// die Werte kommen vom Sensor im Steckbrett. Ohne Sensor am Pin: NAN (wie in echt).
#pragma once
#include <Arduino.h>

#define DHT11 11
#define DHT12 12
#define DHT21 21
#define DHT22 22
#define AM2301 21

class DHT {
 public:
  DHT(uint8_t pin, uint8_t type, uint8_t count = 6) : _pin(pin), _type(type) { (void)count; }
  void begin(uint8_t pullTime = 55) { (void)pullTime; }
  float readTemperature(bool fahrenheit = false, bool force = false) {
    (void)force;
    float t = step(sim_dht(_pin, false));
    return fahrenheit ? convertCtoF(t) : t;
  }
  float readHumidity(bool force = false) { (void)force; return step(sim_dht(_pin, true)); }
  bool read(bool force = false) { (void)force; return !isnan(sim_dht(_pin, false)); }
  float convertCtoF(float c) { return c * 1.8f + 32; }
  float convertFtoC(float f) { return (f - 32) * 0.55555f; }
  float computeHeatIndex(bool fahrenheit = true) { return computeHeatIndex(readTemperature(fahrenheit), readHumidity(), fahrenheit); }
  float computeHeatIndex(float t, float h, bool fahrenheit = true) {   // Formel des US-Wetterdienstes (Rothfusz)
    if (!fahrenheit) t = convertCtoF(t);
    float hi = 0.5f * (t + 61 + (t - 68) * 1.2f + h * 0.094f);
    if (hi > 79)
      hi = -42.379f + 2.04901523f * t + 10.14333127f * h - 0.22475541f * t * h - 0.00683783f * t * t
           - 0.05481717f * h * h + 0.00122874f * t * t * h + 0.00085282f * t * h * h - 0.00000199f * t * t * h * h;
    return fahrenheit ? hi : convertFtoC(hi);
  }

 private:
  float step(float v) { return _type == DHT11 ? roundf(v) : v; }   // DHT11 kennt nur ganze Zahlen
  uint8_t _pin, _type;
};
