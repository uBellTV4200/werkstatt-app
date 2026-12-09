import * as LocalAuthentication from 'expo-local-authentication';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

// Nach so langer Zeit im Hintergrund fragt die App erneut nach Face ID
const NACH_MS = 5 * 60 * 1000;
// Ohne Face ID und ohne Code am iPhone gibt es nichts abzufragen, dann bleibt die App offen
const OHNE_SPERRE = ['not_enrolled', 'not_available', 'passcode_not_set'];

// Face ID beim Öffnen: Wer das freigegebene Cockpit offen hat, kann Claude mit Schreibrechten starten
// (Werkstatt-Cockpit\SICHERHEIT.md). Die App deckt sich deshalb ab, bis Face ID oder der iPhone-Code stimmt.
export function Sperre({ children }: { children: ReactNode }) {
  const [offen, setOffen] = useState(false);
  const weg = useRef<number | null>(null);
  const laeuft = useRef(false);

  const entsperren = useCallback(async () => {
    if (laeuft.current) return;
    laeuft.current = true;
    try {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Werkstatt entsperren', cancelLabel: 'Abbrechen' });
      if (r.success || OHNE_SPERRE.includes(r.error)) setOffen(true);
    } finally {
      laeuft.current = false;
    }
  }, []);

  useEffect(() => {
    entsperren();
  }, [entsperren]);

  useEffect(() => {
    const abo = AppState.addEventListener('change', (s) => {
      if (s === 'background') weg.current = Date.now();
      if (s === 'active') {
        if (weg.current && Date.now() - weg.current > NACH_MS) {
          setOffen(false);
          entsperren();
        }
        weg.current = null;
      }
    });
    return () => abo.remove();
  }, [entsperren]);

  return (
    <>
      {children}
      {offen ? null : (
        <ThemedView style={styles.decke}>
          <ThemedText type="subtitle">Werkstatt</ThemedText>
          <Pressable onPress={entsperren} accessibilityRole="button" style={styles.knopf}>
            <ThemedText style={styles.knopfText}>Entsperren</ThemedText>
          </Pressable>
        </ThemedView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  decke: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  knopf: {
    minHeight: 50,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.three,
    backgroundColor: '#208AEF',
    justifyContent: 'center',
  },
  knopfText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
