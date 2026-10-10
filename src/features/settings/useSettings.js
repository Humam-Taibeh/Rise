/**
 * User settings: cached in localStorage for instant startup, synced to the
 * `user_settings` table (snake_case columns) for cross-device persistence.
 */

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { DB_TABLES, DEFAULT_SETTINGS } from '../../config/app.js';
import { createLogger } from '../../lib/logger.js';
import { loadSettings, saveSettings } from '../../lib/storage.js';

const logger = createLogger('useSettings');

const COLUMNS = {
  displayName: 'display_name',
  uiScale: 'ui_scale',
  language: 'language',
  themeColor: 'theme_color',
  customColor: 'custom_color',
  themeMode: 'theme_mode',
};

/** App settings object -> user_settings row fields. */
export const toRow = (settings) =>
  Object.fromEntries(
    Object.entries(settings)
      .filter(([key]) => key in COLUMNS)
      .map(([key, value]) => [
        COLUMNS[key],
        key === 'displayName' ? value?.trim() || null : value,
      ])
  );

/** user_settings row -> app settings object (missing values use defaults). */
export const fromRow = (row) =>
  Object.fromEntries(
    Object.entries(COLUMNS).map(([key, column]) => [
      key,
      row?.[column] ?? DEFAULT_SETTINGS[key],
    ])
  );

export const useSettings = (user) => {
  const [settings, setSettings] = useState(loadSettings);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    (async () => {
      const { data, error: err } = await supabase
        .from(DB_TABLES.settings)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (cancelled) return;
      if (err) {
        logger.error('load settings', err);
        return;
      }
      if (data) {
        const loaded = fromRow(data);
        saveSettings(loaded);
        setSettings(loaded);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  /**
   * Apply a partial update locally, then persist it.
   * @returns {Promise<boolean>} whether the database accepted it
   */
  const updateSettings = useCallback(
    async (patch) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      saveSettings(patch);
      if (!user) return false;

      const { error: err } = await supabase
        .from(DB_TABLES.settings)
        .upsert(
          { user_id: user.id, ...toRow(patch) },
          { onConflict: 'user_id' }
        );

      if (err) {
        logger.error('save settings', err);
        setError('Your settings could not be saved to your account.');
        return false;
      }
      setError(null);
      return true;
    },
    [user]
  );

  const resetSettings = useCallback(
    () => updateSettings(DEFAULT_SETTINGS),
    [updateSettings]
  );

  return { settings, updateSettings, resetSettings, error };
};
