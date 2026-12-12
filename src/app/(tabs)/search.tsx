import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Card, Chip, ChipRow, Divider, EmptyState, Screen, SegmentedControl, TextField } from '@/components/ui';
import { getCategory, LANGUAGE_LABEL, LANGUAGES, TOPICS } from '@/features/content';
import { searchTopics, type SearchScope } from '@/features/search';
import { useTheme } from '@/theme/ThemeProvider';

const SUGGESTIONS = ['useEffect', 'rebase', 'LEFT JOIN', 'status code', 'flexbox', 'lookahead', 'Dockerfile', 'cache'];

export default function Search() {
  const { colors, spacing } = useTheme();
  const [q, setQ] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [language, setLanguage] = useState<string | null>(null);
  const hits = useMemo(() => searchTopics(TOPICS, q, { scope, language }), [q, scope, language]);

  return (
    <Screen>
      <TextField placeholder="Search topics, explanations and code" value={q} onChangeText={setQ} autoCorrect={false} autoCapitalize="none" accessibilityLabel="Search" returnKeyType="search" clearButtonMode="while-editing" />
      <SegmentedControl value={scope} onChange={setScope} options={[{ value: 'all', label: 'Everything' }, { value: 'titles', label: 'Titles' }, { value: 'code', label: 'Code' }]} />
      <ChipRow>
        <Chip label="All languages" selected={!language} onPress={() => setLanguage(null)} />
        {LANGUAGES.map((l) => (
          <Chip key={l} label={LANGUAGE_LABEL[l] ?? l} selected={language === l} onPress={() => setLanguage(language === l ? null : l)} />
        ))}
      </ChipRow>
      {!q.trim() ? (
        <>
          <AppText variant="label" tone="muted">
            Try
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {SUGGESTIONS.map((s) => (
              <Chip key={s} label={s} onPress={() => setQ(s)} />
            ))}
          </View>
        </>
      ) : hits.length === 0 ? (
        <EmptyState icon="search" title="No results" message="Try fewer words, another language filter, or search code instead." />
      ) : (
        <>
          <AppText variant="caption" tone="muted">
            {hits.length} result{hits.length === 1 ? '' : 's'}
          </AppText>
          <Card>
            {hits.map((h, i) => (
              <View key={h.topic.id}>
                {i ? <Divider /> : null}
                <Pressable onPress={() => router.push({ pathname: '/topic/[id]', params: { id: h.topic.id } })} accessibilityRole="button" accessibilityLabel={h.topic.title} style={({ pressed }) => ({ paddingVertical: 12, gap: 4, opacity: pressed ? 0.6 : 1 })}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <AppText variant="subheading" style={{ flex: 1 }}>
                      {h.topic.title}
                    </AppText>
                    <AppText variant="caption" color={getCategory(h.topic.categoryId)?.color}>
                      {getCategory(h.topic.categoryId)?.name}
                    </AppText>
                  </View>
                  <AppText variant={h.field === 'code' ? 'mono' : 'caption'} tone="muted" numberOfLines={2} style={h.field === 'code' ? { backgroundColor: colors.surfaceAlt, padding: 6, borderRadius: 6 } : undefined}>
                    {h.snippet}
                  </AppText>
                </Pressable>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
