/**
 * Color helpers for the accent theme.
 */

import { THEME_COLORS } from '../config/app.js';

const FALLBACK_HEX = THEME_COLORS.blue.primary;
const HEX_PATTERN = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i;

export const isHexColor = (value) =>
  typeof value === 'string' && HEX_PATTERN.test(value);

/**
 * @param {string} hex - e.g. "#dc2626"
 * @returns {number[]} [r, g, b]; the fallback accent if the input is invalid
 */
export const hexToRgb = (hex) => {
  const match = HEX_PATTERN.exec(hex) || HEX_PATTERN.exec(FALLBACK_HEX);
  return [1, 2, 3].map((i) => parseInt(match[i], 16));
};

/**
 * Scale each channel towards black (factor < 1) or white (factor > 1).
 * @returns {number[]} [r, g, b]
 */
export const shadeRgb = (rgb, factor) =>
  rgb.map((c) =>
    Math.round(factor <= 1 ? c * factor : c + (255 - c) * (factor - 1))
  );

export const rgbToHex = (rgb) =>
  `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;

/** Space-separated channels, the format used by `rgb(var(--x) / alpha)`. */
export const rgbChannels = (rgb) => rgb.join(' ');

/**
 * Resolve the accent hex for a saved theme color.
 * @param {string} themeColor - a THEME_COLORS key or "custom"
 * @param {string} customColor - hex used when themeColor is "custom"
 */
export const resolveAccentHex = (themeColor, customColor) => {
  if (themeColor === 'custom') {
    return isHexColor(customColor) ? customColor : FALLBACK_HEX;
  }
  return THEME_COLORS[themeColor]?.primary || FALLBACK_HEX;
};

/**
 * Write the accent CSS variables consumed by Tailwind's `accent-*` colors.
 */
export const applyAccent = (hex, root = document.documentElement) => {
  const rgb = hexToRgb(hex);
  root.style.setProperty('--accent-main', rgbChannels(rgb));
  root.style.setProperty('--accent-light', rgbChannels(shadeRgb(rgb, 1.25)));
  root.style.setProperty('--accent-dark', rgbChannels(shadeRgb(rgb, 0.7)));
};
