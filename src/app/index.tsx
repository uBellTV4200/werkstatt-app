import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';

import { CockpitLogin, type Zugang } from '@/components/cockpit-login';
import { COCKPIT_URL, istEigeneSeite, zielAdresse } from '@/constants/cockpit';
import { BottomTabInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { BRUECKE_JS, HEUTE_NEU_JS, nachrichtVerarbeiten } from '@/utils/cockpit-bruecke';

// Das vorhandene Cockpit in der App: alle Funktionen, immer auf dem Stand des Laptops. Die Webansicht ist ein eigenes
// Gerät im Cockpit (Login + Code aus Telegram), ihr Geräte-Cookie bleibt im Speicher der App.
// Sprungziele: werkstatt://?ziel=stoerung (Kurzbefehle, Aktionstaste, Widget).
export default function CockpitScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { ziel } = useLocalSearchParams<{ ziel?: string }>();
  // WebView<object>: Ohne Typargument rechnet das Paket mit den Eigenschaften `WebViewProps & undefined` (= never)
  const web = useRef<WebView<object>>(null);
  const [start] = useState(() => zielAdresse(ziel));
  const [zugang, setZugang] = useState<Zugang>();
  const [login, setLogin] = useState<'aus' | 'zeigen' | 'falsch'>('aus');

  // Neues Sprungziel bei offener App: nur die Adresse in der Seite wechseln, das Cockpit lädt die Ansicht selbst
  useEffect(() => {
    const adresse = zielAdresse(ziel);
    if (adresse === COCKPIT_URL) return;
    web.current?.injectJavaScript(`location.hash = ${JSON.stringify(adresse.slice(COCKPIT_URL.length))}; true;`);
  }, [ziel]);

  // Zurück in der App: Widget-Daten auffrischen
  useEffect(() => {
    const abo = AppState.addEventListener('change', (s) => {
      if (s === 'active') web.current?.injectJavaScript(HEUTE_NEU_JS);
    });
    return () => abo.remove();
  }, []);

  const darfLaden = (r: ShouldStartLoadRequest) => {
    if (istEigeneSeite(r.url) || /^(about|blob|data):/.test(r.url)) return true;
    if (r.isTopFrame !== false && /^(https?|mailto|tel):/i.test(r.url)) Linking.openURL(r.url).catch(() => {});
    return false;
  };

  const neuesFenster = (url: string) => {
    if (darfLaden({ url, isTopFrame: true } as ShouldStartLoadRequest)) {
      web.current?.injectJavaScript(`location.href = ${JSON.stringify(url)}; true;`);
    }
  };

  // Erst selbst prüfen: Mit falschem Passwort fragt die Webansicht sonst immer wieder mit denselben Daten an
  const anmelden = async (z: Zugang) => {
    const kennung = btoa(String.fromCharCode(...new TextEncoder().encode(`${z.username}:${z.password}`)));
    try {
      const r = await fetch(COCKPIT_URL, { headers: { Authorization: `Basic ${kennung}` }, cache: 'no-store' });
      if (r.status === 401) return setLogin('falsch');
    } catch {
      // Kein Netz: trotzdem versuchen, die Webansicht zeigt dann ihren eigenen Fehler
    }
    setZugang(z);
    setLogin('aus');
    setTimeout(() => web.current?.reload(), 50);
  };

  return (
    <View style={[styles.flaeche, { backgroundColor: theme.background, paddingBottom: insets.bottom + BottomTabInset }]}>
      <WebView<object>
        ref={web}
        source={{ uri: start }}
        basicAuthCredential={zugang}
        injectedJavaScript={BRUECKE_JS}
        onMessage={nachrichtVerarbeiten}
        onShouldStartLoadWithRequest={darfLaden}
        onOpenWindow={(e) => neuesFenster(e.nativeEvent.targetUrl)}
        onHttpError={(e) => {
          if (e.nativeEvent.statusCode === 401) setLogin('zeigen');
        }}
        onContentProcessDidTerminate={() => web.current?.reload()}
        applicationNameForUserAgent="WerkstattApp/1.0"
        allowsBackForwardNavigationGestures
        pullToRefreshEnabled
        allowsInlineMediaPlayback
        mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
        style={{ backgroundColor: theme.background }}
      />
      <CockpitLogin
        sichtbar={login !== 'aus'}
        falsch={login === 'falsch'}
        onAnmelden={anmelden}
        onAbbrechen={() => setLogin('aus')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flaeche: {
    flex: 1,
  },
});
