import { useMemo } from 'react';
import { saveAs } from 'file-saver';
import Button from './ui/Button';
import type { Moodboard } from '../types';
import { PRESET_CATEGORY_DISPLAY } from '../types';
import { toMarkdown } from '../output/toMarkdown';
import { toJson } from '../output/toJson';
import { toZip } from '../output/toZip';

interface Props {
  moodboard: Moodboard;
  sourceBlobs: Map<string, Blob>;
  failures: number;
  onBack(): void;
  onRestart(): void;
}

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 140;
}

export default function ResultPreview({ moodboard, sourceBlobs, failures, onBack, onRestart }: Props) {
  const title = moodboard.brief.length > 60 ? moodboard.brief.slice(0, 60) + '…' : moodboard.brief;

  // Object URLs for the thumbnails. We deliberately don't pair this with a
  // revoke-on-cleanup effect: under React 18 StrictMode the cleanup fires
  // between the double-mount and kills the cached URLs before the second
  // mount can use them, leaving <img> with dead src values. URLs are
  // reclaimed when the document unloads, which is fine for this tool.
  const imageUrls = useMemo(() => {
    const m = new Map<string, string>();
    for (const [filename, blob] of sourceBlobs) {
      m.set(filename, URL.createObjectURL(blob));
    }
    return m;
  }, [sourceBlobs]);

  return (
    <div className="bg-paper rounded-2xl shadow-soft border border-border p-6 md:p-8 max-w-3xl w-full">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-xs text-inkMuted mb-1">moodboard.md · ready</div>
          <h2 className="text-xl font-semibold leading-tight">{title}</h2>
          <p className="text-xs text-inkMuted mt-1">
            {moodboard.images.length} image{moodboard.images.length === 1 ? '' : 's'} · {moodboard.palette.all.length} colors
            {failures > 0 && ` · ${failures} skipped`}
          </p>
        </div>
        <button onClick={onBack} className="text-xs text-inkMuted hover:text-ink">← Edit labels</button>
      </div>

      <section className="mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-inkLabel mb-3">Sources</h3>
        <ul className="space-y-2">
          {moodboard.images.map(img => {
            const url = imageUrls.get(img.filename) ?? '';
            return (
              <li key={img.filename} className="flex items-start gap-3 bg-white border border-border rounded-xl p-2">
                <div className="w-14 h-14 rounded-lg bg-border overflow-hidden flex-shrink-0">
                  {url && <img src={url} alt={img.description ?? ''} className="w-full h-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  {img.category && (
                    <span className="inline-block text-[10px] font-medium bg-border text-inkLabel rounded-full px-2 py-0.5 mb-1">
                      {PRESET_CATEGORY_DISPLAY[img.category]}
                    </span>
                  )}
                  <div className="text-xs text-ink leading-snug">
                    {img.description ?? (!img.category && <span className="text-inkMuted italic">No description</span>)}
                  </div>
                  <div className="text-xs text-inkMuted mt-0.5">{img.feel} feel</div>
                </div>
                <div className="flex gap-1 flex-shrink-0 pt-1">
                  {img.colors.map(c => (
                    <div key={c} className="w-4 h-4 rounded" style={{ background: c }} title={c} />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-inkLabel mb-3">Palette</h3>
        <div className="flex gap-1.5">
          {moodboard.palette.all.map(hex => (
            <div
              key={hex}
              className="flex-1 rounded-xl py-3 text-[10px] font-mono text-center"
              style={{ background: hex, color: isLight(hex) ? '#2a2118' : '#fef9f3' }}
            >
              {hex}
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6 bg-white rounded-xl p-4 border border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-inkLabel mb-2">Vibe</h3>
        <p className="text-sm text-ink">
          {capitalize(moodboard.vibe.descriptors.join(', '))}. {capitalize(moodboard.vibe.tone)} tone with {moodboard.vibe.visual_density} visual density and {shapePhrase(moodboard.vibe.shape_language)}.
        </p>
      </section>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          onClick={async () => {
            const blob = await toZip(moodboard, sourceBlobs);
            saveAs(blob, 'moodboard.zip');
          }}
        >Download .zip</Button>
        <Button
          variant="ghost"
          onClick={() => navigator.clipboard.writeText(toMarkdown(moodboard))}
        >Copy markdown</Button>
        <Button
          variant="ghost"
          onClick={() => navigator.clipboard.writeText(toJson(moodboard))}
        >Copy JSON</Button>
        <Button variant="ghost" onClick={onRestart} className="sm:ml-auto">New moodboard</Button>
      </div>
    </div>
  );
}

function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

function shapePhrase(language: Moodboard['vibe']['shape_language']): string {
  return language === 'organic' ? 'curved shape language'
    : language === 'geometric' ? 'angular shape language'
    : 'mixed shape language';
}
