import { describe, it, expect } from 'vitest';
import { synthesizeVibe, describePerImageFeel } from '../../src/processing/synthesize';
import type { RawFingerprint, ShapeCharacter } from '../../src/types';

function fp(overrides: Partial<RawFingerprint> = {}): RawFingerprint {
  return {
    brightness: 0.5, contrast: 0.5, saturation: 0.5,
    colorTemperature: 0.5, edgeDensity: 0.5, complexity: 0.5,
    ...overrides,
  };
}
function sh(overrides: Partial<ShapeCharacter> = {}): ShapeCharacter {
  return { straightRatio: 0.5, curveRatio: 0.5, ...overrides };
}

describe('synthesizeVibe', () => {
  it('classifies clearly warm + organic + low density', () => {
    const profiles = [
      { rawFingerprint: fp({ colorTemperature: 0.8, brightness: 0.75, edgeDensity: 0.15 }), shape: sh({ straightRatio: 0.3, curveRatio: 0.7 }) },
      { rawFingerprint: fp({ colorTemperature: 0.75, brightness: 0.7, edgeDensity: 0.2 }), shape: sh({ straightRatio: 0.35, curveRatio: 0.65 }) },
    ];
    const v = synthesizeVibe(profiles);
    expect(v.temperature).toBe('warm');
    expect(v.shape_language).toBe('organic');
    expect(v.visual_density).toBe('low');
    expect(v.tone).toContain('light');
    expect(v.descriptors).toContain('warm');
    expect(v.descriptors).toContain('organic');
  });

  it('classifies clearly cool + geometric + high density', () => {
    const profiles = [
      { rawFingerprint: fp({ colorTemperature: 0.2, brightness: 0.3, edgeDensity: 0.85 }), shape: sh({ straightRatio: 0.75, curveRatio: 0.25 }) },
    ];
    const v = synthesizeVibe(profiles);
    expect(v.temperature).toBe('cool');
    expect(v.shape_language).toBe('geometric');
    expect(v.visual_density).toBe('high');
  });
});

describe('describePerImageFeel', () => {
  it('describes a light, organic image', () => {
    const feel = describePerImageFeel(
      fp({ brightness: 0.78 }),
      sh({ straightRatio: 0.3, curveRatio: 0.7 }),
    );
    expect(feel).toBe('light, organic');
  });
});
