import React from 'react';
import { View } from 'react-native';

import { CodeBlock } from '@/components/CodeBlock';
import { AppText, Card, Screen, SectionHeader, SegmentedControl, SwitchRow, ThemeModePicker } from '@/components/ui';
import { AboutSection } from '@/components/AboutSection';
import { APP_CONFIG } from '@/constants/app';
import { CATEGORIES, TOPICS } from '@/features/content';
import { useCodePrefs } from '@/hooks/useLibrary';

export default function Settings() {
  const [prefs, setPrefs] = useCodePrefs();
  return (
    <Screen>
      <SectionHeader title="Appearance" />
      <Card>
        <ThemeModePicker />
      </Card>
      <SectionHeader title="Code blocks" />
      <Card>
        <View style={{ gap: 8 }}>
          <SegmentedControl label="Font size" value={String(prefs.fontSize)} onChange={(v) => setPrefs({ ...prefs, fontSize: Number(v) })} options={[{ value: '11', label: 'S' }, { value: '13', label: 'M' }, { value: '15', label: 'L' }, { value: '17', label: 'XL' }]} />
          <SwitchRow label="Wrap long lines" description="Off: scroll sideways to read long lines" value={prefs.wrap} onValueChange={(wrap) => setPrefs({ ...prefs, wrap })} />
          <SwitchRow label="Line numbers" value={prefs.lineNumbers} onValueChange={(lineNumbers) => setPrefs({ ...prefs, lineNumbers })} />
        </View>
      </Card>
      <CodeBlock code={"// Preview\nconst greet = (name: string) => `Hello, ${name}!`;\nconsole.log(greet('Dev Pocket')); // Hello, Dev Pocket!"} language="typescript" />
      <SectionHeader title="About" />
      <Card>
        <AppText tone="muted">
          {APP_CONFIG.name} is a fully offline reference with {TOPICS.length} topics across {CATEGORIES.length} categories. Content ships with the app as JSON. There’s no code execution, no backend and no tracking. Bookmarks and history are stored only on this device.
        </AppText>
      </Card>
      <AboutSection />
    </Screen>
  );
}
