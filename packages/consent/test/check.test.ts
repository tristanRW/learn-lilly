import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkDist, matchesCall } from '../src/check.ts';
import { expand } from '../src/expand.ts';
import { loadOcd } from '../src/ocd.ts';
import type { Registry } from '../src/types.ts';

const registry: Registry = {
  policyVersion: 1,
  consentLifetimeDays: 180,
  urlCheck: 'warn',
  locales: ['en'],
  services: {
    'youtube-nocookie': { categories: ['external-media'] },
    'google-tag': {
      categories: ['tracking'],
      requires: 'any',
      provider: 'Google',
      globals: ['gtag', 'dataLayer'],
    },
    'google-analytics': { ocd: 'Google Analytics', categories: ['tracking'], uses: 'google-tag' },
    'google-ads': { ocd: 'Google Ads', categories: ['targeting'] },
    'cdn-necessary': {
      categories: ['strictly-necessary'],
      provider: 'self',
      claims: ['cdn.example.org/lib/*'],
    },
  },
  providers: {
    Google: {
      company: 'Google Ireland Ltd.',
      privacyPolicyUrl: 'https://policies.google.com/privacy',
    },
  },
};
const result = expand(registry, loadOcd());
assert.deepEqual(result.errors, []);

function dist(html: string, css = '') {
  const dir = mkdtempSync(join(tmpdir(), 'consent-'));
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html><html><head></head><body>${html}</body></html>`,
  );
  mkdirSync(join(dir, '_astro'));
  writeFileSync(join(dir, '_astro', 'a.css'), css);
  return checkDist(dir, result.expanded, 'https://example.com');
}
const clean = (html: string, css = '') => assert.deepEqual(dist(html, css).errors, [], html);
const fails = (html: string, pattern: RegExp, css = '') => {
  const { errors } = dist(html, css);
  assert.ok(
    errors.some((e) => pattern.test(e)),
    `${pattern} for ${html}: ${errors.join(' | ')}`,
  );
};

test('first-party and inert markup passes', () => {
  clean(
    '<script type="module" src="/_astro/a.js"></script><img src="/a.png" srcset="/a.png 1x, /b.png 2x"><a href="https://other.org/">link</a>',
  );
  clean(
    '<link rel="canonical" href="https://other.org/"><link rel="stylesheet" href="/_astro/a.css">',
  );
  clean('<script type="application/ld+json">{"gtag":1}</script>');
});

test('untagged third-party resources fail', () => {
  fails(
    '<script src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>',
    /without a service tag/,
  );
  fails('<iframe src="https://www.youtube.com/embed/x"></iframe>', /without a service tag/);
  fails('<img srcset="/a.png 1x, https://cdn.other.org/b.png 2x">', /without a service tag/);
  fails('<link rel="preconnect" href="https://fonts.gstatic.com">', /without a service tag/);
  fails('<link rel="dns-prefetch" href="//fonts.gstatic.com">', /without a service tag/);
  fails('<meta http-equiv="refresh" content="0; url=https://other.org/">', /refresh/);
});

test('tags must name a registered service and must not leave live addresses', () => {
  fails(
    '<iframe data-cookie-consent="nope" data-src="https://x.org/"></iframe>',
    /no such service/,
  );
  fails(
    '<iframe data-cookie-consent="external-media" data-src="https://x.org/"></iframe>',
    /no such service/,
  );
  fails(
    '<iframe data-cookie-consent="youtube-nocookie" src="https://www.youtube-nocookie.com/embed/x"></iframe>',
    /live src/,
  );
  fails(
    '<script data-cookie-consent="google-tag" src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>',
    /type="text\/plain"/,
  );
  clean(
    '<iframe data-cookie-consent="youtube-nocookie" data-src="https://www.youtube-nocookie.com/embed/x"></iframe>',
  );
  clean(
    '<script type="text/plain" data-cookie-consent="google-tag" src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>',
  );
  // A necessary third-party resource carries its tag and loads at once.
  clean(
    '<script data-cookie-consent="cdn-necessary" src="https://cdn.example.org/lib/x.js"></script>',
  );
});

test('inline scripts: tracking globals need a tag, libraries are never the tag', () => {
  fails('<script>gtag("config", "G-1")</script>', /untagged inline script uses gtag/);
  fails(
    '<script>window.dataLayer = window.dataLayer || []; dataLayer.push({})</script>',
    /untagged inline script/,
  );
  fails(
    '<script type="text/plain" data-cookie-consent="google-tag">gtag("js", new Date())</script>',
    /tagged with the library/,
  );
  clean(
    '<script type="text/plain" data-cookie-consent="google-analytics">gtag("config", "G-1")</script>',
  );
  clean('<script>const settings = { gtagLike: 1 }</script>');
});

test('optional URL check warns, never fails, at "warn"', () => {
  const { errors, warnings } = dist(
    '<iframe data-cookie-consent="youtube-nocookie" data-src="https://player.vimeo.com/video/1"></iframe>',
  );
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => /doesn't match the claims/.test(w)));
  const inline = dist(
    '<script type="text/plain" data-cookie-consent="google-analytics">gtag("config", "AW-123")</script>',
  );
  assert.ok(inline.warnings.some((w) => /makes a call of "google-ads"/.test(w)));
  const specific = dist(
    '<script type="text/plain" data-cookie-consent="google-analytics" src="https://www.google.com/pagead/conversion.js"></script>',
  );
  assert.ok(
    specific.warnings.some(
      (w) => /doesn't match the claims/.test(w) || /more specifically/.test(w),
    ),
  );
});

test('CSS may not load from other hosts', () => {
  clean('', 'a{background:url(/x.png)} b{mask:url("data:image/svg+xml,%3Csvg%3E")}');
  fails('', /CSS can't wait/, '@import url("https://fonts.googleapis.com/css2?family=X");');
  fails('', /CSS can't wait/, 'a{background:url(https://cdn.other.org/x.png)}');
});

test('the manifest lists the services per route', () => {
  const { manifest } = dist(
    '<iframe data-cookie-consent="youtube-nocookie" data-src="https://www.youtube-nocookie.com/embed/x"></iframe>',
  );
  assert.deepEqual(manifest, { '/': ['youtube-nocookie'] });
});

test('call signatures', () => {
  assert.equal(matchesCall("gtag('config', 'AW-123')", 'gtag("config", "AW-*")'), true);
  assert.equal(matchesCall('gtag("config", "G-123")', 'gtag("config", "AW-*")'), false);
});
