import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { Card, Divider, IconCircle, ListRow, Screen, type IconName } from '@/components/ui';
import { CATEGORIES, topicsIn } from '@/features/content';

export default function Categories() {
  return (
    <Screen>
      <Card>
        {CATEGORIES.map((c, i) => (
          <View key={c.id}>
            {i ? <Divider /> : null}
            <ListRow
              title={c.name}
              subtitle={`${c.blurb} · ${topicsIn(c.id).length} topics`}
              leading={<IconCircle icon={c.icon as IconName} color={c.color} />}
              chevron
              onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
