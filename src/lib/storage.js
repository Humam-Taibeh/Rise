/**
 * localStorage cache for user settings, so the theme and preferences apply
 * before the database round-trip finishes (and on the sign-in screen).
 */

import { DEFAULT_SETTINGS } from '../config/app.js';
import { createLogger } from './logger.js';

const logger = createLogger('storage');

const KEYS = Object.keys(DEFAULT_SETTINGS);

/** @returns {object} every known setting, falling back to defaults */
export const loadSettings = () => {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    for (const key of KEYS) {
      const value = localStorage.getItem(key);
      if (value !== null) settings[key] = value;
    }
  } catch (error) {
    logger.warn('loadSettings', error);
  }
  return settings;
};

/** Persist the known keys present in `patch`. */
export const saveSettings = (patch) => {
  try {
    for (const [key, value] of Object.entries(patch)) {
      if (KEYS.includes(key)) localStorage.setItem(key, String(value ?? ''));
    }
  } catch (error) {
    logger.warn('saveSettings', error);
  }
};

export const clearSettings = () => {
  try {
    for (const key of KEYS) localStorage.removeItem(key);
  } catch (error) {
    logger.warn('clearSettings', error);
  }
};
