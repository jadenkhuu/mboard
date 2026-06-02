import type { Moodboard } from '../types';

export function toJson(mb: Moodboard): string {
  const out = {
    version: mb.version,
    generated_at: mb.generated_at,
    brief: mb.brief,
    palette: mb.palette,
    vibe: mb.vibe,
    images: mb.images.map(img => ({
      filename: img.filename,
      category: img.category,
      description: img.description,
      edge_map: img.edgeMapFilename,
      colors: img.colors,
      feel: img.feel,
    })),
  };
  return JSON.stringify(out, null, 2);
}
