import categoriesJson from '@/data/categories.json';
import css from '@/data/topics/css.json';
import designPatterns from '@/data/topics/design-patterns.json';
import docker from '@/data/topics/docker.json';
import git from '@/data/topics/git.json';
import http from '@/data/topics/http.json';
import javascript from '@/data/topics/javascript.json';
import linux from '@/data/topics/linux.json';
import reactNative from '@/data/topics/react-native.json';
import react from '@/data/topics/react.json';
import rest from '@/data/topics/rest.json';
import regex from '@/data/topics/regex.json';
import sql from '@/data/topics/sql.json';
import systemDesign from '@/data/topics/system-design.json';
import typescript from '@/data/topics/typescript.json';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  language: string;
  blurb: string;
}

export interface Topic {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  codeExample: string;
  language: string;
  output: string;
  commonMistakes: string[];
  relatedTopics: string[];
}

export const CATEGORIES: readonly Category[] = categoriesJson;

export const TOPICS: readonly Topic[] = [
  ...javascript, ...typescript, ...react, ...reactNative, ...git, ...linux, ...sql,
  ...http, ...rest, ...designPatterns, ...systemDesign, ...docker, ...css, ...regex,
];

const byId = new Map(TOPICS.map((t) => [t.id, t]));
const catById = new Map(CATEGORIES.map((c) => [c.id, c]));

export const getTopic = (id: string) => byId.get(id) ?? null;
export const getCategory = (id: string) => catById.get(id) ?? null;
export const topicsIn = (categoryId: string) => TOPICS.filter((t) => t.categoryId === categoryId);
export const relatedOf = (t: Topic) => t.relatedTopics.map((id) => byId.get(id)).filter((x): x is Topic => !!x);

/** Topic neighbours inside the same category, for next/previous navigation. */
export function neighbours(t: Topic): { prev: Topic | null; next: Topic | null } {
  const list = topicsIn(t.categoryId);
  const i = list.findIndex((x) => x.id === t.id);
  return { prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}

/** Deterministic "topic of the day" for a date key. */
export function topicOfTheDay(dateKey: string): Topic {
  let h = 0;
  for (const ch of dateKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TOPICS[h % TOPICS.length]!;
}

export const LANGUAGES = [...new Set(TOPICS.map((t) => t.language))].sort();

export const LANGUAGE_LABEL: Record<string, string> = {
  javascript: 'JavaScript', typescript: 'TypeScript', tsx: 'TSX', bash: 'Bash', sql: 'SQL', http: 'HTTP',
  text: 'Text', dockerfile: 'Dockerfile', yaml: 'YAML', css: 'CSS', regex: 'Regex',
};
