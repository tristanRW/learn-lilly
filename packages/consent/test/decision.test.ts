import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeConsentId } from '../src/consent-id.ts';
import {
  allChoices,
  buildRecord,
  isEligible,
  needsDecision,
  readDecision,
  revokedServices,
} from '../src/decision.ts';
import type { RuntimeConfig } from '../src/types.ts';

const config: RuntimeConfig = {
  v: 1,
  policyVersion: 2,
  lifetimeDays: 180,
  categories: ['tracking', 'targeting', 'external-media'],
  hash: { tracking: 't1', targeting: 'g1', 'external-media': 'e1' },
  services: {
    consent: { c: ['strictly-necessary'], r: 'all', i: [['cookieConsent', 'localStorage']] },
    analytics: { c: ['tracking'], r: 'all', i: [['_ga', 'cookie', 1]] },
    pixel: { c: ['tracking', 'targeting'], r: 'all', i: [] },
    'google-tag': { c: ['tracking', 'targeting'], r: 'any', i: [], s: 'google-consent-mode' },
    video: { c: ['external-media'], r: 'all', i: [] },
  },
};
const now = Date.parse('2026-12-07T12:00:00Z');
const decided = (choices: Parameters<typeof buildRecord>[0], at = now) =>
  JSON.stringify(buildRecord(choices, 'dialogue', config, { now: at, gpc: false }));

test('no decision: every category in use is undecided, the banner shows', () => {
  const reading = readDecision(null, config, now);
  assert.equal(reading.reason, 'none');
  assert.deepEqual(reading.state, {
    tracking: 'undecided',
    targeting: 'undecided',
    'external-media': 'undecided',
  });
  assert.equal(needsDecision(reading.state), true);
});

test('a valid decision is applied', () => {
  const reading = readDecision(decided({ tracking: 'granted' }), config, now);
  assert.equal(reading.reason, 'ok');
  assert.deepEqual(reading.state, {
    tracking: 'granted',
    targeting: 'denied',
    'external-media': 'denied',
  });
  assert.equal(needsDecision(reading.state), false);
});

test('fail closed: corrupted, edited, outdated or expired decisions are undecided', () => {
  const good = JSON.parse(decided({ tracking: 'granted' }));
  const cases: [string, string][] = [
    ['not json', 'invalid'],
    ['{"v":2}', 'invalid'],
    [
      JSON.stringify({ ...good, categories: { ...good.categories, targeting: 'granted' } }),
      'altered',
    ],
    [JSON.stringify({ ...good, consentID: 'f'.repeat(64) }), 'altered'],
    [JSON.stringify({ ...good, consentID: undefined }), 'invalid'],
    [decided({}, now - 181 * 86_400_000), 'expired'],
    [decided({}, now + 3 * 86_400_000), 'expired'],
  ];
  for (const [raw, reason] of cases) {
    const reading = readDecision(raw, config, now);
    assert.equal(reading.reason, reason, raw.slice(0, 40));
    assert.equal(
      Object.values(reading.state).every((s) => s === 'undecided'),
      true,
    );
  }
  const old = { ...good, policyVersion: 1 };
  old.consentID = encodeConsentId(old);
  assert.equal(readDecision(JSON.stringify(old), config, now).reason, 'policy');
});

test('a changed service list asks again for that category only', () => {
  const raw = decided({ tracking: 'granted', 'external-media': 'granted' });
  const changed = { ...config, hash: { ...config.hash, tracking: 't2' } };
  assert.deepEqual(readDecision(raw, changed, now).state, {
    tracking: 'undecided',
    targeting: 'denied',
    'external-media': 'granted',
  });
});

test('eligibility: all, any, necessary, unknown', () => {
  const state = {
    tracking: 'granted',
    targeting: 'denied',
    'external-media': 'undecided',
  } as const;
  assert.equal(isEligible('consent', config, state), true);
  assert.equal(isEligible('analytics', config, state), true);
  assert.equal(isEligible('pixel', config, state), false);
  assert.equal(isEligible('google-tag', config, state), true);
  assert.equal(isEligible('video', config, state), false);
  assert.equal(isEligible('nope', config, state), false);
  assert.equal(
    isEligible('google-tag', config, { tracking: 'denied', targeting: 'denied' }),
    false,
  );
  assert.equal(isEligible('pixel', config, { tracking: 'granted', targeting: 'granted' }), true);
});

test('GPC: accept all leaves tracking and targeting rejected', () => {
  assert.deepEqual(allChoices(config, true, true), {
    tracking: 'denied',
    targeting: 'denied',
    'external-media': 'granted',
  });
  assert.deepEqual(allChoices(config, true, false), {
    tracking: 'granted',
    targeting: 'granted',
    'external-media': 'granted',
  });
  assert.deepEqual(allChoices(config, false, false), {
    tracking: 'denied',
    targeting: 'denied',
    'external-media': 'denied',
  });
  const record = buildRecord({}, 'reject-all', config, { now, gpc: true });
  assert.equal(record.gpc, true);
});

test('withdrawal lists the services that lose eligibility', () => {
  const before = {
    tracking: 'granted',
    targeting: 'granted',
    'external-media': 'granted',
  } as const;
  const after = { tracking: 'denied', targeting: 'granted', 'external-media': 'granted' } as const;
  assert.deepEqual(revokedServices(config, before, after).sort(), ['analytics', 'pixel']);
});

test('the stored record carries a matching consent ID, for every decision', () => {
  const record = buildRecord({}, 'reject-all', config, { now, gpc: false });
  const { consentID, ...rest } = record;
  assert.equal(encodeConsentId(rest), consentID);
  assert.deepEqual(record.categories, {
    tracking: 'denied',
    targeting: 'denied',
    'external-media': 'denied',
  });
});
