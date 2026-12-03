// Step 1: print the raw reading so RAW_DRY (air) and RAW_WET (water) can be measured.
const int PIN = 34;

void setup() { Serial.begin(115200); }

void loop() {
  Serial.println(analogRead(PIN));
  delay(500);
}
