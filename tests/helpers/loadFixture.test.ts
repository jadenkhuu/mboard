import { describe, it, expect } from 'vitest';
import { loadFixture } from './loadFixture';

describe('loadFixture', () => {
  it('loads warm.png as 64x64', () => {
    const f = loadFixture('warm');
    expect(f.width).toBe(64);
    expect(f.height).toBe(64);
    expect(f.imageData.data.length).toBe(64 * 64 * 4);
  });
});
