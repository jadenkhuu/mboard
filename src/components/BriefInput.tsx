const MIN_LENGTH = 10;

interface Props {
  value: string;
  onChange(next: string): void;
}

export default function BriefInput({ value, onChange }: Props) {
  const tooShort = value.length > 0 && value.length < MIN_LENGTH;
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-inkLabel mb-2 block">Brief</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Modern coffee shop, premium feel, mobile-first…"
        rows={3}
        className="w-full bg-white border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkMuted resize-none focus:outline-none focus:ring-2 focus:ring-accentTo/40"
      />
      {tooShort && (
        <p className="text-xs text-accentTo mt-1">Add a few more words ({MIN_LENGTH - value.length} to go).</p>
      )}
    </div>
  );
}

export const BRIEF_MIN_LENGTH = MIN_LENGTH;
