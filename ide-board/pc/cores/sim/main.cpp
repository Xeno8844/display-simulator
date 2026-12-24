#include "Arduino.h"
void sim_begin();
void sim_tick();
int main() {
  sim_begin();
  setup();
  for (;;) { loop(); sim_tick(); }
  return 0;
}
