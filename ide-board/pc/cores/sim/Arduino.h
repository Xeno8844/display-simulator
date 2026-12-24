// Display-Simulator: Arduino-Kern fuer den PC (Host-Build)
#pragma once
#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <cmath>
#include <ctype.h>
#include <string>

#define SIM_BUILD 1
#define ARDUINO 10819
#define ARDUINO_ARCH_SIM 1
#define PROGMEM
#define PROGMEM_STORE
#define PSTR(s) (s)
#define F(s) (s)
#define PGM_P const char *
#define pgm_read_byte(a)  (*(const uint8_t *)(a))
#define pgm_read_word(a)  (*(const uint16_t *)(a))
#define pgm_read_dword(a) (*(const uint32_t *)(a))
#define pgm_read_float(a) (*(const float *)(a))
#define pgm_read_ptr(a)   (*(void *const *)(a))
#define pgm_read_byte_near pgm_read_byte
#define strcpy_P strcpy
#define strlen_P strlen
#define memcpy_P memcpy
#define snprintf_P snprintf
#define sprintf_P sprintf

#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define INPUT_PULLDOWN 3
#define LSBFIRST 0
#define MSBFIRST 1
#define CHANGE 1
#define FALLING 2
#define RISING 3
#define DEC 10
#define HEX 16
#define OCT 8
#define BIN 2
#define LED_BUILTIN 2
#define A0 36
#define A1 37
#define A2 38
#define A3 39
#define A4 32
#define A5 33
#define PI 3.1415926535897932384626433832795
#define HALF_PI 1.5707963267948966192313216916398
#define TWO_PI 6.283185307179586476925286766559
#define DEG_TO_RAD 0.017453292519943295769236907684886
#define RAD_TO_DEG 57.295779513082320876798154814105
#define EULER 2.718281828459045235360287471352
#define bitRead(v, b) (((v) >> (b)) & 0x01)
#define bitSet(v, b) ((v) |= (1UL << (b)))
#define bitClear(v, b) ((v) &= ~(1UL << (b)))
#define bitWrite(v, b, x) ((x) ? bitSet(v, b) : bitClear(v, b))
#define bit(b) (1UL << (b))
#define lowByte(w) ((uint8_t)((w) & 0xff))
#define highByte(w) ((uint8_t)((w) >> 8))
#define sq(x) ((x) * (x))
#define radians(d) ((d) * DEG_TO_RAD)
#define degrees(r) ((r) * RAD_TO_DEG)
#define constrain(x, a, b) ((x) < (a) ? (a) : ((x) > (b) ? (b) : (x)))
#define clockCyclesPerMicrosecond() 240L
#define interrupts()
#define noInterrupts()
#define digitalPinToInterrupt(p) (p)
#define IRAM_ATTR
#define ICACHE_RAM_ATTR

typedef uint8_t byte;
typedef bool boolean;
typedef unsigned int word;
typedef const char __FlashStringHelper;

template <class A, class B> inline auto min(A a, B b) -> decltype(a < b ? a : b) { return a < b ? a : b; }
template <class A, class B> inline auto max(A a, B b) -> decltype(a < b ? b : a) { return a < b ? b : a; }
using std::abs;
inline long map(long x, long in_min, long in_max, long out_min, long out_max) {
  if (in_max == in_min) return out_min;
  return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}

// ---------- Simulator-Laufzeit ----------
void sim_cmd_begin(const char *name);
void sim_cmd_int(long v);
void sim_cmd_str(const char *s);
void sim_cmd_end();
template <class... A> inline void sim_cmd(const char *n, A... a) {
  sim_cmd_begin(n);
  (sim_cmd_int((long)a), ...);
  sim_cmd_end();
}
int sim_env_w();
int sim_env_h();

// ---------- Zeit / Pins ----------
unsigned long millis();
unsigned long micros();
void delay(unsigned long ms);
void delayMicroseconds(unsigned int us);
void yield();
void pinMode(uint8_t pin, uint8_t mode);
void digitalWrite(uint8_t pin, uint8_t val);
int digitalRead(uint8_t pin);
int analogRead(uint8_t pin);
void analogWrite(uint8_t pin, int val);
void analogReadResolution(int bits);
void analogWriteResolution(int bits);
void attachInterrupt(uint8_t, void (*)(void), int);
void detachInterrupt(uint8_t);
long random(long max);
long random(long min, long max);
void randomSeed(unsigned long seed);
void tone(uint8_t pin, unsigned int freq, unsigned long duration = 0);
void noTone(uint8_t pin);
unsigned long pulseIn(uint8_t, uint8_t, unsigned long = 1000000UL);
float sim_dht(uint8_t pin, bool humidity);   // Wert des DHT-Sensors aus dem Steckbrett, sonst NAN
double ledcWriteTone(uint8_t pin, double freq);
bool ledcAttach(uint8_t pin, uint32_t freq, uint8_t resolution);
float sim_bme(int which);   // 0 Grad, 1 Prozent, 2 hPa vom BME280 im Steckbrett, sonst NAN
int sim_rfid_take();        // Nummer der angehaltenen Karte, 0 = keine
void shiftOut(uint8_t, uint8_t, uint8_t, uint8_t);
void ledcSetup(uint8_t, double, uint8_t);
void ledcAttachPin(uint8_t, uint8_t);
void ledcWrite(uint8_t, uint32_t);
void setup();
void loop();

#include "WString.h"
#include "Print.h"
#include "HardwareSerial.h"
#include "esp_stub.h"
