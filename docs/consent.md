# Consent: cookies, storage and third parties (every site)

Every site manages consent with `@tristanrw/consent` (`packages/consent/`). Nothing that stores data in a visitor's browser or loads from another host gets into a site except through it: each such thing is a **service** in the site's registry, the build fills in and checks the details, and in the browser the consent manager lets a service run only once its categories are granted. `docs/consent-inventory.md` records what the sites had when this was built and the decisions taken.

## What is where

| Where                                             | What                                                                                                                                                                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sites/<name>/src/consent/registry.ts`            | The site's services: the one file to edit. Hand-written, typed (`defineRegistry`).                                                                                                                                                                   |
| `sites/<name>/src/consent/consent.generated.json` | The registry expanded: every item, provider, retention, claim. Written by the build; **review its diff and commit it**.                                                                                                                              |
| `packages/consent/src/`                           | Expansion (`expand.ts`), the build check (`check.ts`), the consent ID (`consent-id.ts`), decisions (`decision.ts`), texts (`texts.ts`)                                                                                                               |
| `packages/consent/src/runtime/`                   | The consent manager (`manager.ts`) and `consentStorage` (`storage.ts`) for the site's own scripts                                                                                                                                                    |
| `packages/consent/src/components/`                | `ConsentHead`, `CookieSettings` (dialog), `ConsentBanner`, `CookieDeclaration` (the declaration page), `ConsentEmbed`                                                                                                                                |
| `packages/consent/src/preset/`                    | Shared services (`theme`, `theme-memory`, `cloudflare`; `LANGUAGE_SERVICE` for bilingual sites), the site itself as provider `self` (shown as the site's address, linked to the legal notice), Cloudflare's exclusions, URL claims of common vendors |
| `packages/consent/vendor/ocd/`                    | The Open Cookie Database snapshot (Apache-2.0), its licence and `ocd.lock.json` (commit, date, SHA-256)                                                                                                                                              |
| `packages/contour/components/`                    | The look: ConsentBanner, CookieSettings, ConsentEmbed (`ct-consent`, `ct-dialog`, `ct-switch`, `ct-embed`)                                                                                                                                           |

A site wires it up in four places: `consent({ registry })` first among the integrations in `astro.config.mjs`; `/// <reference types="@tristanrw/consent/virtual" />` in `src/env.d.ts`; `<ConsentHead />` in the head (after the theme script); `CookieSettings` and `ConsentBanner` at the end of `<body>` and a footer button `data-cookie-settings` (a link to the declaration page without JavaScript). The declaration page renders `<CookieDeclaration lang>`: `/de/cookies/` and `/en/cookies/` on the main site and on legames, `/cookies/` on lab.

**The cookie declaration is shared.** Like the privacy policy, it covers every site: `CookieDeclaration` lists the services of all sites in `SITES` (`packages/consent/src/preset/sites.ts`), each with the sites it is used on, so every site's declaration page shows the same list. The integration reads the other sites' committed `consent.generated.json` (this site's own is expanded fresh) and serves the merge as `declaration` from `virtual:tristanrw-consent` (`src/declaration.ts`). A service ID means one service everywhere: the same ID with different details on two sites fails the build, as does a site missing from `SITES`. The page links to the site's own Cookie settings (`#cookie-settings`, `data-cookie-settings`): the browser keeps a decision per site, so the settings, the dialog and the banner stay per site and list only that site's services. After changing one site's registry, build it and commit its `consent.generated.json`; the other sites pick it up on their next build (`check:consent` catches a stale file).

## Categories

| Category             | Slot | Shown as              | Needs consent |
| -------------------- | ---- | --------------------- | ------------- |
| `strictly-necessary` | 0    | Necessary (always on) | no            |
| `functionality`      | 1    | Preferences           | yes           |
| `tracking`           | 2    | Statistics            | yes           |
| `targeting`          | 3    | Marketing             | yes           |
| `external-media`     | 4    | External media        | yes           |

Only the categories that have a service are shown. **While a site has only strictly necessary services there is no banner and no stored decision**: the dialog and the declaration page list what is stored, with one Close button. The first optional service brings the banner, the switches and the `cookieConsent` record with it, without further code. Every site has one: remembering the theme (and, on the main site, the language) across visits is a preference, see below.

A service that keeps a visitor's explicit choice **for the session** (sessionStorage, or a session cookie) is strictly necessary; write the reason in `necessaryReason`, for the legal review. Remembering the same choice for **later visits** is not: the Article 29 Working Party's Opinion 04/2012 on the consent exemption (3.6, user-interface customisation) covers only session or short-term storage of such a preference, so a persistent theme or language goes under `functionality` (Preferences) and waits for consent. That is why the theme is two services, `theme` (necessary, `sessionStorage`) and `theme-memory` (Preferences, `localStorage`), and why `language` (main site) is a preference. Without consent both controls still work for the visit. Statistics without cookies still go under `tracking`.

Code that can't call the consent API learns a service's state from an attribute on `<html>`: a service's `rootAttribute` (a `data-` attribute) is set by the manager while the service may run. Contour's theme switch writes `localStorage` only while `data-theme-remember` is present (`theme-memory`'s attribute), and `sessionStorage` always; it knows nothing about consent.

## Adding a service

1. Look it up in the Open Cookie Database: `node packages/consent/bin/consent.ts ocd-search <vendor>`.
2. Add it to the site's `registry.ts`: its `categories`, `ocd` (the platform name, which fills in items and the provider) or `items` by hand, `provider` (a key into `providers`, or `self`), `name` and `description` per locale, and `claims` — the URL patterns it loads from — unless the claims preset has it (`google-analytics`, `youtube-nocookie`, `vimeo`, …: `src/preset/claims.ts`).
3. Missing facts fail the build with a list of what to fill in: a provider without a privacy policy URL, a third-country transfer without its safeguard, an item without a German description (`src/translations.de.ts` has drafts for the rows the sites use), a category that the database contradicts. Database rows that don't apply go in `overrides` (`exclude`, or a corrected `retention`/`description`).
4. Tag every element that belongs to it: `data-cookie-consent="<service>"`, scripts with `type="text/plain"`, other elements with `data-src` (`data-srcset`, `data-href`, `data-poster`) instead of the live attribute. The manager turns them live, scripts in document order. An embed in MDX is `<ConsentEmbed service="…" src="…" title="…" lang="…" />`: a placeholder with "Load this once" and "Always allow <category>", no preview image.
5. Raise `policyVersion` when a service or a purpose is added: every visitor is asked again. (A new service in a category that was already granted is asked again anyway: each category's decision carries a hash of its service list.)
6. Build, review the diff of `consent.generated.json`, run `npm run check:consent`, and check whether the privacy policy needs amending (`sites/main/CLAUDE.md`, "Privacy policy": § 6 describes kinds of storage and refers to the shared declaration for the items) in the same commit.

The site's own scripts store through `consentStorage` (`@tristanrw/consent/storage`): `consentStorage.set('<service>', '<item>', value)` writes only if the item is registered for that service and the service may run. ESLint forbids the direct routes in `sites/*/src`, `sites/*/public` and `packages/contour-astro/src`: `document.cookie`, `localStorage.setItem`/`removeItem`/`clear`, `sessionStorage`, `indexedDB`, creating `script`/`iframe` elements, `import()` of an absolute URL. Contour's theme code is the one exception (Contour is an export and not linted): its `theme` keys are registered as the services `theme` and `theme-memory`, and the localStorage write is gated by `data-theme-remember`.

## What the build checks

At startup the integration expands the registry (errors stop the build, warnings are printed) and writes `consent.generated.json` when it changed. After the build it reads every HTML and CSS file of `dist/` and fails on:

- an element loading from another host (`script`, `iframe`, `img`, `link`, `video`, `audio`, `source`, `object`, `embed`, …) without `data-cookie-consent`, or with a tag that names no service (for an embed in content the message points to `<ConsentEmbed>` in MDX);
- a tagged element with a live `src`/`href` instead of `data-src`, a tagged script that is not `type="text/plain"`;
- inline code that calls a registered library's globals or matches a service's `calls` without its tag; a `<meta http-equiv="refresh">` to another host; `url()` or `@import` of another host in CSS.

With `urlCheck: 'warn'` (the default; `'fail'` or `'off'`) it also warns when a tagged element's URL resolves to a different service by the claims. It writes `dist/.consent-manifest.json` (which routes have which tagged elements). `npm run check:consent` (`consent check` in each site) expands the registry again and fails if `consent.generated.json` is not what the build would write.

## In the browser

Nothing is written before the visitor does something. Each write in the repository is tied to an action: the theme switch (Contour's `bundle.js`: `sessionStorage`, plus `localStorage` with Preferences), a language pick (`@tristanrw/consent/language-choice`, through `consentStorage`, only with Preferences; the service is the shared `LANGUAGE_SERVICE`) and a decision in the banner or dialog (`cookieConsent`). Until then nothing is stored, the theme follows the system setting and `/` follows the browser's languages; both are read in the browser, not stored. Keep it that way: a new write belongs to an action and to a registered item.

`ConsentHead` puts the expanded registry in a `<meta name="cookie-consent">` (the CSP forbids inline scripts) and loads the manager as a same-origin module. The manager:

- deletes the old key `consent` (the previous Cookie settings);
- reads `cookieConsent` from localStorage and checks it: the consent ID must be the one computed from the record's fields, the policy version current, the decision younger than `consentLifetimeDays` (180), each category's service hash unchanged. Anything else counts as undecided — **fail closed**, never granted;
- activates the tagged elements the decision allows, also those added later (a `MutationObserver`);
- shows the banner while a category in use is undecided. The banner is a few sentences and three buttons of equal weight; it names no category, service or cookie (that is the dialog's and the declaration page's job), only a transfer outside the EU when an optional service makes one; the dialog opens from every `[data-cookie-settings]`, the banner's Settings and `#cookie-settings` in the address;
- honours Global Privacy Control: with the signal, Statistics and Marketing start rejected and "Accept all" leaves them rejected; a switch in the dialog still turns them on;
- on every decision, deletes the first-party items of every service that may not run (cookies on the site's domains, local and session storage, by name or prefix; also keys an earlier version of the site wrote without consent), and on a withdrawal reloads, so nothing already running stays;
- sets each service's `rootAttribute` on `<html>` while the service may run.

`window.cookieConsent` is the API for site scripts: `has(serviceOrCategory)`, `load(service, url, attrs)` (adds a script or iframe only if the service may run), `id()`, `state()`, `onChange(listener)`, `openSettings()`. Events on `document`: `consent:ready`, `consent:change`.

### The stored record and the consent ID

```json
{
  "v": 1,
  "policyVersion": 1,
  "hash": { "tracking": "…" },
  "ts": "2026-12-07T10:00:00Z",
  "categories": { "tracking": "granted" },
  "gpc": false,
  "method": 3,
  "consentID": "…"
}
```

The consent ID is 64 hex digits: a 32-digit core and the first 32 digits of the core's SHA-256. The core, in order:

| Digits | Field                                                                                                                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 11     | check value over the rest of the core                                                                                                                                                     |
| 1      | format (1)                                                                                                                                                                                |
| 3      | `policyVersion`                                                                                                                                                                           |
| 8      | seconds since 2025-01-01T00:00:00Z                                                                                                                                                        |
| 4      | categories, 2 bits each at fixed positions (necessary 0, functionality 1, tracking 2, targeting 3, external media 4): 0 undecided or not in use, 1 denied, 2 granted (necessary always 2) |
| 1      | flags: GPC bit and method (1 accept all, 2 reject all, 3 dialogue, 4 embed, 5 expiry)                                                                                                     |
| 4      | fingerprint of the category hashes                                                                                                                                                        |

The ID is shown in the dialog with a Copy button, so a visitor can quote it. It is a reference code, not proof of who decided: there is **no consent log** (the sites have no server). To read one:

```sh
node packages/consent/bin/consent.ts decode <id>                 # what it encodes, and whether it is intact
node packages/consent/bin/consent.ts verify <id> <record.json>   # whether it belongs to a stored record
```

## Consent signals (Google Consent Mode and the like)

A shared library used by services in different categories (one `gtag.js` for Analytics and Ads) is a service with `requires: 'any'`: it loads as soon as **any** of its users' categories is granted. From then on the library itself has to know, per category, what it may do, or Ads would run on a visitor who only allowed Statistics. That knowledge travels through the vendor's own consent interface, named in `consentSignals`, and an adapter in the consent manager drives it. No adapter exists yet (`SIGNAL_ADAPTERS` in `packages/consent/src/expand.ts` is empty), so the expansion refuses such a library. That is the only gap in the consent system here. A library per category (or one service per vendor product, each with its own category) needs no adapter and works today.

Blocking and delaying are not affected by any of this: a library and the scripts that call it are tagged and stay `type="text/plain"` until their categories are granted, whatever the library is.

### What a Google Consent Mode adapter needs

1. **The adapter** (`packages/consent/src/runtime/signals/google-consent-mode.*`), loaded by the manager before it activates anything: it sends the defaults, then an update from the stored decision, and another update on every change. It calls `gtag()`, so it is subject to the lint question in the next section.
   - defaults, before the library runs: `gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', functionality_storage: 'denied', personalization_storage: 'denied', security_storage: 'granted', wait_for_update: 500 })`;
   - per category: `tracking` → `analytics_storage`; `targeting` → `ad_storage`, `ad_user_data`, `ad_personalization`; `functionality` → `functionality_storage`, `personalization_storage`; `security_storage` stays granted;
   - with `ad_storage` denied, `gtag('set', 'ads_data_redaction', true)`; `url_passthrough` stays off (it would carry identifiers in links).
2. **The manager** runs the adapter for every service whose runtime entry carries `s`, before `activateAll()`, and on withdrawal sends the `denied` update before it deletes items and reloads. The order matters: tagged scripts stay `type="text/plain"` until the manager activates them, so the defaults always come first.
3. **The expansion** lists `'google-consent-mode'` in `SIGNAL_ADAPTERS`; the other `requires: 'any'` rules stay (the library has `globals`, its users have `uses` and their own tags, inline `gtag('config', …)` calls are tagged with the user's service and matched by its `calls`).
4. **Only basic consent mode.** The library waits for a granted category, as every gated service does. Google's "advanced" mode, where `gtag.js` loads before any decision and sends cookieless pings, would be loading a third party without consent and is not offered.
5. **Tests:** unit tests for the mapping and the order of calls; a browser test that the first request to Google carries the denied state (`gcs=G100`) and that no `_ga*` cookie appears before Statistics is granted. That needs the Playwright suite (below).
6. **The privacy policy** names Google (provider, purposes, the transfer to the USA under the Data Privacy Framework), like any new provider.

## Google's `gtag()` and the lint rules (not a consent question)

Any use of a Google tag on these sites, with or without consent management and with or without an adapter, needs Google's command function, and that function clashes with the repository's lint rules. Google's tag is driven through a queue, `window.dataLayer`, and Google's snippet defines the function as

```js
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
```

`gtag.js` treats only a pushed **`arguments` object** as a command (`gtag('config', 'G-…')`, `gtag('consent', …)`). An ordinary array or object in the queue is read as a data-layer event, so the obvious rewrite, `const gtag = (...args) => dataLayer.push(args)`, silently does nothing. There is no way to create an `arguments` object without writing `arguments`. (`new Function(…)` would need `'unsafe-eval'`, which the CSP rightly forbids; the snippet can't be inline either, so it lives in a same-origin file of the site.)

Writing `arguments` in TypeScript is an error under `prefer-rest-params`. The rule comes from typescript-eslint's `eslint-recommended` layer (`tseslint.configs.recommended` in `eslint.config.js`), which switches it on for `.ts` files only. The repository's rule against hiding warnings (`docs/rules.md`, "Warnings") excludes the usual ways out: no `eslint-disable` comment, no disabled rule. Writing the file as `.js`, where the rule happens not to apply, would get the same result by the back door, so it isn't done without a decision either.

So before the first Google tag, the site owner decides (it touches `docs/rules.md`): either a file-scoped exception in `eslint.config.js` for exactly the one file that defines `gtag()`, turning off `prefer-rest-params` there with a comment saying why, and a sentence in `docs/rules.md` naming it as the only permitted exception; or that file kept as plain `.js` on purpose, also recorded in `docs/rules.md`. Either way the definition is one line in one file, shared by the site's tagged config script and, if there is one, the consent-mode adapter.

## The Open Cookie Database

The snapshot in `packages/consent/vendor/ocd/` is the source of cookie names, retention and data controllers; `ocd.lock.json` pins its commit and SHA-256, which is checked on every load. To update it:

```sh
node packages/consent/bin/consent.ts ocd-update   # downloads the latest commit, rewrites the lock
npm run build                                     # each site rewrites consent.generated.json
```

Then review the diffs (a vendor renaming a cookie shows up there), adjust overrides, amend the privacy policy if a declared item changed, and commit. The dialog names the snapshot's date with the attribution the licence asks for. A monthly job for this is not set up yet.

## Texts and legal review

The interface words (both languages) are in `packages/consent/src/texts.ts`, the German item descriptions for database rows in `src/translations.de.ts`, the declaration page's introductions in each site's `cookies` page (the list itself and its introduction are shared, in `texts.ts`). All of it is a draft for legal review, like the privacy policy, which has to describe the same services (`sites/main/CLAUDE.md`, "Privacy policy"). Cloudflare's cookies are declared as possible (`cloudflare` service); the rows for features the sites don't use (Load Balancing, Waiting Room, the old `__cfduid`, …) are excluded in `SHARED_OVERRIDES` — if one of them is switched on in the dashboard, remove its exclusion.

## Not built yet

- A runtime test suite in a real browser (Playwright: banner, each decision path, withdrawal, GPC, a crawl for undeclared storage). Needs Playwright, a new dependency.
- A Markdown content plugin that would turn raw embeds into placeholders: Astro 7's Markdown processor needs `@astrojs/markdown-satteri` for that, a new dependency. Until then the build fails on a raw embed and `<ConsentEmbed>` in MDX is the way.
- Consent signals (above), a consent log, the monthly database update job.
