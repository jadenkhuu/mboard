import type { ImageInput, ImageProfile, Moodboard } from '../types';
import { PRESET_CATEGORY_DISPLAY } from '../types';
import { fileToCanvas, canvasToImageData } from './canvas';
import { extractPalette, assignRoles } from './palette';
import { computeFingerprint } from './fingerprint';
import { computeShapeCharacter } from './shapeCharacter';
import { edgeMapToDataUrl } from './edgeMap';
import { synthesizeVibe, describePerImageFeel } from './synthesize';
import { sourceFilename, edgeMapFilename } from '../output/filenames';

const COLORS_PER_IMAGE = 5;
const MAX_CANDIDATE_COLORS = 12;

function extOf(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase();
  if (fromName && /^(png|jpg|jpeg|webp)$/.test(fromName)) {
    return fromName === 'jpeg' ? 'jpg' : fromName;
  }
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/jpeg') return 'jpg';
  if (file.type === 'image/webp') return 'webp';
  return 'png';
}

export interface ProcessedImagesResult {
  profiles: ImageProfile[];
  sourceBlobs: Map<string, Blob>;
  failures: { input: ImageInput; error: string }[];
  candidateColors: string[];   // deduped union of per-image palettes
}

// Phase 1: image-by-image processing. Stops short of building the final
// Moodboard so the user can review the candidate color palette first.
export async function processImages(inputs: ImageInput[]): Promise<ProcessedImagesResult> {
  const profiles: ImageProfile[] = [];
  const sourceBlobs = new Map<string, Blob>();
  const failures: ProcessedImagesResult['failures'] = [];

  let usableIndex = 1;
  for (const input of inputs) {
    try {
      const canvas = await fileToCanvas(input.file);
      const imageData = canvasToImageData(canvas);
      const palette = extractPalette(imageData, COLORS_PER_IMAGE);
      const fingerprint = computeFingerprint(imageData);
      const shape = computeShapeCharacter(imageData);
      const edgeUrl = edgeMapToDataUrl(imageData);

      const ext = extOf(input.file);
      // Slug prefers a free-text description, falls back to the category display name, then 'image'.
      const slugSource = input.description ?? (input.category ? PRESET_CATEGORY_DISPLAY[input.category] : null);
      const filename = sourceFilename(usableIndex, slugSource, ext);
      const edgeName = edgeMapFilename(usableIndex, slugSource);

      profiles.push({
        filename,
        category: input.category,
        description: input.description,
        edgeMapFilename: edgeName,
        edgeMapDataUrl: edgeUrl,
        colors: palette,
        feel: describePerImageFeel(fingerprint, shape),
        rawFingerprint: fingerprint,
        shape,
      });
      sourceBlobs.set(filename, input.file);
      usableIndex++;
    } catch (err) {
      failures.push({ input, error: err instanceof Error ? err.message : String(err) });
    }
  }

  if (profiles.length === 0) {
    throw new Error('No images could be processed.');
  }

  const candidateColors = dedupePalette(
    profiles.flatMap(p => p.colors),
    MAX_CANDIDATE_COLORS,
  );

  return { profiles, sourceBlobs, failures, candidateColors };
}

// Phase 2: build the final Moodboard from the user-curated palette.
// `selectedColors` are the colors the user kept; they become palette.all
// and feed assignRoles. Per-image `colors` arrays are filtered to the
// selected set so output reflects only what the user wants.
export function finalizeMoodboard(
  profiles: ImageProfile[],
  brief: string,
  selectedColors: string[],
): Moodboard {
  const selectedSet = new Set(selectedColors);
  const filteredProfiles: ImageProfile[] = profiles.map(p => ({
    ...p,
    colors: p.colors.filter(c => selectedSet.has(c)),
  }));

  const palette = assignRoles(selectedColors);
  const vibe = synthesizeVibe(filteredProfiles);

  return {
    version: '1',
    generated_at: new Date().toISOString(),
    brief,
    palette,
    vibe,
    images: filteredProfiles,
  };
}

function dedupePalette(hexes: string[], n: number): string[] {
  const out: string[] = [];
  for (const hex of hexes) {
    if (!out.some(existing => colorDistance(existing, hex) < 28)) {
      out.push(hex);
    }
    if (out.length >= n) break;
  }
  // Pad with the originals if we ended up with fewer than n.
  for (const hex of hexes) {
    if (out.length >= n) break;
    if (!out.includes(hex)) out.push(hex);
  }
  return out.slice(0, n);
}

function colorDistance(a: string, b: string): number {
  const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
  return Math.hypot(ar - br, ag - bg, ab - bb);
}
