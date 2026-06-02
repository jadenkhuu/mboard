import { useCallback, useRef, useState } from 'react';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp'];
const SOFT_MAX_BYTES = 10 * 1024 * 1024;
const HARD_MAX_BYTES = 25 * 1024 * 1024;
const HARD_MAX_COUNT = 20;

export interface RejectedFile {
  file: File;
  reason: string;
}

interface Props {
  onAccepted(files: File[]): void;
  onRejected(rejections: RejectedFile[]): void;
  currentCount: number;
}

export default function DropZone({ onAccepted, onRejected, currentCount }: Props) {
  const [hover, setHover] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = useCallback((files: File[]) => {
    const accepted: File[] = [];
    const rejected: RejectedFile[] = [];
    for (const file of files) {
      if (!ACCEPTED.includes(file.type)) {
        rejected.push({ file, reason: 'Format not supported (use PNG, JPG, or WebP)' });
        continue;
      }
      if (file.size > HARD_MAX_BYTES) {
        rejected.push({ file, reason: 'File too large (max 25 MB)' });
        continue;
      }
      if (currentCount + accepted.length >= HARD_MAX_COUNT) {
        rejected.push({ file, reason: 'Image limit reached (max 20)' });
        continue;
      }
      accepted.push(file);
    }
    return { accepted, rejected };
  }, [currentCount]);

  const handle = useCallback((files: File[]) => {
    const { accepted, rejected } = validate(files);
    if (accepted.length) onAccepted(accepted);
    if (rejected.length) onRejected(rejected);
    // Warn (don't reject) on large-but-allowed files
    const warnings = accepted
      .filter(f => f.size > SOFT_MAX_BYTES)
      .map(f => ({ file: f, reason: 'Large file — may slow processing' }));
    if (warnings.length) onRejected(warnings);
  }, [validate, onAccepted, onRejected]);

  return (
    <div
      onDragOver={e => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={e => {
        e.preventDefault();
        setHover(false);
        handle(Array.from(e.dataTransfer.files));
      }}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-2xl px-6 py-10 text-center cursor-pointer transition
        ${hover ? 'border-ink bg-accentFrom/10' : 'border-ghostBorder bg-accentFrom/5 hover:bg-accentFrom/10'}`}
    >
      <div className="text-3xl mb-2">⤓</div>
      <div className="text-sm font-semibold">Drop images here</div>
      <div className="text-xs text-inkMuted mt-1">PNG · JPG · WebP — up to 20</div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={e => {
          if (e.target.files) handle(Array.from(e.target.files));
          e.target.value = '';
        }}
      />
    </div>
  );
}
