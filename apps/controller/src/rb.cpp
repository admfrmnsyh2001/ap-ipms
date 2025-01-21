#include <Arduino.h>
#include "constants.h"

void rbInit() {
  pinMode(RB_OPEN, OUTPUT);
  pinMode(RB_CLOSE, OUTPUT);

  digitalWrite(RB_OPEN, PIN_OFF);
  digitalWrite(RB_CLOSE, PIN_OFF);
}

void rbOpen() {
  Serial.println("rb open");

  digitalWrite(RB_OPEN, PIN_ON);
  delay(1000);
  digitalWrite(RB_OPEN, PIN_OFF);
}

void rbClose() {
  Serial.println("rb close");

  digitalWrite(RB_OPEN, PIN_OFF);
  delay(500);
  digitalWrite(RB_CLOSE, PIN_ON);
  delay(1000);
  digitalWrite(RB_CLOSE, PIN_OFF);
}

void rbHold() {
  Serial.println("rb hold");

  digitalWrite(RB_OPEN, PIN_ON);
}