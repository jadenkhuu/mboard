import { describe, it, expect } from 'vitest';
import { computeFingerprint } from '../../src/processing/fingerprint';
import { loadFixture } from '../helpers/loadFixture';

describe('computeFingerprint', () => {
  it('reports warm gradient as warmer than cool gradient', () => {
    const warm = computeFingerprint(loadFixture('warm').imageData);
    const cool = computeFingerprint(loadFixture('cool').imageData);
    expect(warm.colorTemperature).toBeGreaterThan(cool.colorTemperature);
  });

  it('reports geometric bands as higher edge density than organic radial', () => {
    const geo = computeFingerprint(loadFixture('geometric').imageData);
    const org = computeFingerprint(loadFixture('organic').imageData);
    expect(geo.edgeDensity).toBeGreaterThan(org.edgeDensity);
  });

  it('reports all values within [0, 1]', () => {
    const fp = computeFingerprint(loadFixture('warm').imageData);
    for (const v of Object.values(fp)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
