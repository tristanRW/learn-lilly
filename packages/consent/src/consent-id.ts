// The consent ID: a decision written as 64 lowercase hex characters, determined entirely by the
// decision (no random part). docs/consent.md, "Consent ID", has the layout; in short:
//
//   core (32 hex) = check (11) · format (1) · policyVersion (3) · ts (8) · categories (4) · flags (1) · fingerprint (4)
//   ID   (64 hex) = core · first 32 hex of SHA-256(core)
//
// `check` is the first 11 hex of SHA-256 over the 21 hex characters after it (as an ASCII
// string). The algorithm is public: the ID detects edits, corruption and typos, not a
// self-consistent forgery. It is a reference code, never a security feature.
import { sha256 } from './sha256.ts';
import {
  CATEGORIES,
  METHODS,
  type Choice,
  type ConsentRecord,
  type Method,
  type OptionalCategory,
} from './types.ts';

export const FORMAT = 1;
/** Seconds are counted from here (2025-01-01T00:00:00Z); 32 bits last until 2161. */
const EPOCH = Date.UTC(2025, 0, 1) / 1000;
const SLOTS = 8;
const CODE: Record<'undecided' | Choice, number> = { undecided: 0, denied: 1, granted: 2 };

const hex = (value: number, digits: number) => value.toString(16).padStart(digits, '0');

/** The first 16 bits of a hash over the category hashes: which service lists were decided on. */
export function fingerprint(hash: ConsentRecord['hash']): string {
  const parts = CATEGORIES.filter((c): c is OptionalCategory => c in hash).map(
    (c) => `${c}:${hash[c]}`,
  );
  return sha256(parts.join(',')).slice(0, 4);
}

type Decision = Omit<ConsentRecord, 'consentID' | 'v'>;

/** The ID of a decision (every field of the record but `consentID` counts). */
export function encodeConsentId(record: Decision): string {
  const { policyVersion, ts, categories, gpc, method, hash } = record;
  if (!Number.isInteger(policyVersion) || policyVersion < 0 || policyVersion > 0xfff)
    throw new RangeError(`policyVersion ${policyVersion} is outside 0–4095`);
  const seconds = Date.parse(ts) / 1000 - EPOCH;
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > 0xffffffff)
    throw new RangeError(`ts ${ts} is not a whole second between 2025 and 2161`);
  if (!(method in METHODS)) throw new RangeError(`unknown method ${method}`);

  let bits = 0;
  CATEGORIES.forEach((category, slot) => {
    const state =
      category === 'strictly-necessary' ? 'granted' : (categories[category] ?? 'undecided');
    bits |= CODE[state] << (2 * (SLOTS - 1 - slot));
  });
  const flags = (gpc ? 8 : 0) | METHODS[method];
  const body =
    hex(FORMAT, 1) +
    hex(policyVersion, 3) +
    hex(seconds, 8) +
    hex(bits, 4) +
    hex(flags, 1) +
    fingerprint(hash);
  const core = sha256(body).slice(0, 11) + body;
  return core + sha256(core).slice(0, 32);
}

export interface DecodedConsentId {
  /** Both the suffix and the check value match: the ID is intact. */
  valid: boolean;
  suffixValid: boolean;
  checkValid: boolean;
  format: number;
  policyVersion: number;
  ts: string;
  categories: Record<OptionalCategory, Choice | 'undecided'>;
  gpc: boolean;
  method: Method | `unknown (${number})`;
  fingerprint: string;
}

/** Reads the decision an ID encodes. Throws if it isn't 64 hex characters. */
export function decodeConsentId(input: string): DecodedConsentId {
  const id = input.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(id)) throw new SyntaxError('a consent ID is 64 hex characters');
  const core = id.slice(0, 32);
  const body = core.slice(11);
  const suffixValid = sha256(core).slice(0, 32) === id.slice(32);
  const checkValid = sha256(body).slice(0, 11) === core.slice(0, 11);
  const number = (from: number, to: number) => parseInt(core.slice(from, to), 16);

  const bits = number(23, 27);
  const states = ['undecided', 'denied', 'granted', 'undecided'] as const;
  const categories = Object.fromEntries(
    CATEGORIES.slice(1).map((category, i) => [
      category,
      states[(bits >> (2 * (SLOTS - 2 - i))) & 3],
    ]),
  ) as DecodedConsentId['categories'];
  const flags = number(27, 28);
  const code = flags & 7;
  const method = (Object.keys(METHODS) as Method[]).find((m) => METHODS[m] === code);

  return {
    valid: suffixValid && checkValid,
    suffixValid,
    checkValid,
    format: number(11, 12),
    policyVersion: number(12, 15),
    ts: new Date((EPOCH + number(15, 23)) * 1000).toISOString().replace('.000Z', 'Z'),
    categories,
    gpc: (flags & 8) !== 0,
    method: method ?? `unknown (${code})`,
    fingerprint: core.slice(28, 32),
  };
}

/** Whether `id` is the ID of `record`'s decision (and so whether the two were written together). */
export function verifyConsentId(id: string, record: Decision): boolean {
  try {
    return encodeConsentId(record) === id.trim().toLowerCase();
  } catch {
    return false;
  }
}
