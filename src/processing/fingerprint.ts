import type { RawFingerprint } from '../types';

const SAMPLE_STRIDE = 4;

export function computeFingerprint(imageData: ImageData): RawFingerprint {
  const { data, width, height } = imageData;

  let lumSum = 0, lumSqSum = 0, satSum = 0;
  let warmSum = 0, count = 0;

  for (let i = 0; i < width * height; i += SAMPLE_STRIDE) {
    const idx = i * 4;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    lumSum += lum;
    lumSqSum += lum * lum;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    satSum += max === 0 ? 0 : (max - min) / max;
    // Temperature: warm if r > b, cool if b > r. Map to 0..1 where 0.5 is neutral.
    warmSum += (r - b) / 255;
    count++;
  }

  const brightness = lumSum / count;
  const variance = (lumSqSum / count) - brightness * brightness;
  const contrast = Math.min(1, Math.sqrt(Math.max(0, variance)) * 2);
  const saturation = satSum / count;
  const colorTemperature = Math.min(1, Math.max(0, 0.5 + (warmSum / count) * 0.5));

  // Edge density: check horizontal and vertical differences.
  let edgeSum = 0, edgeCount = 0;

  // Sample horizontal differences (left-right)
  for (let y = 0; y < height; y += 2) {
    for (let x = 2; x < width; x += 2) {
      const i0 = (y * width + x) * 4;
      const i1 = (y * width + x - 1) * 4;
      const d = Math.abs(data[i0] - data[i1]) + Math.abs(data[i0 + 1] - data[i1 + 1]) + Math.abs(data[i0 + 2] - data[i1 + 2]);
      edgeSum += d / (255 * 3);
      edgeCount++;
    }
  }

  // Sample vertical differences (top-bottom)
  for (let y = 2; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const i0 = (y * width + x) * 4;
      const i1 = ((y - 1) * width + x) * 4;
      const d = Math.abs(data[i0] - data[i1]) + Math.abs(data[i0 + 1] - data[i1 + 1]) + Math.abs(data[i0 + 2] - data[i1 + 2]);
      edgeSum += d / (255 * 3);
      edgeCount++;
    }
  }

  const edgeDensity = Math.min(1, (edgeSum / edgeCount) * 3);

  // Complexity proxy: combine edge density and contrast.
  const complexity = Math.min(1, edgeDensity * 0.7 + contrast * 0.3);

  return { brightness, contrast, saturation, colorTemperature, edgeDensity, complexity };
}
