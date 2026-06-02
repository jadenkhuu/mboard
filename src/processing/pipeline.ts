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
const DEDUPE_DISTANCE = 28;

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
}

// Phase 1: image-by-image processing. Stops short of building the final
// Moodboard so the user can review and curate the per-image palettes first.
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
        inputId: input.id,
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

  return { profiles, sourceBlobs, failures };
}

// Phase 2: build the final Moodboard from the user's category, description,
// and color choices captured in step 2.
//
// `latestInputs` are passed back in so we apply any edits the user made to
// category/description after processing (the original profiles snapshot
// those at processing time).
//
// `selectedHexes` is the set of per-image extracted hex strings the user kept
// in the per-image swatch toggles. We filter every profile's `colors` array
// to this set, then build the unified palette by deduping across all kept
// colors in image-then-prominence order.
export function finalizeMoodboard(
  profiles: ImageProfile[],
  latestInputs: ImageInput[],
  brief: string,
  selectedHexes: Set<string>,
): Moodboard {
  const inputsById = new Map(latestInputs.map(i => [i.id, i]));

  const filteredProfiles: ImageProfile[] = profiles.map(p => {
    const latest = inputsById.get(p.inputId);
    return {
      ...p,
      category: latest?.category ?? p.category,
      description: latest?.description ?? p.description,
      colors: p.colors.filter(c => selectedHexes.has(c)),
    };
  });

  const dedupedRepresentatives = dedupeHexes(filteredProfiles.flatMap(p => p.colors));
  const palette = assignRoles(dedupedRepresentatives);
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

// Walk in order, keeping each color that isn't close to one already kept.
// Preserves prominence order (caller passes the flattened image-then-color list).
function dedupeHexes(hexes: string[]): string[] {
  const out: string[] = [];
  for (const hex of hexes) {
    if (!out.some(existing => colorDistance(existing, hex) < DEDUPE_DISTANCE)) {
      out.push(hex);
    }
  }
  return out;
}

function colorDistance(a: string, b: string): number {
  const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
  return Math.hypot(ar - br, ag - bg, ab - bb);
}
