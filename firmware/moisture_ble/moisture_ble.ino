// Step 2: send the moisture percent over Bluetooth (notify, one byte 0-100).
// No deep sleep yet: it drops the connection (product.md section 9).
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

const int PIN = 34;
const bool DEMO = true;  // true: send a slow fake 35-70% wave, ignore the sensor
const int RAW_DRY = 3000;  // placeholder: measure in air with moisture_raw
const int RAW_WET = 1300;  // placeholder: measure in water with moisture_raw

#define SERVICE_UUID "7a1c0001-5d3e-4b8a-9f10-0a4b6c2d1e01"
#define CHAR_UUID    "7a1c0002-5d3e-4b8a-9f10-0a4b6c2d1e01"

BLEServer *server;
BLECharacteristic *moisture;
bool connected = false;

class Callbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *) override { connected = true; }
  void onDisconnect(BLEServer *s) override {
    connected = false;
    s->startAdvertising();
  }
};

uint8_t readPercent() {
  if (DEMO) {
    long t = (millis() / 1000) % 120;  // 2-minute cycle
    return 35 + (t < 60 ? t : 120 - t) * 35 / 60;
  }
  long raw = analogRead(PIN);
  return (uint8_t)constrain(map(raw, RAW_DRY, RAW_WET, 0, 100), 0, 100);
}

void setup() {
  Serial.begin(115200);
  BLEDevice::init("Uma-Sensor");
  server = BLEDevice::createServer();
  server->setCallbacks(new Callbacks());
  BLEService *service = server->createService(SERVICE_UUID);
  moisture = service->createCharacteristic(
      CHAR_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  moisture->addDescriptor(new BLE2902());
  service->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
}

void loop() {
  uint8_t percent = readPercent();
  moisture->setValue(&percent, 1);
  if (connected) moisture->notify();
  Serial.println(percent);
  delay(5000);
}
