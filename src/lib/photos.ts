/**
 * Zone photos in Supabase Storage, at zone-photos/<zone id>.jpg. There is no
 * table column: the app loads that address and shows the default sketch when
 * there is no file (or no signal).
 */
import * as ImagePicker from 'expo-image-picker';
import { useSyncExternalStore } from 'react';

import type { ActionError } from './farms';
import { supabase } from './supabase';

const BUCKET = 'zone-photos';

// Bumped after an upload on this phone so the new photo shows at once instead of the cached one.
const versions = new Map<string, number>();
const listeners = new Set<() => void>();

/** The zone's photo address, or null when there is no backend. */
export function useZonePhotoUrl(zoneId: string) {
  const v = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => versions.get(zoneId) ?? 0,
  );
  if (!supabase) return null;
  const url = supabase.storage.from(BUCKET).getPublicUrl(`${zoneId}.jpg`).data.publicUrl;
  return v ? `${url}?v=${v}` : url;
}

/** Let the farm owner pick a photo and upload it. Resolves null on success or cancel. */
export async function pickZonePhoto(zoneId: string): Promise<ActionError | null> {
  if (!supabase) return 'failed';
  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    // shortcut: quality only, no resize; add expo-image-manipulator if uploads are slow on field data.
    quality: 0.5,
  });
  if (picked.canceled || !picked.assets[0]) return null;
  const asset = picked.assets[0];
  const body = await (await fetch(asset.uri)).arrayBuffer();
  const { error } = await supabase.storage.from(BUCKET).upload(`${zoneId}.jpg`, body, {
    contentType: asset.mimeType ?? 'image/jpeg',
    upsert: true,
    cacheControl: '60', // other phones see a replaced photo within a minute
  });
  if (error) return 'failed';
  versions.set(zoneId, Date.now());
  listeners.forEach((l) => l());
  return null;
}
