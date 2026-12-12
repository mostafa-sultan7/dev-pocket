import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { TopicRow } from '@/components/TopicRow';
import { AppText, Card, Divider, EmptyState, IconCircle, Screen, type IconName } from '@/components/ui';
import { getCategory, topicsIn } from '@/features/content';
import { useFavorites } from '@/hooks/useLibrary';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = getCategory(id);
  const fav = useFavorites();
  if (!c) return <Screen><EmptyState icon="alert-circle-outline" title="Category not found" actionLabel="Back" onAction={() => router.back()} /></Screen>;
  const topics = topicsIn(c.id);
  return (
    <>
      <Stack.Screen options={{ title: c.name }} />
      <Screen>
        <Card>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <IconCircle icon={c.icon as IconName} color={c.color} size={52} />
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{c.name}</AppText>
              <AppText tone="muted">{c.blurb}</AppText>
            </View>
          </View>
        </Card>
        <Card>
          {topics.map((t, i) => (
            <View key={t.id}>
              {i ? <Divider /> : null}
              <TopicRow topic={t} subtitle={`${fav.isFavorite(t.id) ? '★ ' : ''}${t.description.split('. ')[0]}`} />
            </View>
          ))}
        </Card>
      </Screen>
    </>
  );
}
