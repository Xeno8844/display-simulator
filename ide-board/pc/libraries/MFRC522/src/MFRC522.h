// RFID-Leser RC522 im Display Simulator: die Karte haelt man im Steckbrett per Klick an den Leser.
#pragma once
#include <Arduino.h>
#include <SPI.h>

class MFRC522 {
 public:
  struct Uid { byte size; byte uidByte[10]; byte sak; };
  enum PICC_Type { PICC_TYPE_UNKNOWN, PICC_TYPE_MIFARE_MINI, PICC_TYPE_MIFARE_1K, PICC_TYPE_MIFARE_4K, PICC_TYPE_MIFARE_UL };
  enum PCD_RxGain { RxGain_min = 0x00, RxGain_avg = 0x40, RxGain_max = 0x70 };
  Uid uid = {};
  MFRC522(byte = 0, byte = 0) {}
  template <class... A> void PCD_Init(A...) {}
  void PCD_DumpVersionToSerial() { Serial.println("Firmware Version: 0x92 = v2.0"); }
  void PCD_SetAntennaGain(byte) {}
  bool PICC_IsNewCardPresent() { if (!_card) _card = sim_rfid_take(); return _card != 0; }
  bool PICC_ReadCardSerial() {
    if (!_card) return false;
    static const byte ids[2][4] = { { 0xDE, 0xAD, 0xBE, 0xEF }, { 0x12, 0x34, 0x56, 0x78 } };   // blaue, weisse Karte
    uid.size = 4; uid.sak = 0x08; memcpy(uid.uidByte, ids[_card == 2 ? 1 : 0], 4); _card = 0;
    return true;
  }
  void PICC_HaltA() {}
  void PCD_StopCrypto1() {}
  static PICC_Type PICC_GetType(byte sak) { return sak == 0x08 ? PICC_TYPE_MIFARE_1K : PICC_TYPE_UNKNOWN; }
  static const char *PICC_GetTypeName(PICC_Type t) { return t == PICC_TYPE_MIFARE_1K ? "MIFARE 1KB" : "Unknown type"; }

 private:
  int _card = 0;
};
