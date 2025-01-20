#include <Arduino.h>
#include "eth.h"
#include "server.h"
#include "rb.h"

void setup() {
  Serial.begin(115200);

  rbInit();
  
  ethConnect();

  serverBegin();
}


void loop() {
  serverLoop();
}
