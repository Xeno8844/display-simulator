// Display-Simulator: Laufzeit (Windows-Host)
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#undef min
#undef max
#undef PI
#include "Arduino.h"
#include "SPI.h"
#include "Wire.h"
#include <stdarg.h>
#include <string>
#include <deque>

SPIClass SPI;
TwoWire Wire;
HardwareSerial Serial, Serial1, Serial2;
EspClass ESP;
void EspClass::restart() { fflush(stdout); exit(0); }

static LARGE_INTEGER g_freq, g_t0;
static bool g_delayed = false;
static uint8_t g_mode[64];
static int g_val[64];
static int g_apin[64];
static unsigned long g_pulse[64];   // Ultraschall: Echo-Dauer in Mikrosekunden
static float g_temp[64], g_hum[64];   // DHT
static float g_bme[3] = { NAN, NAN, NAN };   // BME280: Grad, Prozent, hPa
static int g_card = 0;                        // RFID: Karte, die gerade an den Leser gehalten wird
static std::deque<char> g_serial_in;
static std::string g_stdin_buf;

static void sim_stdout_check() { if (ferror(stdout)) exit(0); }

void sim_cmd_begin(const char *name) { fputc('~', stdout); fputs(name, stdout); }
void sim_cmd_int(long v) { fprintf(stdout, ",%ld", v); }
void sim_cmd_str(const char *s) {
  fputc(',', stdout);
  for (const unsigned char *p = (const unsigned char *)s; *p; p++) {
    if (*p < 33 || *p == '%' || *p == ',' || *p > 126) fprintf(stdout, "%%%02X", *p);
    else fputc(*p, stdout);
  }
}
void sim_cmd_end() { fputc('\n', stdout); sim_stdout_check(); }
int sim_env_w() { const char *e = getenv("SIM_W"); return e && atoi(e) > 0 ? atoi(e) : 240; }
int sim_env_h() { const char *e = getenv("SIM_H"); return e && atoi(e) > 0 ? atoi(e) : 320; }

static void handle_input_line(const std::string &l) {
  // p,<pin>,<wert>  |  a,<pin>,<wert>  |  s,<url-codierter text>  |  u,<pin>,<mikrosekunden>  |  h,<pin>,<temp*10>,<feuchte*10>
  if (l.size() < 2) return;
  if (l[0] == 'p' || l[0] == 'a') {
    int pin = 0, v = 0;
    if (sscanf(l.c_str() + 2, "%d,%d", &pin, &v) == 2 && pin >= 0 && pin < 64) { if (l[0] == 'p') g_val[pin] = v; else g_apin[pin] = v; }
  } else if (l[0] == 'u') {
    int pin = 0, us = 0;
    if (sscanf(l.c_str() + 2, "%d,%d", &pin, &us) == 2 && pin >= 0 && pin < 64) g_pulse[pin] = us;
  } else if (l[0] == 'h') {
    int pin = 0, t = 0, h = 0;
    if (sscanf(l.c_str() + 2, "%d,%d,%d", &pin, &t, &h) == 3 && pin >= 0 && pin < 64) { g_temp[pin] = t / 10.0f; g_hum[pin] = h / 10.0f; }
  } else if (l[0] == 'e') {
    int t = 0, h = 0, p = 0;
    if (sscanf(l.c_str() + 2, "%d,%d,%d", &t, &h, &p) == 3) { g_bme[0] = t / 10.0f; g_bme[1] = h / 10.0f; g_bme[2] = p / 10.0f; }
  } else if (l[0] == 'r') {
    g_card = atoi(l.c_str() + 2);
  } else if (l[0] == 's') {
    for (size_t i = 2; i < l.size(); i++) {
      if (l[i] == '%' && i + 2 < l.size() + 0 && isxdigit((unsigned char)l[i + 1]) && isxdigit((unsigned char)l[i + 2])) {
        g_serial_in.push_back((char)strtol(l.substr(i + 1, 2).c_str(), nullptr, 16)); i += 2;
      } else g_serial_in.push_back(l[i]);
    }
  }
}
static void sim_poll() {
  HANDLE h = GetStdHandle(STD_INPUT_HANDLE);
  if (h == INVALID_HANDLE_VALUE || h == NULL) return;
  DWORD avail = 0;
  if (!PeekNamedPipe(h, NULL, 0, NULL, &avail, NULL)) exit(0);  // App wurde beendet
  while (avail > 0) {
    char buf[512]; DWORD n = 0;
    if (!ReadFile(h, buf, avail > sizeof buf ? sizeof buf : avail, &n, NULL) || n == 0) break;
    avail -= n;
    for (DWORD i = 0; i < n; i++) {
      if (buf[i] == '\n') { handle_input_line(g_stdin_buf); g_stdin_buf.clear(); }
      else if (buf[i] != '\r') g_stdin_buf += buf[i];
    }
  }
}
void sim_begin() {
  QueryPerformanceFrequency(&g_freq); QueryPerformanceCounter(&g_t0);
  setvbuf(stdout, NULL, _IOFBF, 1 << 16);
  for (int i = 0; i < 64; i++) { g_val[i] = 0; g_apin[i] = 0; g_mode[i] = INPUT; g_pulse[i] = 0; g_temp[i] = g_hum[i] = NAN; }
  srand((unsigned)GetTickCount());
}
void sim_tick() {
  fflush(stdout); sim_stdout_check(); sim_poll();
  if (!g_delayed) Sleep(1);
  g_delayed = false;
}

unsigned long millis() { LARGE_INTEGER n; QueryPerformanceCounter(&n); return (unsigned long)((n.QuadPart - g_t0.QuadPart) * 1000 / g_freq.QuadPart); }
unsigned long micros() { LARGE_INTEGER n; QueryPerformanceCounter(&n); return (unsigned long)((n.QuadPart - g_t0.QuadPart) * 1000000 / g_freq.QuadPart); }
void delay(unsigned long ms) {
  fflush(stdout); sim_stdout_check(); g_delayed = true;
  unsigned long end = millis() + ms;
  do { sim_poll(); unsigned long left = end - millis(); if ((long)left <= 0) break; Sleep(left > 10 ? 10 : left); } while ((long)(end - millis()) > 0);
}
void delayMicroseconds(unsigned int us) { if (us >= 1000) delay(us / 1000); }
void yield() { sim_poll(); }

void pinMode(uint8_t pin, uint8_t mode) {
  if (pin >= 64) return;
  g_mode[pin] = mode;
  if (mode == INPUT_PULLUP) g_val[pin] = 1;
  sim_cmd("pin", pin, mode, g_val[pin]);
}
void digitalWrite(uint8_t pin, uint8_t v) { if (pin >= 64) return; if (g_val[pin] != v || true) { g_val[pin] = v; sim_cmd("pin", pin, g_mode[pin], v); } }
int digitalRead(uint8_t pin) { return pin < 64 ? g_val[pin] : 0; }
int analogRead(uint8_t pin) { return pin < 64 ? g_apin[pin] : 0; }
void analogWrite(uint8_t pin, int v) { if (pin < 64) { g_val[pin] = v; sim_cmd("pin", pin, 4, v); } }
void analogReadResolution(int) {}
void analogWriteResolution(int) {}
void attachInterrupt(uint8_t, void (*)(void), int) {}
void detachInterrupt(uint8_t) {}
long random(long max) { return max <= 0 ? 0 : (long)(((unsigned long)rand() * 32768UL + rand()) % max); }
long random(long min, long max) { return min >= max ? min : min + random(max - min); }
void randomSeed(unsigned long seed) { srand((unsigned)seed); }
void tone(uint8_t pin, unsigned int freq, unsigned long duration) { sim_cmd("tone", pin, freq, duration); }
void noTone(uint8_t pin) { sim_cmd("tone", pin, 0, 0); }
double ledcWriteTone(uint8_t pin, double freq) { sim_cmd("tone", pin, freq, 0); return freq; }
bool ledcAttach(uint8_t, uint32_t, uint8_t) { return true; }
float sim_bme(int which) { sim_poll(); return g_bme[which]; }
int sim_rfid_take() { sim_poll(); int c = g_card; g_card = 0; return c; }
unsigned long pulseIn(uint8_t pin, uint8_t, unsigned long timeout) {
  sim_poll();
  return pin < 64 && g_pulse[pin] <= timeout ? g_pulse[pin] : 0;
}
float sim_dht(uint8_t pin, bool humidity) { sim_poll(); return pin < 64 ? (humidity ? g_hum[pin] : g_temp[pin]) : NAN; }
void shiftOut(uint8_t, uint8_t, uint8_t, uint8_t) {}
void ledcSetup(uint8_t, double, uint8_t) {}
void ledcAttachPin(uint8_t, uint8_t) {}
void ledcWrite(uint8_t ch, uint32_t v) { sim_cmd("pin", 100 + ch, 4, v); }

// ---------- Print / Serial ----------
size_t Print::print(const String &s) { return write(s.c_str()); }
size_t Print::print(long v, int base) { return write(String(v, (unsigned char)base).c_str()); }
size_t Print::print(unsigned long v, int base) { return write(String(v, (unsigned char)base).c_str()); }
size_t Print::print(double v, int digits) { return write(String(v, (unsigned char)digits).c_str()); }
size_t Print::printf(const char *fmt, ...) {
  char buf[512]; va_list ap; va_start(ap, fmt); int n = vsnprintf(buf, sizeof buf, fmt, ap); va_end(ap);
  if (n < 0) return 0; return write((const uint8_t *)buf, (size_t)(n < (int)sizeof buf ? n : sizeof buf - 1));
}
size_t HardwareSerial::write(uint8_t c) { return write(&c, 1); }
size_t HardwareSerial::write(const uint8_t *b, size_t n) {
  if (this != &Serial) return n;
  sim_cmd_begin("S");
  fputc(',', stdout);
  for (size_t i = 0; i < n; i++) {
    unsigned char c = b[i];
    if (c < 33 || c == '%' || c == ',' || c > 126) fprintf(stdout, "%%%02X", c); else fputc(c, stdout);
  }
  sim_cmd_end();
  return n;
}
int HardwareSerial::available() { sim_poll(); return (int)g_serial_in.size(); }
int HardwareSerial::read() { sim_poll(); if (g_serial_in.empty()) return -1; unsigned char c = g_serial_in.front(); g_serial_in.pop_front(); return c; }
int HardwareSerial::peek() { sim_poll(); return g_serial_in.empty() ? -1 : (unsigned char)g_serial_in.front(); }
String HardwareSerial::readString() { String s; int c; while ((c = read()) >= 0) s += (char)c; return s; }
String HardwareSerial::readStringUntil(char t) { String s; int c; while ((c = read()) >= 0 && c != t) s += (char)c; return s; }
long HardwareSerial::parseInt() { String s = readString(); return s.toInt(); }
float HardwareSerial::parseFloat() { String s = readString(); return s.toFloat(); }
size_t HardwareSerial::readBytes(char *buf, size_t n) { size_t k = 0; int c; while (k < n && (c = read()) >= 0) buf[k++] = (char)c; return k; }
