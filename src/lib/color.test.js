import { describe, expect, it } from 'vitest';
import {
  hexToRgb,
  isHexColor,
  resolveAccentHex,
  rgbToHex,
  shadeRgb,
} from './color.js';

describe('hexToRgb', () => {
  it('parses hex colors with or without #', () => {
    expect(hexToRgb('#dc2626')).toEqual([220, 38, 38]);
    expect(hexToRgb('2563EB')).toEqual([37, 99, 235]);
  });

  it('falls back to the default accent for invalid input', () => {
    expect(hexToRgb('not-a-color')).toEqual([37, 99, 235]);
    expect(hexToRgb(undefined)).toEqual([37, 99, 235]);
  });
});

describe('shadeRgb / rgbToHex', () => {
  it('darkens below 1 and lightens above 1, staying in range', () => {
    expect(shadeRgb([200, 100, 0], 0.5)).toEqual([100, 50, 0]);
    expect(shadeRgb([0, 255, 128], 2)).toEqual([255, 255, 255]);
  });

  it('round-trips through hex', () => {
    expect(rgbToHex(hexToRgb('#0891b2'))).toBe('#0891b2');
  });
});

describe('resolveAccentHex', () => {
  it('maps preset names to their hex', () => {
    expect(resolveAccentHex('red')).toBe('#dc2626');
  });

  it('uses the custom color only when it is a valid hex', () => {
    expect(resolveAccentHex('custom', '#123456')).toBe('#123456');
    expect(resolveAccentHex('custom', 'javascript:alert(1)')).toBe('#2563eb');
  });

  it('falls back to blue for unknown names', () => {
    expect(resolveAccentHex('chartreuse')).toBe('#2563eb');
  });
});

describe('isHexColor', () => {
  it('accepts 6-digit hex only', () => {
    expect(isHexColor('#abcdef')).toBe(true);
    expect(isHexColor('#abc')).toBe(false);
    expect(isHexColor(null)).toBe(false);
  });
});
