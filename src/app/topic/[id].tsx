import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import { Share, View } from 'react-native';

import { CodeBlock, OutputBlock } from '@/components/CodeBlock';
import { TopicRow } from '@/components/TopicRow';
import { AppText, Badge, Button, Card, Divider, EmptyState, IconButton, Row, Screen, SectionHeader } from '@/components/ui';
import { getCategory, getTopic, LANGUAGE_LABEL, neighbours, relatedOf } from '@/features/content';
import { useFavorites, useRecent } from '@/hooks/useLibrary';
import { useTheme } from '@/theme/ThemeProvider';

export default function TopicScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = getTopic(id);
  const fav = useFavorites();
  const recent = useRecent();

  useEffect(() => {
    if (t && recent.ready && recent.ids[0] !== t.id) recent.push(t.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t?.id, recent.ready]);

  if (!t) return <Screen><EmptyState icon="alert-circle-outline" title="Topic not found" actionLabel="Back" onAction={() => router.back()} /></Screen>;
  const c = getCategory(t.categoryId);
  const { prev, next } = neighbours(t);
  const isFav = fav.isFavorite(t.id);

  return (
    <>
      <Stack.Screen
        options={{
          title: c?.name ?? '',
          headerRight: () => (
            <View style={{ flexDirection: 'row' }}>
              <IconButton icon="share-outline" accessibilityLabel="Share topic" onPress={() => void Share.share({ message: `${t.title}\n\n${t.description}\n\n${t.codeExample}` })} />
              <IconButton icon={isFav ? 'bookmark' : 'bookmark-outline'} color={isFav ? colors.primary : undefined} accessibilityLabel={isFav ? 'Remove bookmark' : 'Bookmark topic'} onPress={() => fav.toggle(t.id)} />
            </View>
          ),
        }}
      />
      <Screen>
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Badge label={c?.name ?? ''} />
            <Badge label={LANGUAGE_LABEL[t.language] ?? t.language} tone="muted" />
          </View>
          <AppText variant="title" accessibilityRole="header">
            {t.title}
          </AppText>
        </View>
        <AppText style={{ lineHeight: 24 }}>{t.description}</AppText>

        <SectionHeader title="Example" />
        <CodeBlock code={t.codeExample} language={t.language} />

        <SectionHeader title="Expected output" />
        <OutputBlock text={t.output} />

        <SectionHeader title="Common mistakes" />
        <Card>
          <View style={{ gap: 12 }}>
            {t.commonMistakes.map((m) => (
              <View key={m} style={{ flexDirection: 'row', gap: 10 }}>
                <Ionicons name="warning" size={18} color={colors.warning} style={{ marginTop: 2 }} />
                <AppText style={{ flex: 1 }}>{m}</AppText>
              </View>
            ))}
          </View>
        </Card>

        {t.relatedTopics.length ? (
          <>
            <SectionHeader title="Related topics" />
            <Card>
              {relatedOf(t).map((r, i) => (
                <View key={r.id}>
                  {i ? <Divider /> : null}
                  <TopicRow topic={r} />
                </View>
              ))}
            </Card>
          </>
        ) : null}

        <Row>
          <Button title="Previous" variant="ghost" icon="chevron-back" style={{ flex: 1 }} disabled={!prev} onPress={() => prev && router.replace({ pathname: '/topic/[id]', params: { id: prev.id } })} />
          <Button title="Next" variant="ghost" icon="chevron-forward" style={{ flex: 1 }} disabled={!next} onPress={() => next && router.replace({ pathname: '/topic/[id]', params: { id: next.id } })} />
        </Row>
      </Screen>
    </>
  );
}
