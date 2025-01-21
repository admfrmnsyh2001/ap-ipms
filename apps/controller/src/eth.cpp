#include "eth.h"

#include <ETH.h> 
#include "constants.h"

// IPAddress ethLocalIP(192, 168, 18, 18);
// IPAddress ethLocalIP(192, 168, 18, 19);
// IPAddress ethLocalIP(192, 168, 8, 33);
// IPAddress ethLocalIP(192, 168, 8, 34);

IPAddress ethLocalIP(192, 168, 8, 34);
IPAddress ethSubnet(255, 255, 255, 0);

void ethConnect() {
  ETH.begin(ETH_PHY_ADDR, ETH_PHY_POWER, ETH_PHY_MDC, ETH_PHY_MDIO, ETH_PHY_TYPE, ETH_CLK_MODE_CUSTOM);
  ETH.config(ethLocalIP, IPAddress(), ethSubnet);

  while (ETH.localIP() == IPAddress(0, 0, 0, 0)) {
    Serial.println("eth connecting...");
    delay(1000);
  }

  Serial.print("eth connected: " + ETH.localIP());
}