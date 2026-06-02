import { describe, it, expect } from 'vitest';
import { toMarkdown } from '../../src/output/toMarkdown';
import type { Moodboard } from '../../src/types';

const fixture: Moodboard = {
  version: '1',
  generated_at: '2026-06-02T14:23:00.000Z',
  brief: 'Modern coffee shop, premium feel',
  palette: {
    primary: '#8a6d52', secondary: '#c8a890', accent: '#ffd4a8',
    background: '#fef9f3', text: '#2a1f15',
    all: ['#fef9f3', '#ffd4a8', '#c8a890', '#8a6d52', '#2a1f15'],
  },
  vibe: {
    temperature: 'warm', tone: 'mid-light, muted',
    shape_language: 'organic', visual_density: 'moderate',
    descriptors: ['warm', 'organic', 'muted'],
  },
  images: [
    {
      inputId: 'test-1',
      filename: '01-brand-logo.jpg',
      category: 'brand-logo',
      description: 'Primary brand logo, navy wordmark on cream',
      edgeMapFilename: '01-brand-logo-edges.png', edgeMapDataUrl: '',
      colors: ['#8a6d52', '#fef9f3'], feel: 'mid-light, organic',
      rawFingerprint: { brightness: 0.7, contrast: 0.5, saturation: 0.3, colorTemperature: 0.6, edgeDensity: 0.2, complexity: 0.3 },
      shape: { straightRatio: 0.3, curveRatio: 0.7 },
    },
  ],
};

describe('toMarkdown', () => {
  it('includes brief, vibe, palette, and image sections', () => {
    const md = toMarkdown(fixture);
    expect(md).toContain('# Moodboard');
    expect(md).toContain('**Brief:** Modern coffee shop');
    expect(md).toContain('## Vibe');
    expect(md).toContain('warm');
    expect(md).toContain('## Palette');
    expect(md).toContain('**Primary:** `#8a6d52`');
    expect(md).toContain('## Source images');
    expect(md).toContain('### 01-brand-logo.jpg — Brand logo: Primary brand logo, navy wordmark on cream');
    expect(md).toContain('mid-light, organic');
    expect(md).toContain('`#8a6d52`');
  });
  it('shows just the category when description is null', () => {
    const mb: Moodboard = { ...fixture, images: [{ ...fixture.images[0], description: null }] };
    const md = toMarkdown(mb);
    expect(md).toContain('### 01-brand-logo.jpg — Brand logo');
    expect(md).not.toContain(': null');
  });
  it('shows just the description when category is null', () => {
    const mb: Moodboard = { ...fixture, images: [{ ...fixture.images[0], category: null }] };
    const md = toMarkdown(mb);
    expect(md).toContain('### 01-brand-logo.jpg — Primary brand logo, navy wordmark on cream');
  });
  it('falls back to (no label) when both are null', () => {
    const mb: Moodboard = { ...fixture, images: [{ ...fixture.images[0], category: null, description: null }] };
    const md = toMarkdown(mb);
    expect(md).toContain('### 01-brand-logo.jpg — (no label)');
  });
});
