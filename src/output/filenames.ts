const MAX_SLUG_WORDS = 5;

export function slugify(text: string): string {
  const s = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return s || 'image';
}

// Derive a short kebab slug from a description by taking the first N words.
// Used so filenames stay short even when the user writes a sentence.
export function descriptionToSlug(description: string | null): string {
  if (!description) return 'image';
  const firstWords = description.trim().split(/\s+/).slice(0, MAX_SLUG_WORDS).join(' ');
  return slugify(firstWords);
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export function sourceFilename(index: number, description: string | null, ext: string): string {
  return `${pad(index)}-${descriptionToSlug(description)}.${ext}`;
}

export function edgeMapFilename(index: number, description: string | null): string {
  return `${pad(index)}-${descriptionToSlug(description)}-edges.png`;
}
