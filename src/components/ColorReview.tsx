import { useMemo } from 'react';
import type { ColorCandidate } from '../types';

interface Props {
  candidates: ColorCandidate[];
  sourceBlobs: Map<string, Blob>;
  selected: Set<string>;
  onToggle(hex: string): void;
  onAll(): void;
  onNone(): void;
}

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 140;
}

const MAX_THUMBS_SHOWN = 4;

export default function ColorReview({ candidates, sourceBlobs, selected, onToggle, onAll, onNone }: Props) {
  // Build object URLs once per source set.
  const blobUrls = useMemo(() => {
    const m = new Map<string, string>();
    for (const [filename, blob] of sourceBlobs) {
      m.set(filename, URL.createObjectURL(blob));
    }
    return m;
  }, [sourceBlobs]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[10px] text-inkMuted">
        <button type="button" onClick={onAll} className="underline hover:text-ink">Select all</button>
        <span>·</span>
        <button type="button" onClick={onNone} className="underline hover:text-ink">Select none</button>
        <span className="ml-auto">{selected.size} of {candidates.length} kept</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {candidates.map(cand => {
          const isSelected = selected.has(cand.hex);
          const uniqueFilenames = Array.from(new Set(cand.sources.map(s => s.filename)));
          const thumbsToShow = uniqueFilenames.slice(0, MAX_THUMBS_SHOWN);
          const extra = uniqueFilenames.length - thumbsToShow.length;

          return (
            <div
              key={cand.hex}
              className={`rounded-xl border ${isSelected ? 'border-border' : 'border-dashed border-inkMuted/40 opacity-60'} bg-white overflow-hidden`}
            >
              <button
                type="button"
                onClick={() => onToggle(cand.hex)}
                aria-pressed={isSelected}
                className="relative w-full h-20 text-[10px] font-mono transition flex items-end justify-center pb-2 hover:opacity-90"
                style={{
                  background: cand.hex,
                  color: isLight(cand.hex) ? '#2a2118' : '#fef9f3',
                }}
              >
                {!isSelected && (
                  <span
                    className="absolute top-1 right-1 bg-paper text-ink rounded-full w-5 h-5 text-[10px] leading-none flex items-center justify-center"
                    aria-hidden
                  >✕</span>
                )}
                {cand.hex}
              </button>
              <div className="flex items-center gap-1 px-2 py-1.5 bg-paper">
                {thumbsToShow.map(filename => (
                  <div
                    key={filename}
                    className="w-6 h-6 rounded bg-border overflow-hidden flex-shrink-0"
                    title={filename}
                  >
                    {blobUrls.get(filename) && (
                      <img src={blobUrls.get(filename)!} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
                {extra > 0 && (
                  <span className="text-[9px] text-inkMuted ml-1">+{extra}</span>
                )}
                <span className="ml-auto text-[9px] text-inkMuted">
                  {uniqueFilenames.length === 1 ? '1 image' : `${uniqueFilenames.length} images`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
