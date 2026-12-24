#pragma once
#include "Arduino.h"
#include <string.h>

// Simuliertes I2C. Zusaetzlich: eingebauter SSD1306-Decoder (Adresse 0x3C/0x3D),
// damit I2C-OLED-Bibliotheken wie U8g2 im Display Simulator ein Bild zeigen.
class TwoWire {
 public:
  bool begin(int sda = -1, int scl = -1, uint32_t = 100000) { return true; }
  void setClock(uint32_t) {}
  void beginTransmission(uint8_t a) { _addr = a; _n = 0; }
  uint8_t endTransmission(bool = true) {
    if ((_addr == 0x3C || _addr == 0x3D) && _n > 0) ssdPacket();
    return 0;
  }
  size_t write(uint8_t b) { if (_n < (int)sizeof(_buf)) _buf[_n++] = b; return 1; }
  size_t write(const uint8_t *p, size_t n) { for (size_t i = 0; i < n; i++) write(p[i]); return n; }
  uint8_t requestFrom(uint8_t, uint8_t, bool = true) { return 0; }
  int available() { return 0; }
  int read() { return -1; }

 private:
  uint8_t _addr = 0; uint8_t _buf[1100]; int _n = 0;

  // --- SSD1306-Zustand ---
  static const int FW = 128, FH = 64;
  uint8_t _fb[8][FW] = {};      // Bildspeicher (Seiten x Spalten)
  uint8_t _sent[8][FW] = {};    // zuletzt an den Simulator geschickt
  int _mux = 64, _page = 0, _col = 0, _colStart = 0, _colEnd = 127, _pageStart = 0, _pageEnd = 7;
  int _mode = 2, _need = 0, _argi = 0, _cmd = 0; uint8_t _args[8];
  bool _announced = false, _frameDone = false;

  void ssdPacket() {
    int i = 0;
    while (i < _n) {
      uint8_t ctrl = _buf[i++];
      if (ctrl & 0x40) { while (i < _n) ssdData(_buf[i++]); }          // Daten bis Paketende
      else if (ctrl == 0x80) { if (i < _n) ssdCmd(_buf[i++]); }          // einzelner Befehl
      else { while (i < _n) ssdCmd(_buf[i++]); }                         // Befehlsstrom
    }
    if (_frameDone) { _frameDone = false; ssdFlush(); }
  }
  void ssdCmd(uint8_t b) {
    if (_need > 0) {
      _args[_argi++] = b;
      if (--_need == 0) {
        switch (_cmd) {
          case 0x20: _mode = _args[0] & 3; break;
          case 0x21: _colStart = _args[0] & 127; _colEnd = _args[1] & 127; _col = _colStart; break;
          case 0x22: _pageStart = _args[0] & 7; _pageEnd = _args[1] & 7; _page = _pageStart; break;
          case 0xA8: _mux = _args[0] + 1; break;
        }
      }
      return;
    }
    if (b >= 0xB0 && b <= 0xB7) { _page = b & 7; return; }
    if (b <= 0x0F) { _col = (_col & 0xF0) | (b & 0x0F); return; }
    if (b >= 0x10 && b <= 0x1F) { _col = (_col & 0x0F) | ((b & 0x0F) << 4); return; }
    int args = 0;
    switch (b) {
      case 0x20: case 0xA8: case 0x81: case 0xD3: case 0xD5: case 0xD9: case 0xDA: case 0xDB: case 0x8D: args = 1; break;
      case 0x21: case 0x22: args = 2; break;
      case 0x26: case 0x27: args = 6; break;
      case 0x29: case 0x2A: args = 5; break;
      case 0xA3: args = 2; break;
    }
    if (args) { _cmd = b; _need = args; _argi = 0; }
  }
  void ssdData(uint8_t b) {
    if (_page < 8 && _col < FW) _fb[_page][_col] = b;
    _col++;
    int lastPage = (_mux / 8) - 1; if (lastPage < 0) lastPage = 0;
    if (_mode == 2) {                                   // Page-Modus
      if (_col >= FW) { _col = FW - 1; if (_page >= lastPage) _frameDone = true; }
    } else {                                            // horizontal/vertikal
      if (_col > _colEnd) {
        _col = _colStart; _page++;
        if (_page > _pageEnd) { _page = _pageStart; _frameDone = true; }
      }
    }
  }
  void ssdFlush() {
    int h = _mux > FH ? FH : _mux;
    if (!_announced) {
      sim_cmd_begin("I"); sim_cmd_int(FW); sim_cmd_int(h); sim_cmd_int(1); sim_cmd_int(1); sim_cmd_str("SSD1306"); sim_cmd_end();
      sim_cmd("R", 0, 0, FW, h, 0);
      memset(_sent, 0, sizeof(_sent));
      _announced = true;
    }
    for (int y = 0; y < h; y++) {
      int p = y >> 3, bit = y & 7, x = 0;
      while (x < FW) {
        int nw = (_fb[p][x] >> bit) & 1, ow = (_sent[p][x] >> bit) & 1;
        if (nw == ow) { x++; continue; }
        int x0 = x;
        while (x < FW && ((_fb[p][x] >> bit) & 1) == nw && ((_sent[p][x] >> bit) & 1) != nw) x++;
        sim_cmd("R", x0, y, x - x0, 1, nw);
      }
    }
    memcpy(_sent, _fb, sizeof(_sent));
    sim_cmd("F");
  }
};
extern TwoWire Wire;
