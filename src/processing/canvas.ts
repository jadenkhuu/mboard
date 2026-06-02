const MAX_LONG_SIDE = 2000;

export async function fileToImageBitmap(file: File): Promise<ImageBitmap> {
  return await createImageBitmap(file);
}

export function bitmapToCanvas(bitmap: ImageBitmap): HTMLCanvasElement {
  let { width, height } = bitmap;
  const longSide = Math.max(width, height);
  if (longSide > MAX_LONG_SIDE) {
    const scale = MAX_LONG_SIDE / longSide;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

export function canvasToImageData(canvas: HTMLCanvasElement): ImageData {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await fileToImageBitmap(file);
  const canvas = bitmapToCanvas(bitmap);
  bitmap.close();
  return canvas;
}
