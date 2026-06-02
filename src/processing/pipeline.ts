import type { ColorCandidate, ImageInput, ImageProfile, Moodboard } from '../types';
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
  candidateColors: ColorCandidate[];   // deduped union of per-image palettes, each linked to its source images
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

  // Per-image colors are already sorted by cluster size (most prominent first).
  // Walking the flattened list in image-then-prominence order means the first
  // unique color from image 1 wins over duplicates from later images, which
  // gives a sensible prominence ordering without per-color weighting.
  const candidateColors = buildCandidates(profiles);

  return { profiles, sourceBlobs, failures, candidateColors };
}

// Phase 2: build the final Moodboard from the user-curated palette.
// `selectedCandidates` are the candidate colors the user kept; their
// representative hexes become palette.all and feed assignRoles. Per-image
// `colors` arrays are filtered to the underlying source hexes that belong
// to selected candidates (so near-duplicates in per-image extractions stay
// linked to the right candidate).
export function finalizeMoodboard(
  profiles: ImageProfile[],
  brief: string,
  selectedCandidates: ColorCandidate[],
): Moodboard {
  const keptPerImageHexes = new Set<string>();
  for (const cand of selectedCandidates) {
    for (const src of cand.sources) keptPerImageHexes.add(src.actualHex);
  }

  const filteredProfiles: ImageProfile[] = profiles.map(p => ({
    ...p,
    colors: p.colors.filter(c => keptPerImageHexes.has(c)),
  }));

  const palette = assignRoles(selectedCandidates.map(c => c.hex));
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

// Walk every per-image color in prominence order and either start a new
// candidate or attach to an existing one (within DEDUPE_DISTANCE). The
// first representative wins; later near-duplicates are recorded as
// additional sources of the same candidate so the UI can show the user
// which images each color came from.
function buildCandidates(profiles: ImageProfile[]): ColorCandidate[] {
  const out: ColorCandidate[] = [];
  for (const profile of profiles) {
    for (const hex of profile.colors) {
      const match = out.find(c => colorDistance(c.hex, hex) < DEDUPE_DISTANCE);
      if (match) {
        match.sources.push({ filename: profile.filename, actualHex: hex });
      } else {
        out.push({ hex, sources: [{ filename: profile.filename, actualHex: hex }] });
      }
    }
  }
  return out;
}

function colorDistance(a: string, b: string): number {
  const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
  return Math.hypot(ar - br, ag - bg, ab - bb);
}
