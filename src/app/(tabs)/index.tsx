import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import { TopicRow } from '@/components/TopicRow';
import { AppText, Card, Divider, FadeIn, Screen, SectionHeader, type IconName } from '@/components/ui';
import { CATEGORIES, getCategory, getTopic, topicOfTheDay, topicsIn, TOPICS } from '@/features/content';
import { useRecent } from '@/hooks/useLibrary';
import { todayKey } from '@/lib/date';
import { useTheme } from '@/theme/ThemeProvider';

export default function Home() {
  const { colors, radius, spacing } = useTheme();
  const recent = useRecent();
  const daily = topicOfTheDay(todayKey());
  const dailyCat = getCategory(daily.categoryId);
  const recentTopics = recent.ids.map(getTopic).filter((t): t is NonNullable<typeof t> => !!t).slice(0, 5);

  return (
    <Screen>
      <Pressable onPress={() => router.push('/(tabs)/search')} accessibilityRole="search" accessibilityLabel="Search topics" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border }}>
        <Ionicons name="search" size={18} color={colors.textSubtle} />
        <AppText tone="subtle">Search {TOPICS.length} topics, code and mistakes…</AppText>
      </Pressable>

      <FadeIn>
        <Card tone="primary" onPress={() => router.push({ pathname: '/topic/[id]', params: { id: daily.id } })} accessibilityLabel={`Topic of the day: ${daily.title}`}>
          <AppText variant="label" tone="onPrimary" style={{ opacity: 0.85 }}>
            Topic of the day · {dailyCat?.name}
          </AppText>
          <AppText variant="title" tone="onPrimary">
            {daily.title}
          </AppText>
          <AppText tone="onPrimary" numberOfLines={2} style={{ opacity: 0.9 }}>
            {daily.description}
          </AppText>
        </Card>
      </FadeIn>

      {recentTopics.length ? (
        <>
          <SectionHeader title="Continue reading" actionLabel="All" onAction={() => router.push('/(tabs)/favorites')} />
          <Card>
            {recentTopics.map((t, i) => (
              <View key={t.id}>
                {i ? <Divider /> : null}
                <TopicRow topic={t} />
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <SectionHeader title="Categories" actionLabel="All" onAction={() => router.push('/(tabs)/categories')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}
            accessibilityRole="button"
            accessibilityLabel={`${c.name}, ${topicsIn(c.id).length} topics`}
            style={({ pressed }) => ({ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.7 : 1 })}
          >
            <Ionicons name={c.icon as IconName} size={22} color={c.color} />
            <View style={{ flex: 1 }}>
              <AppText variant="label" numberOfLines={1}>
                {c.name}
              </AppText>
              <AppText variant="caption" tone="subtle">
                {topicsIn(c.id).length} topics
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
