// WLAN im Display Simulator: nur vorgetaeuscht. Verbinden klappt immer, ins Netz geht nichts.
// Die Uhrzeit (configTime / getLocalTime) kommt von der Uhr des PCs.
#pragma once
#include <Arduino.h>
#include <time.h>

#define WL_IDLE_STATUS 0
#define WL_CONNECTED 3
#define WL_CONNECT_FAILED 4
#define WL_DISCONNECTED 6
#define WIFI_OFF 0
#define WIFI_STA 1
#define WIFI_AP 2
#define WIFI_AP_STA 3

class IPAddress {
 public:
  IPAddress(uint8_t a = 0, uint8_t b = 0, uint8_t c = 0, uint8_t d = 0) : _b{ a, b, c, d } {}
  uint8_t operator[](int i) const { return _b[i]; }
  String toString() const { char s[16]; snprintf(s, sizeof s, "%d.%d.%d.%d", _b[0], _b[1], _b[2], _b[3]); return String(s); }
  operator String() const { return toString(); }
 private:
  uint8_t _b[4];
};

class WiFiClass {
 public:
  template <class... A> int begin(A...) { _on = true; return status(); }
  int status() { return _on ? WL_CONNECTED : WL_DISCONNECTED; }
  bool isConnected() { return _on; }
  bool mode(int) { return true; }
  bool disconnect(bool = false) { _on = false; return true; }
  bool reconnect() { _on = true; return true; }
  bool setHostname(const char *) { return true; }
  bool setSleep(bool) { return true; }
  IPAddress localIP() { return IPAddress(192, 168, 0, 50); }
  IPAddress gatewayIP() { return IPAddress(192, 168, 0, 1); }
  String SSID() { return String("Simulator"); }
  String macAddress() { return String("02:00:00:00:00:01"); }
  int RSSI() { return -55; }
  template <class... A> bool softAP(A...) { return true; }
  IPAddress softAPIP() { return IPAddress(192, 168, 4, 1); }
 private:
  bool _on = false;
};
inline WiFiClass WiFi;

template <class... A> inline void configTime(long, int, A...) {}
template <class... A> inline void configTzTime(const char *, A...) {}
inline bool getLocalTime(struct tm *info, uint32_t = 5000) { time_t now = time(nullptr); *info = *localtime(&now); return true; }
