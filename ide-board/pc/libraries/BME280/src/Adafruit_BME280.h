// BME280 im Display Simulator: die Werte kommen vom Sensor im Steckbrett.
#pragma once
#include <Arduino.h>
#include <Wire.h>

#define BME280_ADDRESS 0x77
#define BME280_ADDRESS_ALTERNATE 0x76

class Adafruit_BME280 {
 public:
  enum sensor_sampling { SAMPLING_NONE, SAMPLING_X1, SAMPLING_X2, SAMPLING_X4, SAMPLING_X8, SAMPLING_X16 };
  enum sensor_mode { MODE_SLEEP = 0, MODE_FORCED = 1, MODE_NORMAL = 3 };
  enum sensor_filter { FILTER_OFF, FILTER_X2, FILTER_X4, FILTER_X8, FILTER_X16 };
  enum standby_duration { STANDBY_MS_0_5, STANDBY_MS_62_5, STANDBY_MS_125, STANDBY_MS_250, STANDBY_MS_500, STANDBY_MS_1000, STANDBY_MS_10, STANDBY_MS_20 };
  bool begin(uint8_t = BME280_ADDRESS, TwoWire * = &Wire) {   // die App schickt die Werte kurz nach dem Start
    for (int i = 0; i < 40 && isnan(sim_bme(0)); i++) delay(50);
    return !isnan(sim_bme(0));
  }
  template <class... A> void setSampling(A...) {}
  bool takeForcedMeasurement() { return true; }
  float readTemperature() { return sim_bme(0); }
  float readHumidity() { return sim_bme(1); }
  float readPressure() { return sim_bme(2) * 100.0f; }   // wie das Original in Pascal
  float readAltitude(float seaLevel) { return 44330.0f * (1.0f - powf(sim_bme(2) / seaLevel, 0.1903f)); }
  float seaLevelForAltitude(float altitude, float atmospheric) { return atmospheric / powf(1.0f - altitude / 44330.0f, 5.255f); }
};
