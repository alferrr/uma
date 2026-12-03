/**
 * Live soil moisture from the ESP32 "Uma-Sensor" (firmware/moisture_ble) over
 * Bluetooth. It notifies one byte, 0-100 percent, every few seconds.
 */
import 'expo-sqlite/localStorage/install';

import type { BleManager, Subscription } from 'react-native-ble-plx';

import { addReading } from './db';
import { supabase } from './supabase';

// Must match SERVICE_UUID and CHAR_UUID in firmware/moisture_ble/moisture_ble.ino.
const SERVICE = '7a1c0001-5d3e-4b8a-9f10-0a4b6c2d1e01';
const CHAR = '7a1c0002-5d3e-4b8a-9f10-0a4b6c2d1e01';

/** `reading` and `read` are the simulator: taking one reading, and done. */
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

const DEMO_CACHE_KEY = 'uma.demoLevel';
/** How long to wait for the shared demo level before trying the real sensor. */
const DEMO_FETCH_MS = 2000;

/**
 * The shared simulator level (Profile, demo account only): 0-100, or null when
 * the real sensor is used. The last value is kept so a phone with no signal
 * still follows the demo.
 */
export async function fetchDemoLevel(): Promise<number | null> {
  const cached = localStorage.getItem(DEMO_CACHE_KEY);
  const fallback = cached === null ? null : Number(cached);
  if (!supabase) return fallback;
  const query = supabase.from('demo_sensor').select('level').eq('id', true).maybeSingle();
  const timeout = new Promise<null>((r) => setTimeout(() => r(null), DEMO_FETCH_MS));
  const res = await Promise.race([query, timeout]).catch(() => null);
  if (!res || res.error || !res.data) return fallback;
  const level: number | null = res.data.level;
  if (level === null) localStorage.removeItem(DEMO_CACHE_KEY);
  else localStorage.setItem(DEMO_CACHE_KEY, String(level));
  return level;
}

/** Set the shared level for every phone; null turns the simulator off. Returns false if refused. */
export async function saveDemoLevel(level: number | null) {
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('demo_sensor')
    .update({ level, updated_at: new Date().toISOString() })
    .eq('id', true)
    .select('level');
  // RLS hides a refused update as zero rows, not an error.
  if (error || !data?.length) return false;
  if (level === null) localStorage.removeItem(DEMO_CACHE_KEY);
  else localStorage.setItem(DEMO_CACHE_KEY, String(level));
  return true;
}

/**
 * One simulated reading after a 2.5-4 s wait, like a real sensor answering.
 * Saved on the phone only, never uploaded, but shown as a sensor reading.
 */
function startDemo(zoneId: string, percent: number, onState: (s: SensorState) => void) {
  onState('reading');
  const timer = setTimeout(() => {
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

/**
 * Take the zone's moisture: from the shared simulator when it is on, otherwise
 * from the real sensor. Returns a stop function.
 */
export function startSensor(zoneId: string, onState: (s: SensorState) => void): () => void {
  let stop: (() => void) | null = null;
  let cancelled = false;
  onState('searching');
  fetchDemoLevel().then((level) => {
    if (cancelled) return;
    stop = level === null ? startBle(zoneId, onState) : startDemo(zoneId, level, onState);
  });
  return () => {
    cancelled = true;
    if (stop) stop();
    else onState('off');
  };
}

/** Find the sensor, connect and save each reading to the zone. Returns a stop function. */
function startBle(zoneId: string, onState: (s: SensorState) => void): () => void {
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
