import JSZip from 'jszip';
import type { Moodboard } from '../types';
import { toJson } from './toJson';
import { toMarkdown } from './toMarkdown';

function dataUrlToUint8(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const arr = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
  return arr;
}

export async function toZip(mb: Moodboard, sourceBlobs: Map<string, Blob>): Promise<Blob> {
  const zip = new JSZip();
  zip.file('moodboard.md', toMarkdown(mb));
  zip.file('moodboard.json', toJson(mb));

  const images = zip.folder('images')!;
  for (const img of mb.images) {
    const source = sourceBlobs.get(img.filename);
    if (source) images.file(img.filename, source);
    images.file(img.edgeMapFilename, dataUrlToUint8(img.edgeMapDataUrl));
  }

  return await zip.generateAsync({ type: 'blob' });
}
