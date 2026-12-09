// Das Cockpit läuft am Laptop und ist vom Handy über cockpit.felix420a.online erreichbar (SSH-Tunnel, nur solange der
// Laptop läuft). Die App zeigt es in einer Webansicht und meldet sich dort wie jedes neue Gerät an.
export const COCKPIT_URL = 'https://cockpit.felix420a.online/';
export const COCKPIT_HOST = 'cockpit.felix420a.online';

// Nur diese Seiten öffnet die Webansicht selbst, alles andere geht in Safari.
export function istEigeneSeite(url: string) {
  const host = /^https:\/\/([^/?#:]+)/i.exec(url)?.[1]?.toLowerCase();
  return host === 'felix420a.online' || !!host?.endsWith('.felix420a.online');
}

// Sprungziele für Kurzbefehle und Aktionstaste: werkstatt://?ziel=<ziel>. Die Namen sind die Adressen der Ansichten im
// Cockpit (#stoerung, #m=M0644 …), siehe routeOeffnen() in Werkstatt-Cockpit\index.html.
export const ZIELE = [
  { ziel: 'heute', titel: 'Heute' },
  { ziel: 'stoerung', titel: 'Störung erfassen' },
  { ziel: 'maschinen', titel: 'Maschinen' },
  { ziel: 'lager', titel: 'Lager' },
  { ziel: 'fotos', titel: 'Fotos' },
  { ziel: 'plaene', titel: 'Pläne' },
  { ziel: 'auftraege', titel: 'Aufgaben' },
  { ziel: 'zettel', titel: 'Bestell- & Lieferzettel' },
  { ziel: 'meldungen', titel: 'Meldungen' },
  { ziel: 'kontakte', titel: 'Kontakte' },
] as const;

// Ein Ziel aus einem Link wird Teil der Adresse: nur harmlose Zeichen zulassen (z. B. „m=M0644“).
export function zielAdresse(ziel?: string | string[]) {
  const z = Array.isArray(ziel) ? ziel[0] : ziel;
  return z && /^[A-Za-z0-9=&_.-]{1,60}$/.test(z) ? COCKPIT_URL + '#' + z : COCKPIT_URL;
}
