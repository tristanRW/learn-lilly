// What a stored decision means today, and who may run: pure functions, used by the consent manager
// in the browser and by the tests. Fail closed: anything unreadable, altered, outdated or expired
// counts as undecided, never as granted.
import { encodeConsentId } from './consent-id.ts';
import type {
  Category,
  Choice,
  ConsentRecord,
  Method,
  OptionalCategory,
  RuntimeConfig,
} from './types.ts';

export type State = Record<OptionalCategory, Choice | 'undecided'>;
export type Reason = 'none' | 'invalid' | 'altered' | 'policy' | 'expired' | 'ok';

export interface Reading {
  /** Per optional category in use; categories not in use are absent. */
  state: Partial<State>;
  /** The stored record, when it passed every check (some categories may still be undecided). */
  record: ConsentRecord | null;
  reason: Reason;
}

const DAY = 86_400_000;

function undecided(config: RuntimeConfig): Partial<State> {
  return Object.fromEntries(config.categories.map((c) => [c, 'undecided']));
}

/** Parses and checks a stored `cookieConsent` value against the site's current configuration. */
export function readDecision(raw: string | null, config: RuntimeConfig, now: number): Reading {
  const none = (reason: Reason): Reading => ({ state: undecided(config), record: null, reason });
  if (raw === null) return none('none');
  let record: ConsentRecord;
  try {
    record = JSON.parse(raw);
  } catch {
    return none('invalid');
  }
  if (
    !record ||
    typeof record !== 'object' ||
    record.v !== 1 ||
    typeof record.consentID !== 'string' ||
    typeof record.categories !== 'object' ||
    typeof record.hash !== 'object'
  )
    return none('invalid');
  // The ID is recomputed from the other fields: a mismatch means one of them was edited.
  let expected: string;
  try {
    expected = encodeConsentId(record);
  } catch {
    return none('invalid');
  }
  if (expected !== record.consentID) return none('altered');
  if (record.policyVersion !== config.policyVersion) return none('policy');
  const ts = Date.parse(record.ts);
  if (!(ts <= now + DAY) || now - ts > config.lifetimeDays * DAY) return none('expired');

  // A category whose service list changed since the decision is asked again.
  const state = undecided(config);
  for (const category of config.categories) {
    const choice = record.categories[category];
    if (
      (choice === 'granted' || choice === 'denied') &&
      record.hash[category] === config.hash[category]
    )
      state[category] = choice;
  }
  return { state, record, reason: 'ok' };
}

/** Whether any category in use still needs the visitor's decision (the banner shows). */
export const needsDecision = (state: Partial<State>): boolean =>
  Object.values(state).some((choice) => choice === 'undecided');

const granted = (category: Category, state: Partial<State>) =>
  category === 'strictly-necessary' || state[category] === 'granted';

/** May this service run? Unknown services never may. */
export function isEligible(
  serviceId: string,
  config: RuntimeConfig,
  state: Partial<State>,
): boolean {
  const service = config.services[serviceId];
  if (!service) return false;
  return service.r === 'any'
    ? service.c.some((c) => granted(c, state))
    : service.c.every((c) => granted(c, state));
}

/** A decision as it is stored: every category in use is granted or denied. */
export function buildRecord(
  choices: Partial<Record<OptionalCategory, Choice>>,
  method: Method,
  config: RuntimeConfig,
  options: { now: number; gpc: boolean },
): ConsentRecord {
  const categories: Partial<Record<OptionalCategory, Choice>> = {};
  for (const category of config.categories) categories[category] = choices[category] ?? 'denied';
  const decision = {
    policyVersion: config.policyVersion,
    hash: { ...config.hash },
    ts: new Date(Math.floor(options.now / 1000) * 1000).toISOString().replace('.000Z', 'Z'),
    categories,
    gpc: options.gpc,
    method,
  };
  return { v: 1, ...decision, consentID: encodeConsentId(decision) };
}

/** Categories that Global Privacy Control starts rejected. */
export const GPC_DENIED: readonly OptionalCategory[] = ['tracking', 'targeting'];

/** The choices of "Accept all" and "Reject all" (Accept all leaves GPC's categories rejected). */
export function allChoices(
  config: RuntimeConfig,
  grant: boolean,
  gpc: boolean,
): Partial<Record<OptionalCategory, Choice>> {
  return Object.fromEntries(
    config.categories.map((c) => [
      c,
      grant && !(gpc && GPC_DENIED.includes(c)) ? 'granted' : 'denied',
    ]),
  );
}

/** Services that were eligible before and are not any more: their first-party items go. */
export function revokedServices(
  config: RuntimeConfig,
  before: Partial<State>,
  after: Partial<State>,
): string[] {
  return Object.keys(config.services).filter(
    (id) => isEligible(id, config, before) && !isEligible(id, config, after),
  );
}
