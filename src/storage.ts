import AsyncStorage from '@react-native-async-storage/async-storage';

import { defaultPreferences, normalizePreferences, type Preferences } from './preferences';

const STORAGE_KEY = 'gasmix.preferences.v1';

export async function loadPreferences(): Promise<Preferences> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw == null) {
      return defaultPreferences;
    }
    return normalizePreferences(JSON.parse(raw) as unknown);
  } catch {
    return defaultPreferences;
  }
}

let latest: Preferences | null = null;
let writing = false;

/** Persist the newest preferences. Overlapping writes cannot clobber a later edit. */
export function savePreferences(prefs: Preferences): void {
  latest = prefs;
  if (writing) {
    return;
  }
  writing = true;
  void flush();
}

async function flush(): Promise<void> {
  try {
    while (latest) {
      const snapshot = latest;
      latest = null;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // The calculator still works for this session if storage is unavailable.
  } finally {
    writing = false;
    if (latest) {
      savePreferences(latest);
    }
  }
}
