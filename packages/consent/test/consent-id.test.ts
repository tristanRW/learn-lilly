import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { decodeConsentId, encodeConsentId, verifyConsentId } from '../src/consent-id.ts';
import { sha256 } from '../src/sha256.ts';
import { CATEGORIES, METHODS, type ConsentRecord, type Method } from '../src/types.ts';

const record: Omit<ConsentRecord, 'consentID'> = {
  v: 1,
  policyVersion: 3,
  hash: { functionality: 'aaaa', tracking: 'bbbb', targeting: 'cccc', 'external-media': 'dddd' },
  ts: '2026-12-07T12:00:00Z',
  categories: {
    functionality: 'denied',
    tracking: 'granted',
    targeting: 'denied',
    'external-media': 'granted',
  },
  gpc: false,
  method: 'dialogue',
};

test('sha256 equals node:crypto', () => {
  for (const text of [
    '',
    'abc',
    'a'.repeat(55),
    'a'.repeat(56),
    'a'.repeat(119),
    'äöü€😀'.repeat(33),
  ])
    assert.equal(sha256(text), createHash('sha256').update(text).digest('hex'));
});

test('the ID is 64 lowercase hex characters and deterministic', () => {
  const id = encodeConsentId(record);
  assert.match(id, /^[0-9a-f]{64}$/);
  assert.equal(encodeConsentId({ ...record }), id);
});

test('the suffix is the first 32 hex of SHA-256 over the core', () => {
  const id = encodeConsentId(record);
  assert.equal(id.slice(32), sha256(id.slice(0, 32)).slice(0, 32));
});

test('round trip: decode gives back every field', () => {
  const decoded = decodeConsentId(encodeConsentId(record));
  assert.equal(decoded.valid, true);
  assert.equal(decoded.format, 1);
  assert.equal(decoded.policyVersion, 3);
  assert.equal(decoded.ts, record.ts);
  assert.deepEqual(decoded.categories, record.categories);
  assert.equal(decoded.gpc, false);
  assert.equal(decoded.method, 'dialogue');
});

test('round trip over the ranges of every field', () => {
  for (const policyVersion of [0, 1, 4095])
    for (const ts of ['2025-01-01T00:00:00Z', '2099-06-30T23:59:59Z', '2161-02-07T06:28:15Z'])
      for (const method of Object.keys(METHODS) as Method[])
        for (const gpc of [true, false]) {
          const r = {
            ...record,
            policyVersion,
            ts,
            method,
            gpc,
            categories: { tracking: 'denied' as const },
          };
          const d = decodeConsentId(encodeConsentId(r));
          assert.equal(d.valid, true);
          assert.deepEqual(
            [
              d.policyVersion,
              d.ts,
              d.method,
              d.gpc,
              d.categories.tracking,
              d.categories.functionality,
            ],
            [policyVersion, ts, method, gpc, 'denied', 'undecided'],
          );
        }
});

test('out-of-range fields are refused', () => {
  assert.throws(() => encodeConsentId({ ...record, policyVersion: 4096 }));
  assert.throws(() => encodeConsentId({ ...record, ts: '2024-12-31T23:59:59Z' }));
  assert.throws(() => encodeConsentId({ ...record, ts: '2026-12-07T12:00:00.500Z' }));
});

test('any change to the decision changes the ID', () => {
  const id = encodeConsentId(record);
  const variants: Omit<ConsentRecord, 'consentID'>[] = [
    { ...record, policyVersion: 4 },
    { ...record, ts: '2026-12-07T12:00:01Z' },
    { ...record, categories: { ...record.categories, tracking: 'denied' } },
    { ...record, categories: { ...record.categories, functionality: undefined } },
    { ...record, gpc: true },
    { ...record, method: 'accept-all' },
    { ...record, hash: { ...record.hash, tracking: 'bbbc' } },
  ];
  for (const variant of variants) assert.notEqual(encodeConsentId(variant), id);
});

test('any single-character change in the ID fails verification', () => {
  const id = encodeConsentId(record);
  for (let i = 0; i < 64; i++) {
    const changed =
      id.slice(0, i) + ((parseInt(id[i]!, 16) + 1) % 16).toString(16) + id.slice(i + 1);
    const decoded = decodeConsentId(changed);
    assert.equal(decoded.valid, false, `position ${i}`);
    if (i < 32) assert.equal(decoded.suffixValid, false);
  }
});

test('verifyConsentId detects edited choices', () => {
  const id = encodeConsentId(record);
  assert.equal(verifyConsentId(id, record), true);
  assert.equal(verifyConsentId(id.toUpperCase(), record), true);
  assert.equal(
    verifyConsentId(id, { ...record, categories: { ...record.categories, targeting: 'granted' } }),
    false,
  );
});

test('category bit positions are fixed', () => {
  assert.deepEqual(CATEGORIES, [
    'strictly-necessary',
    'functionality',
    'tracking',
    'targeting',
    'external-media',
  ]);
  const id = encodeConsentId({ ...record, categories: { 'external-media': 'granted' } });
  // necessary 10, functionality 00, tracking 00, targeting 00, external-media 10, reserved 00 00 00
  assert.equal(id.slice(23, 27), (0b1000000010000000).toString(16));
});

test('the example in docs/consent.md decodes to the fields shown', () => {
  // Its check value is illustrative, so only the suffix and the fields are compared.
  const example = '7c41e09a2bd100303a21a40998035e2aef41295399bd981050b7d2a8e77b1fde';
  const d = decodeConsentId(example);
  assert.equal(d.suffixValid, true);
  assert.equal(d.format, 1);
  assert.equal(d.policyVersion, 3);
  assert.equal(d.ts, '2026-12-07T12:00:00Z');
  assert.deepEqual(d.categories, {
    functionality: 'denied',
    tracking: 'granted',
    targeting: 'denied',
    'external-media': 'granted',
  });
  assert.equal(d.gpc, false);
  assert.equal(d.method, 'dialogue');
  assert.equal(d.fingerprint, '5e2a');
});

test('decode refuses what is not 64 hex characters', () => {
  assert.throws(() => decodeConsentId('xyz'));
  assert.throws(() => decodeConsentId('a'.repeat(63)));
});
