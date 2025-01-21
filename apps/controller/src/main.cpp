#include <Arduino.h>
#include "eth.h"
// #include "wifi.h"
#include "server.h"
#include "rb.h"

void setup() {
  Serial.begin(115200);

  rbInit();
  
  ethConnect();
  // wifiConnect();

  serverBegin();
}


void loop() {
  serverLoop();
}
