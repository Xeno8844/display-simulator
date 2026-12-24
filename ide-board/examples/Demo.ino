#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>

#define TFT_CS 5
#define TFT_DC 2
#define TFT_RST 4
Adafruit_ST7789 tft(TFT_CS, TFT_DC, TFT_RST);

float x = 30, y = 40, vx = 3, vy = 2;
int zaehler = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  tft.init(240, 240);
  tft.fillScreen(ST77XX_BLACK);
  tft.setTextColor(ST77XX_WHITE);
  tft.setTextSize(2);
  tft.setCursor(10, 10);
  tft.println("Hallo ESP!");
}

void loop() {
  tft.fillCircle((int)x, (int)y, 10, ST77XX_BLACK);
  x += vx; y += vy;
  if (x < 10 || x > 230) vx = -vx;
  if (y < 40 || y > 230) vy = -vy;
  tft.fillCircle((int)x, (int)y, 10, ST77XX_ORANGE);
  tft.setCursor(10, 10);
  tft.fillRect(10, 10, 220, 16, ST77XX_BLACK);
  tft.print("Zaehler: ");
  tft.print(zaehler++);
  digitalWrite(LED_BUILTIN, zaehler % 10 < 5);
  if (zaehler % 50 == 0) Serial.println("Zaehler " + String(zaehler));
  delay(20);
}
