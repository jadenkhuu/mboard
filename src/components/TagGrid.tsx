import type { ImageInput, ImageProfile, PresetCategory } from '../types';
import { PRESET_CATEGORY_DISPLAY } from '../types';

export interface TagGridRow {
  input: ImageInput;
  profile: ImageProfile;     // contains the extracted per-image colors
}

interface Props {
  rows: TagGridRow[];
  selectedHexes: Set<string>;
  onUpdate(id: string, patch: Partial<Pick<ImageInput, 'category' | 'description'>>): void;
  onToggleColor(hex: string): void;
  onRemove(id: string): void;
}

const PRESET_KEYS: PresetCategory[] = [
  'brand-logo', 'color-palette-source', 'typography-sample', 'design-style-reference',
  'subject-product-photo', 'layout-reference', 'texture-pattern', 'inspiration-general-vibe',
];

const PLACEHOLDERS = [
  'e.g. Primary brand logo, navy wordmark on cream',
  'e.g. Hero photography reference — moody product shot',
  'e.g. Layout I like — card-based grid, generous spacing',
  'e.g. Color palette source — sunset over ocean',
  'e.g. Typography sample — bold serif headline style',
  'e.g. Texture/pattern reference for backgrounds',
];

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 140;
}

export default function TagGrid({ rows, selectedHexes, onUpdate, onToggleColor, onRemove }: Props) {
  return (
    <ul className="space-y-3">
      {rows.map((row, idx) => (
        <li
          key={row.input.id}
          className="flex flex-col sm:flex-row items-start gap-3 bg-white border border-border rounded-xl p-3"
        >
          <div className="relative w-full sm:w-32 aspect-square sm:aspect-auto sm:h-32 rounded-lg overflow-hidden bg-border flex-shrink-0">
            <img src={row.input.previewUrl} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(row.input.id)}
              aria-label="Remove image"
              className="absolute top-1 right-1 bg-ink/80 text-paper rounded-full w-6 h-6 text-xs leading-none hover:bg-ink"
            >✕</button>
          </div>

          <div className="flex-1 min-w-0 w-full space-y-2.5">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-inkLabel block mb-1">
                Category <span className="text-inkMuted normal-case tracking-normal font-normal">(optional)</span>
              </label>
              <select
                value={row.input.category ?? ''}
                onChange={e => {
                  const v = e.target.value;
                  onUpdate(row.input.id, { category: v === '' ? null : (v as PresetCategory) });
                }}
                className="w-full bg-paper border border-border rounded-lg px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accentTo/40"
              >
                <option value="">— No category —</option>
                {PRESET_KEYS.map(k => (
                  <option key={k} value={k}>{PRESET_CATEGORY_DISPLAY[k]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-inkLabel block mb-1">
                Description <span className="text-inkMuted normal-case tracking-normal font-normal">(optional)</span>
              </label>
              <textarea
                value={row.input.description ?? ''}
                onChange={e => onUpdate(row.input.id, { description: e.target.value || null })}
                placeholder={PLACEHOLDERS[idx % PLACEHOLDERS.length]}
                rows={2}
                className="w-full bg-paper border border-border rounded-lg px-3 py-2 text-xs text-ink placeholder:text-inkMuted/70 resize-none focus:outline-none focus:ring-2 focus:ring-accentTo/40"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-inkLabel block mb-1">
                Colors <span className="text-inkMuted normal-case tracking-normal font-normal">(click to drop)</span>
              </label>
              <div className="flex gap-1.5">
                {row.profile.colors.map(hex => {
                  const isSelected = selectedHexes.has(hex);
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onToggleColor(hex)}
                      aria-pressed={isSelected}
                      title={hex}
                      className={`relative flex-1 h-10 rounded-lg text-[9px] font-mono flex items-end justify-center pb-1 transition ${
                        isSelected
                          ? 'hover:opacity-90'
                          : 'opacity-30 grayscale border border-dashed border-inkMuted/60'
                      }`}
                      style={{
                        background: hex,
                        color: isLight(hex) ? '#2a2118' : '#fef9f3',
                      }}
                    >
                      {!isSelected && (
                        <span
                          className="absolute top-0.5 right-0.5 bg-paper text-ink rounded-full w-3.5 h-3.5 text-[9px] leading-none flex items-center justify-center"
                          aria-hidden
                        >✕</span>
                      )}
                      {hex.replace('#', '')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
