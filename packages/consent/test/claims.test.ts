import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveUrl, matchesClaim, specificity } from '../src/claims.ts';

test('claims: host wildcards, paths, query prefixes, specificity', () => {
  assert.equal(
    matchesClaim('https://www.google-analytics.com/g/collect', '*.google-analytics.com/*'),
    true,
  );
  assert.equal(matchesClaim('https://google-analytics.com/g', '*.google-analytics.com/*'), false);
  assert.equal(
    matchesClaim(
      'https://www.googletagmanager.com/gtag/js?id=AW-1',
      'www.googletagmanager.com/gtag/js?id=AW-',
    ),
    true,
  );
  assert.equal(
    matchesClaim(
      'https://www.googletagmanager.com/gtag/js?id=G-1',
      'www.googletagmanager.com/gtag/js?id=AW-',
    ),
    false,
  );
  assert.ok(specificity('a.com/x/*')[1] > specificity('a.com/*')[1]);
  const claims = [
    { service: 'tag', pattern: 'www.googletagmanager.com/gtag/js*' },
    { service: 'ads', pattern: 'www.googletagmanager.com/gtag/js?id=AW-' },
  ];
  assert.deepEqual(resolveUrl('https://www.googletagmanager.com/gtag/js?id=AW-1', claims), ['ads']);
  assert.deepEqual(resolveUrl('https://www.googletagmanager.com/gtag/js?id=G-1', claims), ['tag']);
  assert.deepEqual(resolveUrl('https://other.org/', claims), []);
});
