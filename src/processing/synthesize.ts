import type { MoodboardVibe, RawFingerprint, ShapeCharacter } from '../types';

// Tuning thresholds — adjust here if classification feels off on real images.
const TEMP_WARM = 0.55;
const TEMP_COOL = 0.45;
const TONE_BUCKETS = [
  { max: 0.2, label: 'dark' },
  { max: 0.4, label: 'mid-dark' },
  { max: 0.6, label: 'mid' },
  { max: 0.75, label: 'mid-light' },
  { max: 1.01, label: 'light' },
];
const SAT_MUTED = 0.35;
const SAT_VIBRANT = 0.65;
const DENSITY_LOW = 0.35;
const DENSITY_HIGH = 0.65;
const SHAPE_ORGANIC = 0.6;
const SHAPE_GEOMETRIC = 0.6;

function avg(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function bucket(value: number, buckets: { max: number; label: string }[]): string {
  for (const b of buckets) if (value <= b.max) return b.label;
  return buckets[buckets.length - 1].label;
}

interface VibeInput {
  rawFingerprint: RawFingerprint;
  shape: ShapeCharacter;
}

export function synthesizeVibe(profiles: VibeInput[]): MoodboardVibe {
  const temp = avg(profiles.map(p => p.rawFingerprint.colorTemperature));
  const bright = avg(profiles.map(p => p.rawFingerprint.brightness));
  const sat = avg(profiles.map(p => p.rawFingerprint.saturation));
  const dens = avg(profiles.map(p => p.rawFingerprint.edgeDensity));
  const straight = avg(profiles.map(p => p.shape.straightRatio));
  const curve = avg(profiles.map(p => p.shape.curveRatio));

  const temperature: MoodboardVibe['temperature'] =
    temp > TEMP_WARM ? 'warm' : temp < TEMP_COOL ? 'cool' : 'neutral';

  const toneBrightness = bucket(bright, TONE_BUCKETS);
  const toneSaturation = sat < SAT_MUTED ? 'muted' : sat > SAT_VIBRANT ? 'vibrant' : 'balanced';
  const tone = `${toneBrightness}, ${toneSaturation}`;

  const visual_density: MoodboardVibe['visual_density'] =
    dens < DENSITY_LOW ? 'low' : dens > DENSITY_HIGH ? 'high' : 'moderate';

  const shape_language: MoodboardVibe['shape_language'] =
    curve > SHAPE_ORGANIC ? 'organic' : straight > SHAPE_GEOMETRIC ? 'geometric' : 'mixed';

  const descriptors: string[] = [];
  descriptors.push(temperature);
  descriptors.push(shape_language);
  if (toneSaturation !== 'balanced') descriptors.push(toneSaturation);
  if (visual_density === 'low') descriptors.push('minimal');
  if (visual_density === 'high') descriptors.push('busy');

  return { temperature, tone, shape_language, visual_density, descriptors };
}

export function describePerImageFeel(fingerprint: RawFingerprint, shape: ShapeCharacter): string {
  const brightnessWord = bucket(fingerprint.brightness, TONE_BUCKETS);
  const shapeWord =
    shape.curveRatio > SHAPE_ORGANIC ? 'organic' :
    shape.straightRatio > SHAPE_GEOMETRIC ? 'geometric' : 'mixed';
  return `${brightnessWord}, ${shapeWord}`;
}
