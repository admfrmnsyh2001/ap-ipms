#include <WiFi.h>
#include "constants.h"
#include "rb.h"

WiFiServer server(SERVER_PORT);

void serverBegin() {
  server.begin();
  Serial.println("tcp server started");
}

void serverLoop() {
  if (!server.hasClient()) {
    return;
  }

  WiFiClient client = server.available();
  if (!client) {
    return;
  }

  Serial.println("client connected");
  while (client.connected()) {
    if (client.available()) {
      String payload = client.readStringUntil('\n'); // Baca data dari klien

      Serial.println("client payload=" + payload);

      if (payload.startsWith("|||O")) {
        rbOpen();
        continue;
      }

      if (payload.startsWith("|||H")) {
        rbHold();
        continue;
      }

      if (payload.startsWith("|||C")) {
        rbClose();
        continue;
      }
    }
  }

  client.stop();
  Serial.println("client disconnected");
}