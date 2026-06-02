import { describe, it, expect } from 'vitest';
import { toJson } from '../../src/output/toJson';
import type { Moodboard } from '../../src/types';

const fixture: Moodboard = {
  version: '1',
  generated_at: '2026-06-02T14:23:00.000Z',
  brief: 'Modern coffee shop, premium feel, mobile-first',
  palette: {
    primary: '#8a6d52',
    secondary: '#c8a890',
    accent: '#ffd4a8',
    background: '#fef9f3',
    text: '#2a1f15',
    all: ['#fef9f3', '#ffd4a8', '#c8a890', '#8a6d52', '#2a1f15'],
  },
  vibe: {
    temperature: 'warm',
    tone: 'mid-light, muted',
    shape_language: 'organic',
    visual_density: 'moderate',
    descriptors: ['warm', 'organic', 'muted'],
  },
  images: [
    {
      inputId: 'test-1',
      filename: '01-brand-logo.jpg',
      category: 'brand-logo',
      description: 'Primary brand logo, navy wordmark on cream',
      edgeMapFilename: '01-brand-logo-edges.png',
      edgeMapDataUrl: 'data:image/png;base64,xxx',
      colors: ['#8a6d52', '#fef9f3'],
      feel: 'mid-light, organic',
      rawFingerprint: { brightness: 0.7, contrast: 0.5, saturation: 0.3, colorTemperature: 0.6, edgeDensity: 0.2, complexity: 0.3 },
      shape: { straightRatio: 0.3, curveRatio: 0.7 },
    },
  ],
};

describe('toJson', () => {
  it('omits internal fields (inputId, rawFingerprint, shape, edgeMapDataUrl)', () => {
    const json = JSON.parse(toJson(fixture));
    expect(json.images[0]).not.toHaveProperty('inputId');
    expect(json.images[0]).not.toHaveProperty('rawFingerprint');
    expect(json.images[0]).not.toHaveProperty('shape');
    expect(json.images[0]).not.toHaveProperty('edgeMapDataUrl');
  });
  it('preserves public fields and palette structure', () => {
    const json = JSON.parse(toJson(fixture));
    expect(json.version).toBe('1');
    expect(json.brief).toBe(fixture.brief);
    expect(json.palette.primary).toBe('#8a6d52');
    expect(json.images[0].description).toBe('Primary brand logo, navy wordmark on cream');
    expect(json.images[0].category).toBe('brand-logo');
    expect(json.images[0].edge_map).toBe('01-brand-logo-edges.png');
    expect(json.images[0].colors).toEqual(['#8a6d52', '#fef9f3']);
  });
  it('passes null category and description through', () => {
    const mb: Moodboard = { ...fixture, images: [{ ...fixture.images[0], category: null, description: null }] };
    const json = JSON.parse(toJson(mb));
    expect(json.images[0].category).toBeNull();
    expect(json.images[0].description).toBeNull();
  });
});
