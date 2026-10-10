/**
 * User settings: cached in localStorage for instant startup, synced to the
 * `settings` map of users/{uid} in Firestore for cross-device persistence.
 */

import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore/lite';
import { db } from '../../lib/firebase.js';
import { DEFAULT_SETTINGS } from '../../config/app.js';
import { createLogger } from '../../lib/logger.js';
import { loadSettings, saveSettings } from '../../lib/storage.js';

const logger = createLogger('useSettings');

const KEYS = Object.keys(DEFAULT_SETTINGS);

/** Keep only known keys; trim the display name. Used before every write. */
export const toStored = (patch) =>
  Object.fromEntries(
    Object.entries(patch)
      .filter(([key]) => KEYS.includes(key))
      .map(([key, value]) => [
        key,
        key === 'displayName' ? String(value ?? '').trim() : value,
      ])
  );

/** Stored settings map -> complete settings object (defaults fill gaps). */
export const fromStored = (stored) =>
  Object.fromEntries(
    KEYS.map((key) => [key, stored?.[key] ?? DEFAULT_SETTINGS[key]])
  );

export const useSettings = (user) => {
  const [settings, setSettings] = useState(loadSettings);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const snapshot = await getDoc(doc(db, 'users', user.uid));
        if (cancelled || !snapshot.data()?.settings) return;
        const loaded = fromStored(snapshot.data().settings);
        saveSettings(loaded);
        setSettings(loaded);
      } catch (err) {
        logger.error('load settings', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  /**
   * Apply a partial update locally, then persist it.
   * @returns {Promise<boolean>} whether Firestore accepted it
   */
  const updateSettings = useCallback(
    async (patch) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      saveSettings(patch);
      if (!user) return false;

      try {
        await setDoc(
          doc(db, 'users', user.uid),
          { settings: toStored(patch) },
          { merge: true }
        );
        setError(null);
        return true;
      } catch (err) {
        logger.error('save settings', err);
        setError('Your settings could not be saved to your account.');
        return false;
      }
    },
    [user]
  );

  const resetSettings = useCallback(
    () => updateSettings(DEFAULT_SETTINGS),
    [updateSettings]
  );

  return { settings, updateSettings, resetSettings, error };
};
