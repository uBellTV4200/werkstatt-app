import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ZIELE } from '@/constants/cockpit';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Anleitung für Kurzbefehle und Aktionstaste, dazu Hinweise zum Gerät. Die Adressen lassen sich lange drücken und kopieren.
export default function MehrScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.flaeche}>
      <ScrollView
        contentContainerStyle={[
          styles.inhalt,
          { paddingTop: insets.top + Spacing.four, paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
        ]}>
        <ThemedText type="subtitle">Mehr</ThemedText>

        <ThemedText type="smallBold">Aktionstaste und Kurzbefehle</ThemedText>
        <ThemedText type="small">
          In der App Kurzbefehle einen neuen Kurzbefehl anlegen, die Aktion „URL öffnen“ wählen und eine Adresse von unten
          einfügen. Am iPhone 16 Pro dann unter Einstellungen → Aktionstaste → Kurzbefehl auswählen. Antippen öffnet die
          Ansicht direkt im Cockpit.
        </ThemedText>
        <View style={[styles.liste, { backgroundColor: theme.backgroundElement }]}>
          {ZIELE.map(({ ziel, titel }) => (
            <Pressable
              key={ziel}
              onPress={() => router.navigate({ pathname: '/', params: { ziel } })}
              style={({ pressed }) => [styles.zeile, pressed && { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="small">{titel}</ThemedText>
              <ThemedText type="code" selectable themeColor="textSecondary">
                {`werkstatt://?ziel=${ziel}`}
              </ThemedText>
            </Pressable>
          ))}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Eine Maschine direkt: werkstatt://?ziel=m=M0644 (Nummer anpassen).
        </ThemedText>

        <ThemedText type="smallBold">Gerät</ThemedText>
        <ThemedText type="small">
          Die App ist im Cockpit ein eigenes Gerät. Sperren oder entfernen: am Laptop im Cockpit unter Anpassen → System.
          Danach fragt die App wieder nach Login und Telegram-Code. Das Cockpit braucht den laufenden Laptop.
        </ThemedText>

        <ThemedText type="small" themeColor="textSecondary">
          {`Version ${Constants.expoConfig?.version ?? '?'}`}
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flaeche: {
    flex: 1,
  },
  inhalt: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    maxWidth: MaxContentWidth,
  },
  liste: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  zeile: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
});
