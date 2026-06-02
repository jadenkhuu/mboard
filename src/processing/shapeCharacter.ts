import type { ShapeCharacter } from '../types';

// Heuristic: measure directional anisotropy of gradients.
// Geometric (axis-aligned edges) => strong anisotropy => high straightRatio.
// Organic (radial/diffuse edges) => isotropic (equal in all directions) => low straightRatio.
//
// Anisotropy is measured as:
//   - axisAnisotropy = max(dx, dy) / min(dx, dy)  [imbalance between horizontal and vertical]
//   - diagAnisotropy = max(dDiag1, dDiag2) / min(dDiag1, dDiag2)  [imbalance between two diagonals]
//   - straightRatio = anisotropy_score / (anisotropy_score + isotropy_penalty)
//
// This captures the key difference: geometric has edges in one preferred direction,
// organic has edges equally in all directions.

export function computeShapeCharacter(imageData: ImageData): ShapeCharacter {
  const { data, width, height } = imageData;
  let dxSum = 0, dySum = 0, dDiag1Sum = 0, dDiag2Sum = 0;

  function lumAt(x: number, y: number): number {
    const i = (y * width + x) * 4;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const c = lumAt(x, y);
      const dx = Math.abs(lumAt(x + 1, y) - c);
      const dy = Math.abs(lumAt(x, y + 1) - c);
      const dDiag1 = Math.abs(lumAt(x + 1, y + 1) - c);
      const dDiag2 = Math.abs(lumAt(x + 1, y - 1) - c);
      dxSum += dx;
      dySum += dy;
      dDiag1Sum += dDiag1;
      dDiag2Sum += dDiag2;
    }
  }

  // Compute anisotropy: how much does one direction dominate?
  // High anisotropy => straight/geometric. Low anisotropy => curved/organic.
  const maxAxis = Math.max(dxSum, dySum);
  const minAxis = Math.min(dxSum, dySum);
  const axisAnisotropy = maxAxis / (minAxis + 1); // avoid divide by zero

  const maxDiag = Math.max(dDiag1Sum, dDiag2Sum);
  const minDiag = Math.min(dDiag1Sum, dDiag2Sum);
  const diagAnisotropy = maxDiag / (minDiag + 1);

  const totalAnisotropy = axisAnisotropy + diagAnisotropy;
  const straightRatio = Math.min(1, totalAnisotropy / (totalAnisotropy + 2));

  return { straightRatio, curveRatio: 1 - straightRatio };
}
