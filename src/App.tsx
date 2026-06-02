import { useCallback, useState } from 'react';
import DropZone, { type RejectedFile } from './components/DropZone';
import BriefInput, { BRIEF_MIN_LENGTH } from './components/BriefInput';
import TagGrid from './components/TagGrid';
import ResultPreview from './components/ResultPreview';
import Button from './components/ui/Button';
import type { ImageInput, Moodboard } from './types';
import { runPipeline } from './processing/pipeline';

type Step = 'drop' | 'tag' | 'processing' | 'result';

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

  const canContinueFromDrop = images.length > 0 && brief.trim().length >= BRIEF_MIN_LENGTH;

  async function generate() {
    setStep('processing');
    setError(null);
    try {
      const { moodboard, sourceBlobs, failures } = await runPipeline(images, brief.trim());
      setResult({ moodboard, sourceBlobs, failures: failures.length });
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep('tag');
    }
  }

  function restart() {
    images.forEach(i => URL.revokeObjectURL(i.previewUrl));
    setImages([]);
    setBrief('');
    setRejected([]);
    setResult(null);
    setError(null);
    setStep('drop');
  }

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
            step {step === 'drop' ? '1' : step === 'tag' ? '2' : '3'}/3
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
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-inkMuted">{images.length} image{images.length === 1 ? '' : 's'} added</p>
                </div>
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
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-inkMuted">
                {images.length === 0
                  ? 'Add at least one image to continue.'
                  : brief.trim().length < BRIEF_MIN_LENGTH
                  ? `Write a brief (${BRIEF_MIN_LENGTH - brief.trim().length} more character${BRIEF_MIN_LENGTH - brief.trim().length === 1 ? '' : 's'}) to continue.`
                  : 'Ready to continue.'}
              </p>
              <Button onClick={() => setStep('tag')} disabled={!canContinueFromDrop}>Continue →</Button>
            </div>
          </section>
        )}

        {step === 'tag' && (
          <section className="bg-paper rounded-2xl shadow-soft border border-border p-6 md:p-8 space-y-5">
            <div>
              <h2 className="text-base font-semibold">Tag and describe your images</h2>
              <p className="text-xs text-inkMuted">Both fields are optional. Category gives the AI a quick structured signal; description adds context in your own words.</p>
            </div>
            <TagGrid images={images} onUpdate={updateImage} onRemove={removeImage} />
            {error && <p className="text-xs text-accentTo">⚠ {error}</p>}
            <div className="flex justify-between">
              <button onClick={() => setStep('drop')} className="text-xs text-inkMuted hover:text-ink">← Back</button>
              <Button onClick={generate} disabled={images.length === 0}>Generate moodboard →</Button>
            </div>
          </section>
        )}

        {step === 'processing' && (
          <section className="bg-paper rounded-2xl shadow-soft border border-border p-10 text-center">
            <div className="text-2xl mb-2">◐</div>
            <p className="text-sm">Reading colors, edges, and shapes…</p>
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
