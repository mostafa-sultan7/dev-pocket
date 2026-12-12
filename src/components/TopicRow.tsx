import { router } from 'expo-router';
import React from 'react';

import { IconCircle, ListRow, type IconName } from '@/components/ui';
import { getCategory, type Topic } from '@/features/content';

export function TopicRow({ topic, subtitle }: { topic: Topic; subtitle?: string }) {
  const c = getCategory(topic.categoryId);
  return (
    <ListRow
      title={topic.title}
      subtitle={subtitle ?? c?.name}
      leading={<IconCircle icon={(c?.icon ?? 'code') as IconName} color={c?.color ?? '#888'} size={36} />}
      chevron
      onPress={() => router.push({ pathname: '/topic/[id]', params: { id: topic.id } })}
    />
  );
}
