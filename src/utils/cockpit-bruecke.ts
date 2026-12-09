import type { WebViewMessageEvent } from 'react-native-webview';

import { COCKPIT_HOST } from '@/constants/cockpit';
import Heute from '@/widgets/heute';

// Läuft in der Cockpit-Seite: holt /api/heute mit dem Geräte-Cookie der Webansicht und schickt nur eine Kurzfassung an
// die App. Der Geräte-Schlüssel selbst verlässt die Webansicht nie. Laptop aus oder Gerät nicht gekoppelt: Die Anfrage
// scheitert, dann passiert nichts und das Widget behält den letzten Stand.
export const BRUECKE_JS = `(function () {
  if (window.__werkstattHeute) return;
  function anzahl(x) { return Array.isArray(x) ? x.length : (+x || 0); }
  window.__werkstattHeute = function () {
    fetch('/api/heute', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || d.fehler || !window.ReactNativeWebView) return;
        var punkte = [];
        (d.fristen_faellig || []).forEach(function (f) { punkte.push('Fällig: ' + f.text); });
        (d.stoerungen || []).slice(0, 3).forEach(function (s) { punkte.push(s.nr + ' ' + s.titel); });
        (d.wichtig || []).forEach(function (w) { punkte.push(w.text); });
        window.ReactNativeWebView.postMessage(JSON.stringify({
          art: 'heute', stand: d.stand || '',
          stoerungen: anzahl(d.stoerungen), faellig: anzahl(d.fristen_faellig), aufgaben: anzahl(d.auf_offen),
          punkte: punkte.slice(0, 3)
        }));
      })
      .catch(function () {});
  };
  window.__werkstattHeute();
})();
true;`;

export const HEUTE_NEU_JS = 'window.__werkstattHeute && window.__werkstattHeute(); true;';

const zahl = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const kurz = (x: unknown, laenge = 80) => String(x ?? '').slice(0, laenge);

// Nur Nachrichten aus dem Cockpit selbst gelten, eine fremde Seite in der Webansicht könnte sonst das Widget füllen.
export function nachrichtVerarbeiten(e: WebViewMessageEvent) {
  const host = /^https:\/\/([^/?#:]+)/i.exec(e.nativeEvent.url)?.[1]?.toLowerCase();
  if (host !== COCKPIT_HOST) return;
  let d: { art?: string; stand?: unknown; stoerungen?: unknown; faellig?: unknown; aufgaben?: unknown; punkte?: unknown };
  try {
    d = JSON.parse(e.nativeEvent.data);
  } catch {
    return;
  }
  if (d?.art !== 'heute') return;
  const punkte = Array.isArray(d.punkte) ? d.punkte.slice(0, 3).map((p) => '• ' + kurz(p)) : [];
  Heute.updateSnapshot({
    geladen: true,
    stoerungen: zahl(d.stoerungen),
    faellig: zahl(d.faellig),
    aufgaben: zahl(d.aufgaben),
    punkte: punkte.join('\n'),
    stand: 'Stand ' + kurz(d.stand, 5),
  });
}
