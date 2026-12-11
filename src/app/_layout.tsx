import {
  Archivo_400Regular, Archivo_600SemiBold, Archivo_700Bold, Archivo_900Black, useFonts,
} from '@expo-google-fonts/archivo';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItemsProvider, useItems } from '../store';
import { C, F } from '../theme';

export default function Root() {
  const [fonts] = useFonts({ Archivo_400Regular, Archivo_600SemiBold, Archivo_700Bold, Archivo_900Black });
  if (!fonts) return null;
  return (
    <ItemsProvider>
      <StatusBar style="dark" />
      <FloatingTabs />
    </ItemsProvider>
  );
}

function FloatingTabs() {
  const { items } = useItems();
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={s.root}>
      <TabSlot />
      <TabList style={[s.bar, { bottom: insets.bottom + 14 }]}>
        <TabTrigger name="index" href="/" asChild>
          <TabButton label="Generar" />
        </TabTrigger>
        <TabTrigger name="coleccion" href="/coleccion" asChild>
          <TabButton label="Colección" count={items.length} />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({ isFocused, label, count, ref, ...props }: TabTriggerSlotProps & { label: string; count?: number }) {
  return (
    <Pressable
      {...props}
      ref={ref as never} // los tipos de expo-router/ui y RN 0.88 no coinciden en el ref; en runtime es el mismo View
      role="tab"
      aria-selected={isFocused}
      aria-label={count === undefined ? label : `${label}, ${count} códigos`}
      style={[s.tab, isFocused && s.tabOn]}
    >
      <Text style={[s.tabText, isFocused && s.tabTextOn]}>
        {label}
        {count !== undefined && <Text style={s.count}>  {count}</Text>}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.liner },
  bar: {
    position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 4, padding: 5,
    backgroundColor: C.sticker, borderRadius: 999, boxShadow: '0 8px 24px rgba(27,42,107,0.22)',
  },
  tab: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 999, minHeight: 48, justifyContent: 'center' },
  tabOn: { backgroundColor: C.ink },
  tabText: { fontFamily: F.semi, fontSize: 16, color: C.ink },
  tabTextOn: { color: C.sticker },
  count: { fontFamily: F.regular, opacity: 0.75 },
});
