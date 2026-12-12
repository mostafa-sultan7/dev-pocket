import { useCallback } from 'react';

import { usePreference } from '@/hooks/usePreference';

const MAX_RECENT = 20;

export function useOnboardingDone() {
  return usePreference<boolean>('onboardingDone', false);
}

export function useFavorites() {
  const [ids, setIds, ready] = usePreference<string[]>('favorites', []);
  const toggle = useCallback((id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]), [ids, setIds]);
  return { ids, isFavorite: (id: string) => ids.includes(id), toggle, clear: () => setIds([]), ready };
}

export function useRecent() {
  const [ids, setIds, ready] = usePreference<string[]>('recent', []);
  const push = useCallback((id: string) => setIds([id, ...ids.filter((x) => x !== id)].slice(0, MAX_RECENT)), [ids, setIds]);
  return { ids, push, clear: () => setIds([]), ready };
}

export interface CodePrefs {
  fontSize: number;
  wrap: boolean;
  lineNumbers: boolean;
}

export function useCodePrefs() {
  return usePreference<CodePrefs>('codePrefs', { fontSize: 13, wrap: false, lineNumbers: true });
}
