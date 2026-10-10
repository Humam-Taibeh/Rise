/**
 * Application-wide configuration and defaults.
 * Feature-specific constants live next to their feature (see src/features).
 */

export const APP_INFO = {
  name: 'Rise',
  author: 'Humam Taibeh',
};

// Verbose console logging. Enable locally with VITE_DEBUG=true in .env.
export const DEBUG = import.meta.env.VITE_DEBUG === 'true';

export const DEFAULT_SETTINGS = {
  displayName: '',
  uiScale: 'medium',
  language: 'en',
  themeColor: 'blue',
  customColor: '#2563eb',
  themeMode: 'dark',
};

export const THEME_COLORS = {
  red: { primary: '#dc2626' },
  purple: { primary: '#9333ea' },
  blue: { primary: '#2563eb' },
  orange: { primary: '#ea580c' },
  green: { primary: '#16a34a' },
  pink: { primary: '#db2777' },
  cyan: { primary: '#0891b2' },
  indigo: { primary: '#6366f1' },
};

export const DB_TABLES = {
  tasks: 'tasks',
  settings: 'user_settings',
  profile: 'user_profile',
};
