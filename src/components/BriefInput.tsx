interface Props {
  value: string;
  onChange(next: string): void;
}

export default function BriefInput({ value, onChange }: Props) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-inkLabel mb-2 block">
        Brief <span className="text-inkMuted normal-case tracking-normal font-normal">(optional)</span>
      </label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="What are you designing? Anything about the brand, audience, vibe, or constraints the AI should know."
        rows={3}
        className="w-full bg-white border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkMuted resize-none focus:outline-none focus:ring-2 focus:ring-accentTo/40"
      />
    </div>
  );
}
