// The Open Cookie Database snapshot (vendor/ocd/, pinned by ocd.lock.json; Apache-2.0). Builds read
// the committed file only; `consent ocd-update` replaces it. A row's `Platform` is the key a
// service's `ocd` names (matched case-insensitively, so "Cloudflare" also joins "CloudFlare").
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export interface OcdRow {
  id: string;
  platform: string;
  category: string;
  cookie: string;
  domain: string;
  description: string;
  retentionPeriod: string;
  dataController: string;
  privacyLink: string;
  wildcardMatch: string;
}
export type OcdSnapshot = Record<string, Omit<OcdRow, 'platform'>[]>;
export interface OcdLock {
  source: string;
  file: string;
  commit: string;
  date: string;
  fetched: string;
  licence: string;
  sha256: string;
}

export const OCD_DIR = new URL('../vendor/ocd/', import.meta.url);

export function loadOcd(): { snapshot: OcdSnapshot; lock: OcdLock } {
  const lock = JSON.parse(readFileSync(new URL('ocd.lock.json', OCD_DIR), 'utf8')) as OcdLock;
  const text = readFileSync(new URL(lock.file, OCD_DIR), 'utf8');
  if (createHash('sha256').update(text).digest('hex') !== lock.sha256)
    throw new Error(
      `the Open Cookie Database snapshot doesn't match ocd.lock.json; run \`consent ocd-update\``,
    );
  return { snapshot: JSON.parse(text) as OcdSnapshot, lock };
}

/** Every row of the platforms whose name equals `name`, ignoring case. */
export function ocdRows(snapshot: OcdSnapshot, name: string): OcdRow[] {
  const wanted = name.toLowerCase();
  return Object.entries(snapshot)
    .filter(([platform]) => platform.toLowerCase() === wanted)
    .flatMap(([platform, rows]) => rows.map((row) => ({ platform, ...row })));
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length]!;
}

/** Platform names close to `query`: substring matches first, then by edit distance. */
export function ocdSearch(snapshot: OcdSnapshot, query: string, limit = 8): string[] {
  const q = query.toLowerCase();
  return Object.keys(snapshot)
    .map((name) => {
      const n = name.toLowerCase();
      return { name, score: n.includes(q) || q.includes(n) ? -1 : distance(q, n) };
    })
    .sort((a, b) => a.score - b.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((entry) => entry.name);
}

const UNITS: Record<string, number> = {
  minute: 1 / 1440,
  hour: 1 / 24,
  day: 1,
  week: 7,
  month: 30,
  year: 365,
};

/**
 * A retention period in days: "13 months" → 390. Null for sessions, "persistent", and what can't be
 * read (then `known` is false, and the expansion warns).
 */
export function parseRetention(text: string): { days: number | null; known: boolean } {
  const t = text.trim().toLowerCase();
  if (/session|persistent|forever|until (you|the visitor)|bis sie/.test(t))
    return { days: null, known: true };
  const match = /^(\d+(?:\.\d+)?)\s*(minute|hour|day|week|month|year)s?$/.exec(t);
  if (!match) return { days: null, known: false };
  return { days: Math.round(Number(match[1]) * UNITS[match[2]!]! * 1000) / 1000, known: true };
}
