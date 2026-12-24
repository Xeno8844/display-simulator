// HTTP im Display Simulator: es geht keine Anfrage raus, GET/POST melden einen Fehler.
#pragma once
#include "WiFi.h"
#define HTTP_CODE_OK 200

class HTTPClient {
 public:
  template <class... A> bool begin(A...) { return true; }
  template <class... A> void addHeader(A...) {}
  void setTimeout(int) {}
  int GET() { return -1; }
  template <class... A> int POST(A...) { return -1; }
  String getString() { return String(""); }
  String errorToString(int) { return String("im Simulator gibt es kein Internet"); }
  void end() {}
};
