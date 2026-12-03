/**
 * Live soil moisture from the ESP32 "Uma-Sensor" (firmware/moisture_ble) over
 * Bluetooth. It notifies one byte, 0-100 percent, every few seconds.
 */
import 'expo-sqlite/localStorage/install';

import type { BleManager, Subscription } from 'react-native-ble-plx';

import { addReading } from './db';
import { supabase } from './supabase';
import { nextDemoPercent } from './zones';

// Must match SERVICE_UUID and CHAR_UUID in firmware/moisture_ble/moisture_ble.ino.
const SERVICE = '7a1c0001-5d3e-4b8a-9f10-0a4b6c2d1e01';
const CHAR = '7a1c0002-5d3e-4b8a-9f10-0a4b6c2d1e01';

/** `reading` and `read` are Demo mode: taking one reading, and done. */
export type SensorState =
  | 'off'
  | 'searching'
  | 'connected'
  | 'reading'
  | 'read'
  | 'unavailable'
  | 'failed';

/** Give up if the sensor has not connected by then. */
const CONNECT_TIMEOUT_MS = 5000;

const DEMO_KEY = 'uma.demoSensor';
/** Demo mode (Profile): the sensor button makes a fake reading on the phone, no ESP32 needed. */
export const isDemoSensor = () => localStorage.getItem(DEMO_KEY) === '1';
export const setDemoSensor = (on: boolean) => localStorage.setItem(DEMO_KEY, on ? '1' : '0');

const DEMO_LEVEL_KEY = 'uma.demoLevel';
/** A fixed percent for demo readings, set from Profile; null means the usual drying-out values. */
export function getDemoLevel(): number | null {
  const v = localStorage.getItem(DEMO_LEVEL_KEY);
  return v === null ? null : Number(v);
}
export const setDemoLevel = (percent: number | null) =>
  percent === null
    ? localStorage.removeItem(DEMO_LEVEL_KEY)
    : localStorage.setItem(DEMO_LEVEL_KEY, String(Math.min(100, Math.max(0, percent))));

/**
 * One fake reading after a 2.5-4 s wait, like a real sensor answering. Each is
 * lower than the zone's last one. Saved on the phone only, never uploaded.
 */
function startDemo(zoneId: string, onState: (s: SensorState) => void) {
  onState('reading');
  const timer = setTimeout(() => {
    const key = `uma.demoLast.${zoneId}`;
    const last = localStorage.getItem(key);
    const percent = getDemoLevel() ?? nextDemoPercent(last === null ? null : Number(last));
    localStorage.setItem(key, String(percent));
    addReading(zoneId, percent, true);
    onState('read');
  }, 2500 + Math.random() * 1500);
  return () => {
    clearTimeout(timer);
    onState('off');
  };
}

let manager: BleManager | null = null;

/** Decode the notified base64 value: one byte, clamped to 0-100. */
export function percentFromBase64(value: string) {
  return Math.min(100, atob(value).charCodeAt(0));
}

function save(zoneId: string, percent: number) {
  const { id, zone_id, read_at } = addReading(zoneId, percent);
  const row = { id, zone_id, percent, read_at };
  // shortcut: a reading that fails to upload is dropped at the next sync; add a pending queue like check-ins if sensors go to the field.
  supabase?.from('sensor_readings').insert(row).then(
    () => {},
    () => {},
  );
}

/** Find the sensor, connect and save each reading to the zone. Returns a stop function. */
export function startSensor(zoneId: string, onState: (s: SensorState) => void): () => void {
  if (isDemoSensor()) return startDemo(zoneId, onState);
  let m: BleManager;
  try {
    // Loaded here, not at the top: Expo Go has no Bluetooth module and would crash on import.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { BleManager: Manager } = require('react-native-ble-plx') as typeof import('react-native-ble-plx');
    m = manager ??= new Manager();
  } catch {
    onState('unavailable');
    return () => {};
  }

  let stopped = false;
  let deviceId: string | null = null;
  let monitor: Subscription | null = null;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  // Fully stops scanning and the connection, then reports the final state once.
  const finish = (state: SensorState) => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeout);
    power.remove();
    m.stopDeviceScan();
    monitor?.remove();
    if (deviceId) m.cancelDeviceConnection(deviceId).catch(() => {});
    onState(state);
  };
  onState('searching');
  timeout = setTimeout(() => finish('failed'), CONNECT_TIMEOUT_MS);

  const power = m.onStateChange((state) => {
    if (state === 'Unsupported' || state === 'Unauthorized' || state === 'PoweredOff') {
      finish('unavailable');
      return;
    }
    if (state !== 'PoweredOn') return;
    power.remove();
    m.startDeviceScan([SERVICE], null, async (error, device) => {
      if (stopped) return;
      if (error) return finish('unavailable');
      if (!device) return;
      m.stopDeviceScan();
      try {
        const d = await device.connect();
        deviceId = d.id;
        await d.discoverAllServicesAndCharacteristics();
        if (stopped) return void m.cancelDeviceConnection(d.id).catch(() => {});
        clearTimeout(timeout);
        onState('connected');
        monitor = d.monitorCharacteristicForService(SERVICE, CHAR, (err, c) => {
          if (err) return finish('off'); // disconnected or out of range
          if (c?.value) save(zoneId, percentFromBase64(c.value));
        });
      } catch {
        finish('off');
      }
    });
  }, true);

  return () => finish('off');
}
