#pragma once
#include <stdint.h>
#include <stddef.h>
#include <string.h>
class String;
class Print {
 public:
  virtual ~Print() {}
  virtual size_t write(uint8_t c) = 0;
  virtual size_t write(const uint8_t *b, size_t n) { size_t k = 0; while (n--) k += write(*b++); return k; }
  size_t write(const char *s) { return s ? write((const uint8_t *)s, strlen(s)) : 0; }
  size_t write(const char *b, size_t n) { return write((const uint8_t *)b, n); }
  virtual void flush() {}
  size_t print(const char *s) { return write(s); }
  size_t print(char c) { return write((uint8_t)c); }
  size_t print(const String &s);
  size_t print(unsigned char v, int base = 10) { return print((unsigned long)v, base); }
  size_t print(int v, int base = 10) { return print((long)v, base); }
  size_t print(unsigned int v, int base = 10) { return print((unsigned long)v, base); }
  size_t print(long v, int base = 10);
  size_t print(unsigned long v, int base = 10);
  size_t print(long long v, int base = 10) { return print((long)v, base); }
  size_t print(unsigned long long v, int base = 10) { return print((unsigned long)v, base); }
  size_t print(double v, int digits = 2);
  size_t println() { return write("\r\n"); }
  size_t println(const char *s) { return print(s) + println(); }
  size_t println(char c) { return print(c) + println(); }
  size_t println(const String &s) { return print(s) + println(); }
  size_t println(unsigned char v, int base = 10) { return print(v, base) + println(); }
  size_t println(int v, int base = 10) { return print(v, base) + println(); }
  size_t println(unsigned int v, int base = 10) { return print(v, base) + println(); }
  size_t println(long v, int base = 10) { return print(v, base) + println(); }
  size_t println(unsigned long v, int base = 10) { return print(v, base) + println(); }
  size_t println(long long v, int base = 10) { return print(v, base) + println(); }
  size_t println(unsigned long long v, int base = 10) { return print(v, base) + println(); }
  size_t println(double v, int digits = 2) { return print(v, digits) + println(); }
  size_t printf(const char *fmt, ...) __attribute__((format(printf, 2, 3)));
};
