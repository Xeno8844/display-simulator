#pragma once
#include <stdint.h>
struct EspClass {
  uint32_t getFreeHeap() { return 200000; }
  uint32_t getHeapSize() { return 320000; }
  const char *getChipModel() { return "SIM"; }
  uint32_t getCpuFreqMHz() { return 240; }
  uint32_t getFlashChipSize() { return 4194304; }
  void restart();
};
extern EspClass ESP;
inline uint32_t esp_random() { return (uint32_t)rand() * 2654435761u; }
inline uint32_t getCpuFrequencyMhz() { return 240; }
