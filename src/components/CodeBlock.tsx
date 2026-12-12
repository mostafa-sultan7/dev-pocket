import * as Clipboard from 'expo-clipboard';
import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { LANGUAGE_LABEL } from '@/features/content';
import { tokenize, toLines, type TokenType } from '@/features/highlight';
import { useCodePrefs } from '@/hooks/useLibrary';
import { useTheme } from '@/theme/ThemeProvider';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

/** Editor-like colours that work on the always-dark code surface. */
const COLORS: Record<TokenType, string> = {
  comment: '#7F8C98',
  string: '#A5D6A7',
  number: '#F9A66C',
  keyword: '#C792EA',
  function: '#82AAFF',
  type: '#FFCB6B',
  operator: '#89DDFF',
  plain: '#E6EDF3',
};

export function CodeBlock({ code, language, title }: { code: string; language: string; title?: string }) {
  const { radius, spacing } = useTheme();
  const [prefs] = useCodePrefs();
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => toLines(tokenize(code, language)), [code, language]);
  const gutter = String(lines.length).length;
  const lineHeight = Math.round(prefs.fontSize * 1.55);

  const body = (
    <View style={{ paddingVertical: spacing.md, paddingRight: spacing.lg }}>
      {lines.map((tokens, i) => (
        <View key={i} style={{ flexDirection: 'row' }}>
          {prefs.lineNumbers ? (
            <Text selectable={false} style={{ fontFamily: MONO, fontSize: prefs.fontSize, lineHeight, color: '#56606B', width: gutter * prefs.fontSize * 0.65 + 18, textAlign: 'right', paddingRight: 12 }}>
              {i + 1}
            </Text>
          ) : (
            <View style={{ width: spacing.md }} />
          )}
          <Text selectable style={{ fontFamily: MONO, fontSize: prefs.fontSize, lineHeight, color: COLORS.plain, flexShrink: prefs.wrap ? 1 : 0 }}>
            {tokens.length ? tokens.map((t, j) => (
              <Text key={j} style={{ color: COLORS[t.type], fontStyle: t.type === 'comment' ? 'italic' : 'normal' }}>
                {t.text}
              </Text>
            )) : ' '}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#0D1117', borderWidth: 1, borderColor: '#21262D' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: 6, backgroundColor: '#161B22' }}>
        <AppText variant="caption" color="#8B949E" weight="600">
          {title ?? LANGUAGE_LABEL[language] ?? language}
        </AppText>
        <Button
          title={copied ? 'Copied' : 'Copy'}
          size="sm"
          variant="ghost"
          icon={copied ? 'checkmark' : 'copy-outline'}
          accessibilityLabel="Copy code"
          style={{ borderColor: '#30363D', minHeight: 32 }}
          onPress={async () => {
            await Clipboard.setStringAsync(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        />
      </View>
      {prefs.wrap ? body : <ScrollView horizontal showsHorizontalScrollIndicator>{body}</ScrollView>}
    </View>
  );
}

export function OutputBlock({ text }: { text: string }) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt, padding: spacing.md }}>
      <AppText variant="mono" selectable>
        {text}
      </AppText>
    </View>
  );
}
