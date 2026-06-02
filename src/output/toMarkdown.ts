import type { Moodboard } from '../types';

export function toMarkdown(mb: Moodboard): string {
  const lines: string[] = [];

  lines.push('# Moodboard', '');
  lines.push(`**Brief:** ${mb.brief}`, '');

  lines.push('## Vibe');
  const v = mb.vibe;
  lines.push(
    `${v.descriptors.join(', ')}. ${cap(v.tone)} tone with ${v.visual_density} visual density and ${shapePhrase(v.shape_language)}.`,
    '',
  );

  lines.push('## Palette');
  lines.push(`- **Primary:** \`${mb.palette.primary}\``);
  lines.push(`- **Secondary:** \`${mb.palette.secondary}\``);
  lines.push(`- **Accent:** \`${mb.palette.accent}\``);
  lines.push(`- **Background:** \`${mb.palette.background}\``);
  lines.push(`- **Text:** \`${mb.palette.text}\``);
  lines.push('');

  lines.push('## Source images', '');
  for (const img of mb.images) {
    const descText = img.description ?? '(no description)';
    lines.push(`### ${img.filename} — ${descText}`);
    const colorTicks = img.colors.map(c => `\`${c}\``).join(' ');
    lines.push(`${img.feel} feel · key colors ${colorTicks} · edge map: \`${img.edgeMapFilename}\``);
    lines.push('');
  }

  return lines.join('\n');
}

function cap(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

function shapePhrase(language: Moodboard['vibe']['shape_language']): string {
  switch (language) {
    case 'organic': return 'curved shape language';
    case 'geometric': return 'angular shape language';
    case 'mixed': return 'mixed shape language';
  }
}
