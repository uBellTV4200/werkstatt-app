import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Zugang = { username: string; password: string };

type Props = {
  sichtbar: boolean;
  falsch: boolean;
  onAnmelden: (zugang: Zugang) => void;
  onAbbrechen: () => void;
};

// Vor dem Cockpit liegt der Login der Bestellseite (Basic Auth). Eine Webansicht zeigt dafür kein eigenes Fenster,
// deshalb fragt die App selbst. Gespeichert wird nichts: Nach dem Koppeln reicht der Geräte-Schlüssel der Webansicht,
// der Login kommt dann nicht mehr.
export function CockpitLogin({ sichtbar, falsch, onAnmelden, onAbbrechen }: Props) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [passwort, setPasswort] = useState('');
  const feld = [styles.feld, { color: theme.text, backgroundColor: theme.backgroundElement }];

  const anmelden = () => {
    if (!name || !passwort) return;
    onAnmelden({ username: name, password: passwort });
    setPasswort('');
  };

  return (
    <Modal visible={sichtbar} animationType="slide" presentationStyle="pageSheet" onRequestClose={onAbbrechen}>
      <ThemedView style={styles.flaeche}>
        <KeyboardAvoidingView behavior="padding" style={styles.inhalt}>
          <ThemedText type="subtitle">Cockpit-Login</ThemedText>
          <ThemedText>
            Einmal anmelden wie auf der Bestellseite. Danach kommt der Code aus Telegram, und die App ist als eigenes Gerät
            freigegeben.
          </ThemedText>
          {falsch ? <ThemedText style={styles.rot}>Name oder Passwort stimmt nicht.</ThemedText> : null}
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Benutzername"
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
            style={feld}
          />
          <TextInput
            value={passwort}
            onChangeText={setPasswort}
            placeholder="Passwort"
            placeholderTextColor={theme.textSecondary}
            secureTextEntry
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={anmelden}
            style={feld}
          />
          <Pressable
            onPress={anmelden}
            accessibilityRole="button"
            style={({ pressed }) => [styles.knopf, pressed && styles.gedrueckt]}>
            <ThemedText style={styles.knopfText}>Anmelden</ThemedText>
          </Pressable>
          <Pressable onPress={onAbbrechen} accessibilityRole="button" style={styles.abbrechen}>
            <ThemedText themeColor="textSecondary">Abbrechen</ThemedText>
          </Pressable>
        </KeyboardAvoidingView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flaeche: {
    flex: 1,
  },
  inhalt: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  feld: {
    minHeight: 48,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    fontSize: 17,
  },
  rot: {
    color: '#D93025',
  },
  knopf: {
    minHeight: 50,
    borderRadius: Spacing.three,
    backgroundColor: '#208AEF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gedrueckt: {
    opacity: 0.7,
  },
  knopfText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  abbrechen: {
    alignItems: 'center',
    padding: Spacing.two,
  },
});
