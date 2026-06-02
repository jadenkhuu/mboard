import type { MoodboardPalette } from '../types';

const SAMPLE_STRIDE = 4;    // sample every Nth pixel for speed
const KMEANS_ITERATIONS = 8;

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function saturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

function samplePixels(imageData: ImageData): [number, number, number][] {
  const { data, width, height } = imageData;
  const out: [number, number, number][] = [];
  const total = width * height;
  for (let i = 0; i < total; i += SAMPLE_STRIDE) {
    const idx = i * 4;
    out.push([data[idx], data[idx + 1], data[idx + 2]]);
  }
  return out;
}

export function extractPalette(imageData: ImageData, k: number): string[] {
  const pixels = samplePixels(imageData);
  if (pixels.length === 0) return [];

  // Initialize centroids by picking k evenly-spaced pixels from the sample.
  const centroids: [number, number, number][] = [];
  for (let i = 0; i < k; i++) {
    centroids.push([...pixels[Math.floor((i * pixels.length) / k)]] as [number, number, number]);
  }

  const assignments = new Int32Array(pixels.length);

  for (let iter = 0; iter < KMEANS_ITERATIONS; iter++) {
    // assign
    for (let i = 0; i < pixels.length; i++) {
      const [r, g, b] = pixels[i];
      let best = 0, bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const [cr, cg, cb] = centroids[c];
        const d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
        if (d < bestDist) { bestDist = d; best = c; }
      }
      assignments[i] = best;
    }
    // update
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]); // r,g,b,count
    for (let i = 0; i < pixels.length; i++) {
      const c = assignments[i];
      sums[c][0] += pixels[i][0];
      sums[c][1] += pixels[i][1];
      sums[c][2] += pixels[i][2];
      sums[c][3]++;
    }
    for (let c = 0; c < k; c++) {
      if (sums[c][3] > 0) {
        centroids[c] = [sums[c][0] / sums[c][3], sums[c][1] / sums[c][3], sums[c][2] / sums[c][3]];
      }
    }
  }

  // Count cluster sizes, sort by frequency descending.
  const counts = new Array(k).fill(0);
  for (let i = 0; i < pixels.length; i++) counts[assignments[i]]++;
  const indexed = centroids.map((c, i) => ({ c, count: counts[i] }));
  indexed.sort((a, b) => b.count - a.count);

  return indexed.map(({ c }) => rgbToHex(c[0], c[1], c[2]));
}

export function assignRoles(all: string[]): MoodboardPalette {
  const rgb = all.map(hexToRgb);
  const lums = rgb.map(([r, g, b]) => luminance(r, g, b));
  const sats = rgb.map(([r, g, b]) => saturation(r, g, b));

  const lightestIdx = lums.indexOf(Math.max(...lums));
  const darkestIdx = lums.indexOf(Math.min(...lums));

  const background = all[lightestIdx];
  const text = all[darkestIdx];

  // Pick the most saturated non-bg/non-text as accent.
  let accentIdx = -1, accentSat = -1;
  for (let i = 0; i < all.length; i++) {
    if (i === lightestIdx || i === darkestIdx) continue;
    if (sats[i] > accentSat) { accentSat = sats[i]; accentIdx = i; }
  }

  // Remaining mid-tones become primary/secondary by frequency order
  // (extractPalette already returns frequency-sorted).
  const remaining = all
    .map((hex, i) => ({ hex, i }))
    .filter(({ i }) => i !== lightestIdx && i !== darkestIdx && i !== accentIdx);

  const primary = remaining[0]?.hex ?? all[darkestIdx];
  const secondary = remaining[1]?.hex ?? primary;
  const accent = accentIdx >= 0 ? all[accentIdx] : (remaining[2]?.hex ?? primary);

  return { primary, secondary, accent, background, text, all };
}
