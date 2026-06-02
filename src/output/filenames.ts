export function slugify(label: string): string {
  const s = label
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return s || 'image';
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export function sourceFilename(index: number, label: string | null, ext: string): string {
  const slug = label ? slugify(label) : 'image';
  return `${pad(index)}-${slug}.${ext}`;
}

export function edgeMapFilename(index: number, label: string | null): string {
  const slug = label ? slugify(label) : 'image';
  return `${pad(index)}-${slug}-edges.png`;
}
