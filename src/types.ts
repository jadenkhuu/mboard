// Naming convention:
//   - camelCase fields are internal (in-memory shape, never serialized as-is)
//   - snake_case fields appear verbatim in moodboard.json output
// Serialization of Moodboard → JSON is handled explicitly in src/output/toJson.ts,
// which projects ImageProfile down to its public subset (omits rawFingerprint, shape, edgeMapDataUrl).

export interface ImageInput {
  id: string;                      // crypto.randomUUID()
  file: File;
  previewUrl: string;              // URL.createObjectURL — revoke on remove
  description: string | null;      // user-typed short description (free text)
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
  filename: string;                // NN-<slug>.<ext>
  description: string | null;      // verbatim from ImageInput.description
  edgeMapFilename: string;         // NN-<slug>-edges.png
  edgeMapDataUrl: string;          // PNG dataURL
  colors: string[];                // top 2-3 hex codes for this image
  feel: string;                    // e.g. "light, organic"
  rawFingerprint: RawFingerprint;  // internal, not serialized to output
  shape: ShapeCharacter;           // internal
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
