#include <Arduino.h>
#include <WiFi.h>

IPAddress wifiLocalIP(192, 168, 18, 18);
IPAddress wifiSubnet(255, 255, 255, 0);

void wifiConnect() {
  // const char *ssid = "Lumbatech Home";
  // const char *password = "digitaldoorlock";
  const char *ssid = "IPMS-PK";
  const char *password = "2025ipms";

  Serial.println("Menghubungkan ke Wi-Fi...");
  WiFi.begin(ssid, password);
  WiFi.config(wifiLocalIP, IPAddress(), wifiSubnet);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.print("wifi connected: " + WiFi.localIP());
}