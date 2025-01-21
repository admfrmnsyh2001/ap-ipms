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
      String payload = client.readStringUntil('\n'); 

      if (payload.startsWith("|||O")) {
        rbOpen();
        // client.println("OK");
        client.stop();
        continue;
      }

      if (payload.startsWith("|||H")) {
        rbHold();
        // client.println("OK");
        client.stop();
        continue;
      }

      if (payload.startsWith("|||C")) {
        rbClose();
        // client.println("OK");
        client.stop();
        continue;
      }

      client.stop();
      // Serial.println("client unknown payload=" + payload);
    }
  }

  Serial.println("client disconnected");
}