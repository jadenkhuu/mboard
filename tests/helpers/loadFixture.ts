import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

export interface LoadedFixture {
  width: number;
  height: number;
  imageData: ImageData;
}

export function loadFixture(name: string): LoadedFixture {
  const buf = readFileSync(join('tests/fixtures', `${name}.png`));
  const png = PNG.sync.read(buf);
  const data = new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.byteLength);
  const imageData = { data, width: png.width, height: png.height, colorSpace: 'srgb' } as ImageData;
  return { width: png.width, height: png.height, imageData };
}
