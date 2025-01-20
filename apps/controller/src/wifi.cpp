#include <Arduino.h>
#include <WiFi.h>

void wifiConnect() {
  const char *ssid = "Lumbatech Home";
  const char *password = "digitaldoorlock";

  Serial.println("Menghubungkan ke Wi-Fi...");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.print("wifi connected: " + WiFi.localIP());
}