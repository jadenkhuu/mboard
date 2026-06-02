const KX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
const KY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

export function computeEdgeImageData(src: ImageData): ImageData {
  const { width: w, height: h, data } = src;
  const out = new Uint8ClampedArray(w * h * 4);

  function lumAt(x: number, y: number): number {
    const i = (y * w + x) * 4;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let gx = 0, gy = 0;
      if (x > 0 && x < w - 1 && y > 0 && y < h - 1) {
        let k = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const v = lumAt(x + dx, y + dy);
            gx += KX[k] * v;
            gy += KY[k] * v;
            k++;
          }
        }
      }
      const mag = Math.min(255, Math.hypot(gx, gy));
      const idx = (y * w + x) * 4;
      out[idx] = mag;
      out[idx + 1] = mag;
      out[idx + 2] = mag;
      out[idx + 3] = 255;
    }
  }

  return { data: out, width: w, height: h, colorSpace: 'srgb' } as ImageData;
}

export function edgeMapToDataUrl(src: ImageData): string {
  const edges = computeEdgeImageData(src);
  const canvas = document.createElement('canvas');
  canvas.width = edges.width;
  canvas.height = edges.height;
  const ctx = canvas.getContext('2d')!;
  // putImageData in a real browser requires an actual ImageData instance, not
  // the plain {data,width,height,colorSpace} struct that computeEdgeImageData
  // returns (which jsdom tolerates). Wrap the bytes in a real ImageData here.
  const real = new ImageData(edges.data, edges.width, edges.height);
  ctx.putImageData(real, 0, 0);
  return canvas.toDataURL('image/png');
}
