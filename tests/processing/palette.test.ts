import { describe, it, expect } from 'vitest';
import { extractPalette, assignRoles } from '../../src/processing/palette';
import { loadFixture } from '../helpers/loadFixture';

describe('extractPalette', () => {
  it('returns 5 hex codes from a warm gradient', () => {
    const { imageData } = loadFixture('warm');
    const palette = extractPalette(imageData, 5);
    expect(palette).toHaveLength(5);
    palette.forEach(hex => expect(hex).toMatch(/^#[0-9a-f]{6}$/));
  });

  it('returns mostly black and white from the geometric fixture', () => {
    const { imageData } = loadFixture('geometric');
    const palette = extractPalette(imageData, 2);
    expect(palette).toHaveLength(2);
    // both colors should be near-grayscale extremes
    palette.forEach(hex => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      expect(max - min).toBeLessThan(20); // grayscale-ish
    });
  });
});

describe('assignRoles', () => {
  it('puts the lightest color as background and darkest as text', () => {
    const palette = ['#222222', '#888888', '#cccccc', '#f5f5f5', '#dd6644'];
    const roles = assignRoles(palette);
    expect(roles.background).toBe('#f5f5f5');
    expect(roles.text).toBe('#222222');
    expect(roles.all).toEqual(palette);
  });
});
