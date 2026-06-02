import type { ImageInput, ImageProfile, Moodboard } from '../types';
import { PRESET_CATEGORY_DISPLAY } from '../types';
import { fileToCanvas, canvasToImageData } from './canvas';
import { extractPalette, assignRoles } from './palette';
import { computeFingerprint } from './fingerprint';
import { computeShapeCharacter } from './shapeCharacter';
import { edgeMapToDataUrl } from './edgeMap';
import { synthesizeVibe, describePerImageFeel } from './synthesize';
import { sourceFilename, edgeMapFilename } from '../output/filenames';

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

export interface PipelineResult {
  moodboard: Moodboard;
  sourceBlobs: Map<string, Blob>; // filename -> original file blob
  failures: { input: ImageInput; error: string }[];
}

export async function runPipeline(inputs: ImageInput[], brief: string): Promise<PipelineResult> {
  const profiles: ImageProfile[] = [];
  const sourceBlobs = new Map<string, Blob>();
  const failures: PipelineResult['failures'] = [];

  let usableIndex = 1;
  for (const input of inputs) {
    try {
      const canvas = await fileToCanvas(input.file);
      const imageData = canvasToImageData(canvas);
      const palette = extractPalette(imageData, 5);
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
        colors: palette.slice(0, 3),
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

  // Merge palette: combine top colors from each image, dedupe by similarity, take top 5.
  const merged = dedupePalette(profiles.flatMap(p => p.colors), 5);
  const palette = assignRoles(merged);
  const vibe = synthesizeVibe(profiles);

  const moodboard: Moodboard = {
    version: '1',
    generated_at: new Date().toISOString(),
    brief,
    palette,
    vibe,
    images: profiles,
  };

  return { moodboard, sourceBlobs, failures };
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
