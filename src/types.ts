// Naming convention:
//   - camelCase fields are internal (in-memory shape, never serialized as-is)
//   - snake_case fields appear verbatim in moodboard.json output
// Serialization of Moodboard → JSON is handled explicitly in src/output/toJson.ts,
// which projects ImageProfile down to its public subset (omits rawFingerprint, shape, edgeMapDataUrl).

export type PresetCategory =
  | 'brand-logo'
  | 'color-palette-source'
  | 'typography-sample'
  | 'design-style-reference'
  | 'subject-product-photo'
  | 'layout-reference'
  | 'texture-pattern'
  | 'inspiration-general-vibe';

export const PRESET_CATEGORY_DISPLAY: Record<PresetCategory, string> = {
  'brand-logo': 'Brand logo',
  'color-palette-source': 'Color palette source',
  'typography-sample': 'Typography sample',
  'design-style-reference': 'Design style reference',
  'subject-product-photo': 'Subject / product photo',
  'layout-reference': 'Layout reference',
  'texture-pattern': 'Texture / pattern',
  'inspiration-general-vibe': 'Inspiration / general vibe',
};

export interface ImageInput {
  id: string;                          // crypto.randomUUID()
  file: File;
  previewUrl: string;                  // URL.createObjectURL — revoke on remove
  category: PresetCategory | null;     // optional preset tag
  description: string | null;          // optional free-text short description
}

export interface RawFingerprint {
  brightness: number;       // 0..1
  contrast: number;         // 0..1
  saturation: number;       // 0..1
  colorTemperature: number; // 0..1 (0 = cool, 1 = warm)
  edgeDensity: number;      // 0..1
  complexity: number;       // 0..1
}

export interface ShapeCharacter {
  straightRatio: number;    // 0..1
  curveRatio: number;       // 0..1
}

export interface ImageProfile {
  filename: string;                    // NN-<slug>.<ext>
  category: PresetCategory | null;     // verbatim from ImageInput.category
  description: string | null;          // verbatim from ImageInput.description
  edgeMapFilename: string;             // NN-<slug>-edges.png
  edgeMapDataUrl: string;              // PNG dataURL
  colors: string[];                    // top 2-3 hex codes for this image
  feel: string;                        // e.g. "light, organic"
  rawFingerprint: RawFingerprint;      // internal, not serialized to output
  shape: ShapeCharacter;               // internal
}

// A candidate color shown in the review step, paired with the images it came from.
export interface ColorCandidate {
  hex: string;                              // representative hex (first occurrence wins after dedupe)
  sources: Array<{
    filename: string;                       // matches ImageProfile.filename / sourceBlobs key
    actualHex: string;                      // the per-image extracted hex (close but maybe not identical)
  }>;
}

export interface MoodboardPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  all: string[];
}

export interface MoodboardVibe {
  temperature: 'warm' | 'cool' | 'neutral';
  tone: string;                    // e.g. "light, muted"
  shape_language: 'organic' | 'geometric' | 'mixed';
  visual_density: 'low' | 'moderate' | 'high';
  descriptors: string[];
}

export interface Moodboard {
  version: '1';
  generated_at: string;            // ISO timestamp
  brief: string;
  palette: MoodboardPalette;
  vibe: MoodboardVibe;
  images: ImageProfile[];
}
