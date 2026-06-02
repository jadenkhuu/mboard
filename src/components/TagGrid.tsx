import { useState } from 'react';
import type { ImageInput, PresetLabel } from '../types';
import { PRESET_LABEL_DISPLAY } from '../types';

interface Props {
  images: ImageInput[];
  onUpdate(id: string, patch: Partial<Pick<ImageInput, 'label' | 'labelKey' | 'labelSource'>>): void;
  onRemove(id: string): void;
}

const PRESET_KEYS: PresetLabel[] = [
  'brand-logo', 'color-palette-source', 'typography-sample', 'design-style-reference',
  'subject-product-photo', 'layout-reference', 'texture-pattern', 'inspiration-general-vibe',
];

export default function TagGrid({ images, onUpdate, onRemove }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {images.map(img => (
        <TagCard key={img.id} image={img} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
    </div>
  );
}

function TagCard({ image, onUpdate, onRemove }: { image: ImageInput; onUpdate: Props['onUpdate']; onRemove: Props['onRemove'] }) {
  const [custom, setCustom] = useState(image.labelSource === 'custom' ? image.label ?? '' : '');
  const [mode, setMode] = useState<'preset' | 'custom' | 'none'>(image.labelSource);

  return (
    <div className="bg-white border border-border rounded-xl p-3">
      <div className="relative">
        <img src={image.previewUrl} alt="" className="w-full aspect-square object-cover rounded-lg" />
        <button
          onClick={() => onRemove(image.id)}
          aria-label="Remove image"
          className="absolute top-1 right-1 bg-ink/80 text-paper rounded-full w-6 h-6 text-xs hover:bg-ink"
        >✕</button>
      </div>
      <div className="mt-3 space-y-2">
        <select
          value={mode === 'preset' ? (image.labelKey ?? '') : mode}
          onChange={e => {
            const v = e.target.value;
            if (v === 'none') {
              setMode('none');
              onUpdate(image.id, { label: null, labelKey: null, labelSource: 'none' });
            } else if (v === 'custom') {
              setMode('custom');
              onUpdate(image.id, { label: custom || null, labelKey: null, labelSource: 'custom' });
            } else {
              setMode('preset');
              const key = v as PresetLabel;
              onUpdate(image.id, { label: PRESET_LABEL_DISPLAY[key], labelKey: key, labelSource: 'preset' });
            }
          }}
          className="w-full text-xs bg-border rounded-full px-3 py-1.5 text-inkLabel focus:outline-none"
        >
          <option value="none">— No label —</option>
          {PRESET_KEYS.map(k => (
            <option key={k} value={k}>{PRESET_LABEL_DISPLAY[k]}</option>
          ))}
          <option value="custom">Custom…</option>
        </select>
        {mode === 'custom' && (
          <input
            value={custom}
            onChange={e => {
              setCustom(e.target.value);
              onUpdate(image.id, { label: e.target.value || null, labelKey: null, labelSource: 'custom' });
            }}
            placeholder="Your label"
            className="w-full text-xs bg-white border border-border rounded-full px-3 py-1.5 text-ink placeholder:text-inkMuted focus:outline-none focus:ring-1 focus:ring-accentTo/40"
          />
        )}
      </div>
    </div>
  );
}
