import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { toZip } from '../../src/output/toZip';
import type { Moodboard } from '../../src/types';

// A 1×1 transparent PNG dataURL
const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const mb: Moodboard = {
  version: '1',
  generated_at: '2026-06-02T14:23:00.000Z',
  brief: 'test',
  palette: { primary:'#000', secondary:'#000', accent:'#000', background:'#fff', text:'#000', all:['#000','#fff'] },
  vibe: { temperature:'neutral', tone:'mid, balanced', shape_language:'mixed', visual_density:'moderate', descriptors:['neutral'] },
  images: [
    {
      inputId: 'test-1',
      filename: '01-brand-logo.png',
      category: null,
      description: 'Brand logo',
      edgeMapFilename: '01-brand-logo-edges.png',
      edgeMapDataUrl: TINY_PNG,
      colors: ['#000'], feel: 'mid, mixed',
      rawFingerprint: { brightness:0.5, contrast:0.5, saturation:0.5, colorTemperature:0.5, edgeDensity:0.5, complexity:0.5 },
      shape: { straightRatio:0.5, curveRatio:0.5 },
    },
  ],
};

describe('toZip', () => {
  it('produces a zip with md, json, source image, and edge map', async () => {
    const sourceBlobs = new Map<string, Blob>([
      ['01-brand-logo.png', new Blob([new Uint8Array([1,2,3,4])], { type: 'image/png' })],
    ]);
    const blob = await toZip(mb, sourceBlobs);
    const zip = await JSZip.loadAsync(blob);
    expect(zip.file('moodboard.md')).not.toBeNull();
    expect(zip.file('moodboard.json')).not.toBeNull();
    expect(zip.file('images/01-brand-logo.png')).not.toBeNull();
    expect(zip.file('images/01-brand-logo-edges.png')).not.toBeNull();
  });
});
