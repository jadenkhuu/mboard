interface Props {
  candidates: string[];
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

export default function ColorReview({ candidates, selected, onToggle, onAll, onNone }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[10px] text-inkMuted">
        <button
          type="button"
          onClick={onAll}
          className="underline hover:text-ink"
        >Select all</button>
        <span>·</span>
        <button
          type="button"
          onClick={onNone}
          className="underline hover:text-ink"
        >Select none</button>
        <span className="ml-auto">{selected.size} of {candidates.length} kept</span>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {candidates.map(hex => {
          const isSelected = selected.has(hex);
          return (
            <button
              key={hex}
              type="button"
              onClick={() => onToggle(hex)}
              aria-pressed={isSelected}
              className={`relative h-20 rounded-xl text-[10px] font-mono transition flex items-end justify-center pb-2 ${
                isSelected
                  ? 'ring-2 ring-ink/0 hover:ring-ink/30'
                  : 'opacity-30 grayscale border-2 border-dashed border-inkMuted/60'
              }`}
              style={{
                background: hex,
                color: isLight(hex) ? '#2a2118' : '#fef9f3',
              }}
            >
              {!isSelected && (
                <span
                  className="absolute top-1 right-1 bg-paper text-ink rounded-full w-5 h-5 text-[10px] leading-none flex items-center justify-center"
                  aria-hidden
                >✕</span>
              )}
              {hex}
            </button>
          );
        })}
      </div>
    </div>
  );
}
