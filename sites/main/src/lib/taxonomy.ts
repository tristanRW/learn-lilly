// How learning pages are grouped: subject, topic, school year and level. Subjects, school years
// and levels are fixed lists (a lesson naming anything else stops the build); topics are free
// text in each lesson, and lessons with the same topic are grouped together.
//
// School years are Austrian Schulstufen (1–13): the 5th to 8th are the 1st to 4th class of the
// Mittelschule or AHS-Unterstufe, the 9th to 12th (13th) the upper school.

export const SUBJECTS = {
  mathematik: 'Mathematik',
  physik: 'Physik',
  chemie: 'Chemie',
  biologie: 'Biologie',
  deutsch: 'Deutsch',
  englisch: 'Englisch',
  geschichte: 'Geschichte',
  geografie: 'Geografie',
  informatik: 'Informatik',
} as const;
export type Subject = keyof typeof SUBJECTS;
export const SUBJECT_KEYS = Object.keys(SUBJECTS) as [Subject, ...Subject[]];

export const LEVELS = {
  einstieg: 'Einstieg',
  grundlagen: 'Grundlagen',
  vertiefung: 'Vertiefung',
} as const;
export type Level = keyof typeof LEVELS;
export const LEVEL_KEYS = Object.keys(LEVELS) as [Level, ...Level[]];

export const MIN_GRADE = 1;
export const MAX_GRADE = 13;

/** "7. Schulstufe" */
export const gradeLabel = (grade: number): string => `${grade}. Schulstufe`;

/** The class in the Unterstufe (5th–8th school year: 1st–4th class), else nothing. */
export const gradeClass = (grade: number): string | undefined =>
  grade >= 5 && grade <= 8 ? `${grade - 4}. Klasse` : undefined;

/** "7. Schulstufe (3. Klasse)" */
export const gradeLong = (grade: number): string => {
  const klasse = gradeClass(grade);
  return klasse ? `${gradeLabel(grade)} (${klasse})` : gradeLabel(grade);
};

/** "7.–8. Schulstufe" or "7. Schulstufe", for a lesson's list of school years. */
export function gradesLabel(grades: readonly number[]): string {
  const sorted = [...grades].sort((a, b) => a - b);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (first === undefined || last === undefined) return '';
  return first === last ? gradeLabel(first) : `${first}.–${last}. Schulstufe`;
}

/** A topic's key in a URL or data attribute: "Satz des Pythagoras" → "satz-des-pythagoras". */
export const topicKey = (topic: string): string =>
  topic
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
