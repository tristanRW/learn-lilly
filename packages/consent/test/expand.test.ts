import assert from 'node:assert/strict';
import { test } from 'node:test';
import { expand, runtimeConfig } from '../src/expand.ts';
import { loadOcd, parseRetention } from '../src/ocd.ts';
import { SHARED_OVERRIDES, SHARED_SERVICES } from '../src/preset/services.ts';
import type { Registry } from '../src/types.ts';

const ocd = loadOcd();
const base: Registry = {
  policyVersion: 1,
  consentLifetimeDays: 180,
  locales: ['en', 'de'],
  services: {},
};
const run = (patch: Partial<Registry>) => expand({ ...base, ...patch }, ocd);

test('the shared services expand cleanly, with the database joined and overrides applied', () => {
  const { expanded, errors, warnings } = run({
    services: { ...SHARED_SERVICES },
    overrides: SHARED_OVERRIDES,
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
  const cloudflare = expanded.services.cloudflare!;
  const names = cloudflare.items.map((i) => i.name);
  assert.ok(names.includes('__cf_bm') && names.includes('cf_clearance'));
  assert.ok(!names.includes('__cfduid'));
  assert.equal(cloudflare.items.find((i) => i.name === '__cf_bm')!.retention, '30 minutes');
  assert.ok(cloudflare.items.find((i) => i.name === '__cf_bm')!.description.de);
  assert.equal(cloudflare.provider?.key, 'Cloudflare');
  // The remembered theme is a preference: so the consent service comes along, and a hash.
  assert.deepEqual(expanded.categories, ['strictly-necessary', 'functionality']);
  assert.ok(expanded.services.consent);
  assert.deepEqual(Object.keys(expanded.hash), ['functionality']);
});

test('an optional service adds the consent service and a hash per category', () => {
  const providers = {
    Google: {
      company: 'Google Ireland Ltd.',
      privacyPolicyUrl: 'https://policies.google.com/privacy',
    },
  };
  const { expanded, errors } = run({
    services: { 'youtube-nocookie': { categories: ['external-media'] } },
    providers,
  });
  assert.deepEqual(errors, []);
  assert.ok(expanded.services.consent);
  assert.deepEqual(expanded.categories, ['strictly-necessary', 'external-media']);
  assert.match(expanded.hash['external-media']!, /^[0-9a-f]{16}$/);
  // From the preset: name, claims, provider (Google, which the shared providers don't have).
  const errorsWithoutProvider = run({
    services: { youtube: { categories: ['external-media'] } },
  }).errors;
  assert.ok(errorsWithoutProvider.some((e) => e.includes('provider "Google"')));
});

test('fill in or fail', () => {
  const cases: [Partial<Registry>, RegExp][] = [
    [{ services: { tracking: { categories: ['tracking'] } } }, /can't be a category ID/],
    [{ services: { x: { categories: ['nope' as never] } } }, /unknown category/],
    [
      { services: { x: { categories: ['tracking'], ocd: 'Gogle Analytcs' } } },
      /closest: .*Google Analytics/,
    ],
    [
      { services: { x: { categories: ['tracking'], provider: 'self' } } },
      /no cookie or storage details/,
    ],
    [
      { services: { x: { categories: ['tracking'], provider: 'Nobody', items: [] } } },
      /provider "Nobody" needs an entry/,
    ],
    [
      { services: { x: { categories: ['tracking', 'strictly-necessary'], provider: 'self' } } },
      /can't be combined/,
    ],
    [{ policyVersion: 5000 }, /policyVersion/],
    [{ consentLifetimeDays: 400 }, /consentLifetimeDays/],
  ];
  for (const [patch, pattern] of cases) {
    const { errors } = run(patch);
    assert.ok(
      errors.some((e) => pattern.test(e)),
      `${pattern}: ${errors.join(' | ')}`,
    );
  }
});

test('requires: "any" rules', () => {
  const providers = {
    Google: {
      company: 'Google Ireland Ltd.',
      privacyPolicyUrl: 'https://policies.google.com/privacy',
    },
  };
  const good: Registry['services'] = {
    'google-tag': {
      categories: ['tracking', 'targeting'],
      requires: 'any',
      provider: 'Google',
      globals: ['gtag'],
      consentSignals: 'google-consent-mode',
    },
    'google-analytics': { ocd: 'Google Analytics', categories: ['tracking'], uses: 'google-tag' },
    'google-ads': { ocd: 'Google Ads', categories: ['targeting'], uses: 'google-tag' },
  };
  // Spanning two categories needs a consent-signal adapter, and none is shipped yet: refused.
  assert.match(run({ services: good, providers }).errors.join(' | '), /has no adapter/);
  const single: Registry['services'] = {
    'google-tag': {
      categories: ['tracking'],
      requires: 'any',
      provider: 'Google',
      globals: ['gtag'],
    },
    'google-analytics': { ocd: 'Google Analytics', categories: ['tracking'], uses: 'google-tag' },
  };
  assert.deepEqual(run({ services: single, providers }).errors, []);
  const errs = (services: Registry['services']) => run({ services, providers }).errors.join(' | ');
  assert.match(
    errs({ ...good, 'google-tag': { ...good['google-tag']!, categories: ['tracking'] } }),
    /must be its users' categories/,
  );
  assert.match(
    errs({ ...good, 'google-tag': { ...good['google-tag']!, consentSignals: undefined } }),
    /needs consentSignals/,
  );
  assert.match(
    errs({ ...good, 'google-tag': { ...good['google-tag']!, ocd: 'Google' } }),
    /no cookies of its own/,
  );
  assert.match(
    errs({ ...good, 'google-ads': { ...good['google-ads']!, provider: 'self' } }),
    /another provider/,
  );
  assert.match(
    errs({ ...good, 'google-ads': { ...good['google-ads']!, uses: 'google-analytics' } }),
    /isn't a requires: "any" library/,
  );
});

test('an override that matches nothing is a warning', () => {
  const { warnings, errors } = run({
    services: { ...SHARED_SERVICES },
    overrides: [{ service: 'cloudflare', item: 'gone', exclude: true }],
  });
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => w.includes('matches nothing')));
});

test('runtime config: first-party items only, prefixes marked', () => {
  const { expanded } = run({
    services: {
      ...SHARED_SERVICES,
      'youtube-nocookie': { categories: ['external-media'], provider: 'self' },
    },
  });
  const config = runtimeConfig(expanded);
  assert.deepEqual(config.categories, ['functionality', 'external-media']);
  assert.deepEqual(config.services.theme!.i, [['theme', 'sessionStorage']]);
  assert.deepEqual(config.services['theme-memory']!.i, [['theme', 'localStorage']]);
  assert.equal(config.services['theme-memory']!.a, 'data-theme-remember');
  assert.equal(config.services.theme!.a, undefined);
  assert.equal(config.services['youtube-nocookie']!.c[0], 'external-media');
});

test('rootAttribute must be a data- attribute', () => {
  const { errors } = run({
    services: { x: { categories: ['functionality'], provider: 'self', rootAttribute: 'onclick' } },
  });
  assert.ok(errors.some((e) => e.includes('rootAttribute must be a data- attribute')));
});

test('retention periods', () => {
  assert.deepEqual(parseRetention('13 months'), { days: 390, known: true });
  assert.deepEqual(parseRetention('1 Year'), { days: 365, known: true });
  assert.deepEqual(parseRetention('session'), { days: null, known: true });
  assert.deepEqual(parseRetention('Unknown'), { days: null, known: false });
});
