#pragma once
#include <string>
#include <stdlib.h>
#include <stdio.h>
#include <ctype.h>
class String {
  std::string s;
 public:
  String() {}
  String(const char *c) : s(c ? c : "") {}
  String(const String &o) = default;
  String(char c) : s(1, c) {}
  String(unsigned char v, unsigned char base = 10) { *this = String((unsigned long)v, base); }
  String(int v, unsigned char base = 10) { *this = String((long)v, base); }
  String(unsigned int v, unsigned char base = 10) { *this = String((unsigned long)v, base); }
  String(long v, unsigned char base = 10) {
    if (base == 10) s = std::to_string(v);
    else { bool neg = v < 0; String t((unsigned long)(neg ? -v : v), base); s = (neg ? "-" : "") + t.s; }
  }
  String(unsigned long v, unsigned char base = 10) {
    if (v == 0) { s = "0"; return; }
    while (v) { int d = v % base; s.insert(s.begin(), d < 10 ? '0' + d : 'A' + d - 10); v /= base; }
  }
  String(long long v, unsigned char base = 10) { *this = String((long)v, base); }
  String(unsigned long long v, unsigned char base = 10) { *this = String((unsigned long)v, base); }
  String(double v, unsigned char dec = 2) { char b[64]; snprintf(b, sizeof b, "%.*f", dec, v); s = b; }
  String(float v, unsigned char dec = 2) : String((double)v, dec) {}
  unsigned int length() const { return (unsigned int)s.size(); }
  const char *c_str() const { return s.c_str(); }
  bool isEmpty() const { return s.empty(); }
  char charAt(unsigned int i) const { return i < s.size() ? s[i] : 0; }
  char operator[](unsigned int i) const { return charAt(i); }
  char &operator[](unsigned int i) { return s[i]; }
  void setCharAt(unsigned int i, char c) { if (i < s.size()) s[i] = c; }
  String substring(unsigned int from) const { return from >= s.size() ? String() : String(s.substr(from).c_str()); }
  String substring(unsigned int from, unsigned int to) const {
    if (from > to) { unsigned t = from; from = to; to = t; }
    if (from >= s.size()) return String();
    return String(s.substr(from, to - from).c_str());
  }
  int indexOf(char c, unsigned int from = 0) const { size_t p = s.find(c, from); return p == std::string::npos ? -1 : (int)p; }
  int indexOf(const String &t, unsigned int from = 0) const { size_t p = s.find(t.s, from); return p == std::string::npos ? -1 : (int)p; }
  int lastIndexOf(char c) const { size_t p = s.rfind(c); return p == std::string::npos ? -1 : (int)p; }
  int lastIndexOf(const String &t) const { size_t p = s.rfind(t.s); return p == std::string::npos ? -1 : (int)p; }
  bool startsWith(const String &t) const { return s.compare(0, t.s.size(), t.s) == 0; }
  bool endsWith(const String &t) const { return s.size() >= t.s.size() && s.compare(s.size() - t.s.size(), t.s.size(), t.s) == 0; }
  bool equals(const String &t) const { return s == t.s; }
  bool equalsIgnoreCase(const String &t) const {
    if (s.size() != t.s.size()) return false;
    for (size_t i = 0; i < s.size(); i++) if (tolower(s[i]) != tolower(t.s[i])) return false;
    return true;
  }
  long toInt() const { return atol(s.c_str()); }
  float toFloat() const { return (float)atof(s.c_str()); }
  double toDouble() const { return atof(s.c_str()); }
  void toUpperCase() { for (auto &c : s) c = toupper(c); }
  void toLowerCase() { for (auto &c : s) c = tolower(c); }
  void trim() {
    size_t a = s.find_first_not_of(" \t\r\n"); if (a == std::string::npos) { s.clear(); return; }
    size_t b = s.find_last_not_of(" \t\r\n"); s = s.substr(a, b - a + 1);
  }
  void replace(const String &a, const String &b) {
    if (a.s.empty()) return; size_t p = 0;
    while ((p = s.find(a.s, p)) != std::string::npos) { s.replace(p, a.s.size(), b.s); p += b.s.size(); }
  }
  void remove(unsigned int idx, unsigned int count = 0xFFFFFFFF) { if (idx < s.size()) s.erase(idx, count); }
  void reserve(unsigned int n) { s.reserve(n); }
  bool concat(const String &t) { s += t.s; return true; }
  String &operator+=(const String &t) { s += t.s; return *this; }
  String &operator+=(char c) { s += c; return *this; }
  String &operator=(const String &) = default;
  String &operator=(const char *c) { s = c ? c : ""; return *this; }
  explicit operator bool() const { return !s.empty(); }
  friend String operator+(const String &a, const String &b) { String r(a); r.s += b.s; return r; }
  bool operator==(const String &t) const { return s == t.s; }
  bool operator!=(const String &t) const { return s != t.s; }
  bool operator<(const String &t) const { return s < t.s; }
  bool operator>(const String &t) const { return s > t.s; }
  bool operator<=(const String &t) const { return s <= t.s; }
  bool operator>=(const String &t) const { return s >= t.s; }
  bool operator==(const char *c) const { return s == (c ? c : ""); }
  bool operator!=(const char *c) const { return s != (c ? c : ""); }
};
