import { describe, it, expect } from 'vitest';
import { computeEdgeImageData } from '../../src/processing/edgeMap';
import { loadFixture } from '../helpers/loadFixture';

describe('computeEdgeImageData', () => {
  it('returns ImageData of same dimensions', () => {
    const src = loadFixture('geometric').imageData;
    const out = computeEdgeImageData(src);
    expect(out.width).toBe(src.width);
    expect(out.height).toBe(src.height);
    expect(out.data.length).toBe(src.data.length);
  });

  it('geometric image produces brighter average edge map than organic', () => {
    const geoEdges = computeEdgeImageData(loadFixture('geometric').imageData);
    const orgEdges = computeEdgeImageData(loadFixture('organic').imageData);
    function avg(d: Uint8ClampedArray) {
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += d[i];
      return sum / (d.length / 4);
    }
    expect(avg(geoEdges.data)).toBeGreaterThan(avg(orgEdges.data));
  });
});
