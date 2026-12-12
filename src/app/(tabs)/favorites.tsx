import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { TopicRow } from '@/components/TopicRow';
import { Button, Card, Divider, EmptyState, Screen, SegmentedControl } from '@/components/ui';
import { getTopic } from '@/features/content';
import { useFavorites, useRecent } from '@/hooks/useLibrary';
import { confirmDestructive } from '@/lib/confirm';

export default function Favorites() {
  const fav = useFavorites();
  const recent = useRecent();
  const [tab, setTab] = useState<'favorites' | 'recent'>('favorites');
  const ids = tab === 'favorites' ? fav.ids : recent.ids;
  const topics = ids.map(getTopic).filter((t): t is NonNullable<typeof t> => !!t);

  return (
    <Screen>
      <SegmentedControl value={tab} onChange={setTab} options={[{ value: 'favorites', label: `Bookmarks (${fav.ids.length})` }, { value: 'recent', label: 'Recently viewed' }]} />
      {topics.length === 0 ? (
        <EmptyState
          icon={tab === 'favorites' ? 'bookmark-outline' : 'time-outline'}
          title={tab === 'favorites' ? 'No bookmarks yet' : 'Nothing viewed yet'}
          message={tab === 'favorites' ? 'Tap the bookmark icon on any topic to save it here.' : 'Topics you open will show up here.'}
          actionLabel="Browse categories"
          onAction={() => router.push('/(tabs)/categories')}
        />
      ) : (
        <>
          <Card>
            {topics.map((t, i) => (
              <View key={t.id}>
                {i ? <Divider /> : null}
                <TopicRow topic={t} />
              </View>
            ))}
          </Card>
          <Button
            title={tab === 'favorites' ? 'Remove all bookmarks' : 'Clear history'}
            variant="ghost"
            icon="trash-outline"
            onPress={async () => {
              if (await confirmDestructive(tab === 'favorites' ? 'Remove all bookmarks?' : 'Clear history?', 'This only affects this device.', 'Clear')) {
                if (tab === 'favorites') fav.clear();
                else recent.clear();
              }
            }}
          />
        </>
      )}
    </Screen>
  );
}
