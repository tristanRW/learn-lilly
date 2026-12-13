// Words of the site's own interface. The site is German only. Text of pages lives in
// src/content/; the words of the cookie dialog are in packages/consent/src/texts.ts.
export const T = {
  siteDescription:
    'learn.lilly: interaktive Lernseiten nach Fach, Thema und Schulstufe, zum Ausprobieren und Üben.',
  skip: 'Zum Inhalt springen',
  home: 'learn.lilly, alle Lernseiten',
  allPages: 'Alle Lernseiten',
  lastUpdated: 'Zuletzt aktualisiert',
  // The list
  subject: 'Fach',
  grade: 'Schulstufe',
  all: 'Alle',
  interactive: 'Interaktiv',
  pageCount: (n: number) => `${n} ${n === 1 ? 'Lernseite' : 'Lernseiten'}`,
  noMatch: 'Keine Lernseite passt zu dieser Auswahl.',
  showAll: 'Alle zeigen',
  // 404
  notFoundNote: 'Fehler 404',
  toStart: 'Zu allen Lernseiten',
  privacy: 'Datenschutz',
  imprint: 'Impressum',
} as const;
