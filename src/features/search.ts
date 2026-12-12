import type { Topic } from './content';

export type SearchScope = 'all' | 'titles' | 'code';

export interface SearchHit {
  topic: Topic;
  score: number;
  /** Where the best match was found. */
  field: 'title' | 'description' | 'code' | 'mistakes';
  snippet: string;
}

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

function snippetAround(text: string, index: number, length: number, radius = 40): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + length + radius);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).replace(/\s+/g, ' ').trim()}${end < text.length ? '…' : ''}`;
}

/**
 * Searches titles, explanations, code and common mistakes. Every query term
 * must appear somewhere in the topic; titles weigh most. Results are sorted
 * by score, then title.
 */
export function searchTopics(topics: readonly Topic[], query: string, opts: { scope?: SearchScope; language?: string | null } = {}): SearchHit[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scope = opts.scope ?? 'all';
  const hits: SearchHit[] = [];
  for (const t of topics) {
    if (opts.language && t.language !== opts.language) continue;
    const fields = {
      title: normalize(t.title),
      description: scope === 'all' ? normalize(t.description) : '',
      code: scope !== 'titles' ? normalize(t.codeExample) : '',
      mistakes: scope === 'all' ? normalize(t.commonMistakes.join(' ')) : '',
    };
    let score = 0;
    let best: { field: SearchHit['field']; index: number; weight: number; term: string } | null = null;
    let allFound = true;
    for (const term of terms) {
      let found = false;
      for (const [field, weight] of [['title', 10], ['code', 4], ['description', 3], ['mistakes', 1]] as const) {
        const hay = fields[field];
        if (!hay) continue;
        const idx = hay.indexOf(term);
        if (idx === -1) continue;
        found = true;
        score += weight + (field === 'title' && (idx === 0 || hay[idx - 1] === ' ') ? 5 : 0);
        if (!best || weight > best.weight) best = { field, index: idx, weight, term };
      }
      if (!found) {
        allFound = false;
        break;
      }
    }
    if (!allFound || !best) continue;
    const source = best.field === 'title' ? t.description : best.field === 'description' ? t.description : best.field === 'code' ? t.codeExample : t.commonMistakes.join(' ');
    const idx = best.field === 'title' ? 0 : Math.max(0, normalize(source).indexOf(best.term));
    hits.push({ topic: t, score, field: best.field, snippet: snippetAround(source, idx, best.term.length) });
  }
  return hits.sort((a, b) => b.score - a.score || a.topic.title.localeCompare(b.topic.title));
}
