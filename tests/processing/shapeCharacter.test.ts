import { describe, it, expect } from 'vitest';
import { computeShapeCharacter } from '../../src/processing/shapeCharacter';
import { loadFixture } from '../helpers/loadFixture';

describe('computeShapeCharacter', () => {
  it('reports geometric bands as straight-leaning', () => {
    const s = computeShapeCharacter(loadFixture('geometric').imageData);
    expect(s.straightRatio).toBeGreaterThan(s.curveRatio);
  });

  it('reports organic radial as curve-leaning', () => {
    const s = computeShapeCharacter(loadFixture('organic').imageData);
    expect(s.curveRatio).toBeGreaterThan(s.straightRatio);
  });

  it('ratios sum to 1', () => {
    const s = computeShapeCharacter(loadFixture('warm').imageData);
    expect(s.straightRatio + s.curveRatio).toBeCloseTo(1, 5);
  });
});
