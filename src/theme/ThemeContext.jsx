/* eslint-disable react-refresh/only-export-components -- provider and hook belong together */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loadSettings, saveSettings } from '../lib/storage.js';
import {
  applyAccent,
  hexToRgb,
  resolveAccentHex,
  rgbToHex,
  shadeRgb,
} from '../lib/color.js';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

const DARK_THEME = {
  text: '#ffffff',
  textSecondary: '#d1d5db',
  background: '#000000',
};

const LIGHT_THEME = {
  text: '#1f2937',
  textSecondary: '#6b7280',
  background: '#f6f7fb',
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('themeMode');
      if (saved) return saved === 'dark';
    } catch {
      // Storage unavailable (private mode); fall through to the OS preference.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  });

  const [accentHex, setAccentHex] = useState(() => {
    const { themeColor, customColor } = loadSettings();
    return resolveAccentHex(themeColor, customColor);
  });

  useEffect(() => {
    const mode = isDark ? 'dark' : 'light';
    saveSettings({ themeMode: mode });
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = mode;
  }, [isDark]);

  useEffect(() => {
    applyAccent(accentHex);
  }, [accentHex]);

  const setThemeMode = useCallback((mode) => setIsDark(mode === 'dark'), []);

  const setAccent = useCallback((themeColor, customColor) => {
    saveSettings({ themeColor, customColor });
    setAccentHex(resolveAccentHex(themeColor, customColor));
  }, []);

  const value = useMemo(() => {
    const base = isDark ? DARK_THEME : LIGHT_THEME;
    return {
      isDark,
      themeMode: isDark ? 'dark' : 'light',
      setThemeMode,
      setAccent,
      theme: {
        ...base,
        primary: accentHex,
        primaryDark: rgbToHex(shadeRgb(hexToRgb(accentHex), 0.7)),
      },
    };
  }, [isDark, accentHex, setThemeMode, setAccent]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
