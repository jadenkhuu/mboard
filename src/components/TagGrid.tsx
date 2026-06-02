import type { ImageInput, PresetCategory } from '../types';
import { PRESET_CATEGORY_DISPLAY } from '../types';

interface Props {
  images: ImageInput[];
  onUpdate(id: string, patch: Partial<Pick<ImageInput, 'category' | 'description'>>): void;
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

export default function TagGrid({ images, onUpdate, onRemove }: Props) {
  return (
    <ul className="space-y-3">
      {images.map((img, idx) => (
        <li key={img.id} className="flex items-start gap-3 bg-white border border-border rounded-xl p-3">
          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-border flex-shrink-0">
            <img src={img.previewUrl} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(img.id)}
              aria-label="Remove image"
              className="absolute top-1 right-1 bg-ink/80 text-paper rounded-full w-5 h-5 text-[10px] leading-none hover:bg-ink"
            >✕</button>
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-inkLabel block mb-1">
                Category (optional)
              </label>
              <select
                value={img.category ?? ''}
                onChange={e => {
                  const v = e.target.value;
                  onUpdate(img.id, { category: v === '' ? null : (v as PresetCategory) });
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
                Description (optional)
              </label>
              <textarea
                value={img.description ?? ''}
                onChange={e => onUpdate(img.id, { description: e.target.value || null })}
                placeholder={PLACEHOLDERS[idx % PLACEHOLDERS.length]}
                rows={2}
                className="w-full bg-paper border border-border rounded-lg px-3 py-2 text-xs text-ink placeholder:text-inkMuted/70 resize-none focus:outline-none focus:ring-2 focus:ring-accentTo/40"
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
