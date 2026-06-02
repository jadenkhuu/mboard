import { useCallback, useMemo, useState } from 'react';
import DropZone, { type RejectedFile } from './components/DropZone';
import BriefInput from './components/BriefInput';
import TagGrid, { type TagGridRow } from './components/TagGrid';
import ResultPreview from './components/ResultPreview';
import Button from './components/ui/Button';
import type { ImageInput, ImageProfile, Moodboard } from './types';
import { processImages, finalizeMoodboard } from './processing/pipeline';

type Step = 'drop' | 'processing' | 'tag' | 'result';

const MIN_SELECTED_COLORS = 2;

interface ProcessedState {
  profiles: ImageProfile[];
  sourceBlobs: Map<string, Blob>;
  failures: number;
}

interface ResultState {
  moodboard: Moodboard;
  sourceBlobs: Map<string, Blob>;
  failures: number;
}

export default function App() {
  const [step, setStep] = useState<Step>('drop');
  const [images, setImages] = useState<ImageInput[]>([]);
  const [brief, setBrief] = useState('');
  const [rejected, setRejected] = useState<RejectedFile[]>([]);
  const [processed, setProcessed] = useState<ProcessedState | null>(null);
  const [selectedHexes, setSelectedHexes] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<ResultState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addImages = useCallback((files: File[]) => {
    setImages(prev => [
      ...prev,
      ...files.map(file => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        category: null,
        description: null,
      })),
    ]);
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages(prev => {
      const target = prev.find(i => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  }, []);

  const updateImage = useCallback((id: string, patch: Partial<ImageInput>) => {
    setImages(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
  }, []);

  const toggleColor = useCallback((hex: string) => {
    setSelectedHexes(prev => {
      const next = new Set(prev);
      if (next.has(hex)) next.delete(hex);
      else next.add(hex);
      return next;
    });
  }, []);

  // Rows for step 2: pair each surviving profile with its still-mutable input.
  const tagRows = useMemo<TagGridRow[]>(() => {
    if (!processed) return [];
    const byId = new Map(images.map(i => [i.id, i]));
    return processed.profiles
      .map(p => {
        const input = byId.get(p.inputId);
        return input ? { input, profile: p } : null;
      })
      .filter((r): r is TagGridRow => r !== null);
  }, [processed, images]);

  async function processAndAdvance() {
    setStep('processing');
    setError(null);
    try {
      const { profiles, sourceBlobs, failures } = await processImages(images);
      setProcessed({ profiles, sourceBlobs, failures: failures.length });
      // Default to all per-image colors selected.
      const allHexes = new Set<string>();
      for (const p of profiles) for (const c of p.colors) allHexes.add(c);
      setSelectedHexes(allHexes);
      setStep('tag');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep('drop');
    }
  }

  function generate() {
    if (!processed) return;
    const moodboard = finalizeMoodboard(processed.profiles, images, brief.trim(), selectedHexes);
    setResult({
      moodboard,
      sourceBlobs: processed.sourceBlobs,
      failures: processed.failures,
    });
    setStep('result');
  }

  function restart() {
    images.forEach(i => URL.revokeObjectURL(i.previewUrl));
    setImages([]);
    setBrief('');
    setRejected([]);
    setProcessed(null);
    setSelectedHexes(new Set());
    setResult(null);
    setError(null);
    setStep('drop');
  }

  const stepNumber =
    step === 'drop' ? '1' :
    step === 'tag' ? '2' :
    step === 'result' ? '3' :
    /* processing */ '…';

  const canContinueFromDrop = images.length > 0;
  const enoughColorsSelected = selectedHexes.size >= MIN_SELECTED_COLORS;

  return (
    <main className="min-h-screen flex items-start sm:items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl">
        <header className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accentFrom to-accentTo flex items-center justify-center text-white">◐</div>
          <div>
            <div className="text-sm font-semibold">mboard</div>
            <div className="text-xs text-inkMuted">moodboards for AI</div>
          </div>
          <div className="ml-auto text-xs text-inkMuted font-mono">
            step {stepNumber}/3
          </div>
        </header>

        {step === 'drop' && (
          <section className="bg-paper rounded-2xl shadow-soft border border-border p-6 md:p-8 space-y-5">
            {images.length === 0 && (
              <p className="text-xs text-inkMuted">
                Drop a handful of brand assets or inspiration images. mboard extracts the palette, vibe, and structure into a bundle ready for a design AI.
              </p>
            )}
            <DropZone
              onAccepted={files => { addImages(files); setRejected([]); }}
              onRejected={items => setRejected(items)}
              currentCount={images.length}
            />
            {images.length > 0 && (
              <div>
                <p className="text-xs text-inkMuted mb-2">{images.length} image{images.length === 1 ? '' : 's'} added</p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {images.map(img => (
                    <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden bg-border group">
                      <img src={img.previewUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        aria-label="Remove image"
                        className="absolute top-1 right-1 bg-ink/80 text-paper rounded-full w-6 h-6 text-xs leading-none hover:bg-ink opacity-0 group-hover:opacity-100 transition-opacity"
                      >✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {rejected.length > 0 && (
              <ul className="text-xs text-accentTo space-y-1">
                {rejected.map((r, i) => (
                  <li key={i}>• {r.file.name}: {r.reason}</li>
                ))}
              </ul>
            )}
            <BriefInput value={brief} onChange={setBrief} />
            {error && <p className="text-xs text-accentTo">⚠ {error}</p>}
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-inkMuted">
                {images.length === 0 ? 'Add at least one image to continue.' : 'Ready to continue.'}
              </p>
              <Button onClick={processAndAdvance} disabled={!canContinueFromDrop}>Continue →</Button>
            </div>
          </section>
        )}

        {step === 'processing' && (
          <section className="bg-paper rounded-2xl shadow-soft border border-border p-10 text-center">
            <div className="text-2xl mb-2">◐</div>
            <p className="text-sm">Reading colors, edges, and shapes…</p>
          </section>
        )}

        {step === 'tag' && processed && (
          <section className="bg-paper rounded-2xl shadow-soft border border-border p-6 md:p-8 space-y-5">
            <div>
              <h2 className="text-base font-semibold">Tag, describe, and curate colors</h2>
              <p className="text-xs text-inkMuted">
                All optional. Click any color swatch to drop it from the palette — the AI uses what you keep across all images.
              </p>
            </div>
            <TagGrid
              rows={tagRows}
              selectedHexes={selectedHexes}
              onUpdate={updateImage}
              onToggleColor={toggleColor}
              onRemove={removeImage}
            />
            <div className="flex items-center justify-between gap-3">
              <button onClick={() => setStep('drop')} className="text-xs text-inkMuted hover:text-ink">← Back</button>
              <div className="flex items-center gap-3">
                <p className="text-xs text-inkMuted">
                  {!enoughColorsSelected
                    ? `Keep at least ${MIN_SELECTED_COLORS} colors.`
                    : `${selectedHexes.size} colors kept.`}
                </p>
                <Button onClick={generate} disabled={!enoughColorsSelected}>Generate moodboard →</Button>
              </div>
            </div>
          </section>
        )}

        {step === 'result' && result && (
          <ResultPreview
            moodboard={result.moodboard}
            sourceBlobs={result.sourceBlobs}
            failures={result.failures}
            onBack={() => setStep('tag')}
            onRestart={restart}
          />
        )}
      </div>
    </main>
  );
}
