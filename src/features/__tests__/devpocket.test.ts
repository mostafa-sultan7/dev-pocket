import { CATEGORIES, getTopic, LANGUAGES, neighbours, relatedOf, TOPICS, topicOfTheDay, topicsIn } from '../content';
import { tokenize, toLines } from '../highlight';
import { searchTopics } from '../search';

describe('content integrity', () => {
  it('has unique topic ids and valid categories', () => {
    const ids = TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cats = new Set(CATEGORIES.map((c) => c.id));
    for (const t of TOPICS) expect(cats.has(t.categoryId)).toBe(true);
  });
  it('covers every category with at least three topics', () => {
    for (const c of CATEGORIES) expect(topicsIn(c.id).length).toBeGreaterThanOrEqual(3);
    expect(CATEGORIES).toHaveLength(14);
  });
  it('only references related topics that exist (and never itself)', () => {
    for (const t of TOPICS) {
      for (const r of t.relatedTopics) {
        expect(getTopic(r)).not.toBeNull();
        expect(r).not.toBe(t.id);
      }
      expect(relatedOf(t)).toHaveLength(t.relatedTopics.length);
    }
  });
  it('has complete fields', () => {
    for (const t of TOPICS) {
      expect(t.title.length).toBeGreaterThan(2);
      expect(t.description.length).toBeGreaterThan(60);
      expect(t.codeExample.length).toBeGreaterThan(10);
      expect(t.output.length).toBeGreaterThan(0);
      expect(t.commonMistakes.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('navigates within a category', () => {
    const list = topicsIn('git');
    expect(neighbours(list[0]!).prev).toBeNull();
    expect(neighbours(list[0]!).next?.id).toBe(list[1]!.id);
  });
  it('picks a stable topic of the day', () => {
    expect(topicOfTheDay('2025-06-01').id).toBe(topicOfTheDay('2025-06-01').id);
    expect(LANGUAGES).toContain('sql');
  });
});

describe('search', () => {
  it('ranks title matches first', () => {
    const hits = searchTopics(TOPICS, 'useEffect');
    expect(hits[0]!.topic.id).toBe('react-useeffect');
  });
  it('requires every term and supports code search', () => {
    expect(searchTopics(TOPICS, 'force-with-lease')[0]!.topic.categoryId).toBe('git');
    expect(searchTopics(TOPICS, 'zzzz nothing')).toEqual([]);
  });
  it('filters by language and scope', () => {
    const sqlOnly = searchTopics(TOPICS, 'index', { language: 'sql' });
    expect(sqlOnly.every((h) => h.topic.language === 'sql')).toBe(true);
    const titles = searchTopics(TOPICS, 'clearInterval', { scope: 'titles' });
    expect(titles).toEqual([]);
    expect(searchTopics(TOPICS, 'clearInterval', { scope: 'code' })[0]!.field).toBe('code');
  });
  it('is case and accent insensitive', () => {
    expect(searchTopics(TOPICS, 'FLEXBOX').length).toBeGreaterThan(0);
  });
});

describe('highlighter', () => {
  const roundTrip = (code: string, lang: string) => tokenize(code, lang).map((t) => t.text).join('');
  it('never loses text', () => {
    for (const t of TOPICS) expect(roundTrip(t.codeExample, t.language)).toBe(t.codeExample);
  });
  it('classifies common tokens', () => {
    const toks = tokenize("const x = 42; // hi\nfoo('a')", 'javascript');
    expect(toks.find((t) => t.text === 'const')?.type).toBe('keyword');
    expect(toks.find((t) => t.text === '42')?.type).toBe('number');
    expect(toks.find((t) => t.text === '// hi')?.type).toBe('comment');
    expect(toks.find((t) => t.text === 'foo')?.type).toBe('function');
    expect(toks.find((t) => t.text === "'a'")?.type).toBe('string');
    expect(tokenize('SELECT * FROM t -- c', 'sql').filter((t) => t.type === 'keyword').map((t) => t.text)).toEqual(['SELECT', 'FROM']);
    expect(tokenize('git add . # stage', 'bash').at(-1)).toEqual({ type: 'comment', text: '# stage' });
  });
  it('splits into lines', () => {
    expect(toLines(tokenize('a\nb', 'text'))).toHaveLength(2);
  });
});
