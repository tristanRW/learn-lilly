# Consent inventory (Phase 0)

Phase 0 of the cookie-consent handover (`docs/handovers/handover-cookie-consent.md`, untracked in the main checkout). Taken 2026-12-07 on branch `claude/consent-management-rework-6fc67f`, from the code. The runtime crawl (§3.2: Playwright on the built sites) is **not done yet**; it needs Playwright, a new dependency (decision below). Anything not determinable from the repository is marked **unknown**.

## 1. Existing consent solution

| Question                   | Finding                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banner / CMP               | Own, main site only. `sites/main/src/components/ConsentBanner.astro` (reminder strip, one button) and `CookieSettings.astro` (a `<dialog>` listing the three keys, one "Accept" button), driven by `sites/main/src/scripts/cookie-settings.js`. Contour has the matching `ct-consent` and `ct-dialog` classes (`packages/contour/components/ConsentBanner/`, `CookieSettings/`). |
| Stored decision            | localStorage `consent` = `"necessary"`, no timestamp, no lifetime, written on "Accept".                                                                                                                                                                                                                                                                                          |
| Categories, tag attributes | None. There is nothing to gate; the dialog only declares necessary storage.                                                                                                                                                                                                                                                                                                      |
| Consent logs               | None.                                                                                                                                                                                                                                                                                                                                                                            |
| lab.tristanrw.info         | No banner, no dialog, no "Cookie settings" link. Its footer links to the main site's privacy policy and legal notice.                                                                                                                                                                                                                                                            |

## 2. Everything that loads, stores or reads data

| What                                                               | Where                                                                                   | Sites     | Notes                                                                                                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| localStorage `theme`                                               | `packages/contour/components/theme-init.js` (read), `bundle.js` (read, write on toggle) | main, lab | Written only when the visitor uses the theme toggle. Contour is an export: its storage code can't be routed through a consent API without changing Contour. |
| localStorage `lang`                                                | `sites/main/src/scripts/language-choice.js` (write), `language-redirect.js` (read)      | main      | Written only on a pick in the language dropdown.                                                                                                            |
| localStorage `consent`                                             | `sites/main/src/scripts/cookie-settings.js`                                             | main      | The old decision. To be deleted on first load (Phase 6).                                                                                                    |
| `navigator.languages`                                              | `language-redirect.js`                                                                  | main      | Read in the browser, not stored, not sent. Not device storage.                                                                                              |
| Cookies, sessionStorage, IndexedDB, Cache Storage, service workers | —                                                                                       | —         | None in the code.                                                                                                                                           |
| Third-party scripts, iframes, images, fonts, CSS                   | —                                                                                       | —         | None. CSP is `default-src 'self'` on both sites (`public/_headers`); fonts are self-hosted by Contour.                                                      |
| External `<a href>` links                                          | creativecommons.org (imprint), dsb.gv.at (privacy policy)                               | main      | Plain links, load nothing; not in scope of the HTML check.                                                                                                  |
| Cloudflare edge cookies (`__cf_bm`, `cf_clearance`)                | Hosting layer                                                                           | main, lab | Named in privacy § 6 as possible. Whether Bot Fight Mode / challenges are on: **unknown** (dashboard).                                                      |
| Cloudflare Web Analytics / Zaraz                                   | Hosting layer                                                                           | main, lab | **Unknown** (dashboard). An injected beacon would be blocked by the CSP (`script-src 'self'`) anyway.                                                       |

## 3. Classification proposal

| Service ID   | Categories           | `ocd`        | Items                                         | Sites     | Borderline?                                                                                                              |
| ------------ | -------------------- | ------------ | --------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------ |
| `consent`    | `strictly-necessary` | —            | `cookieConsent` (localStorage, 6 months)      | main, lab | no                                                                                                                       |
| `theme`      | `strictly-necessary` | —            | `theme` (localStorage, persistent)            | main, lab | Yes: theme preference. Stores only an explicit choice (toggle click), so necessary per §3.3; `necessaryReason` recorded. |
| `language`   | `strictly-necessary` | —            | `lang` (localStorage, persistent)             | main      | Yes: language preference. Same reasoning as `theme`.                                                                     |
| `cloudflare` | `strictly-necessary` | `Cloudflare` | from the database (`__cf_bm`, `cf_clearance`) | main, lab | Usually necessary (security). Only if the edge actually sets them.                                                       |

**Result: no service needs consent.** `functionality`, `tracking`, `targeting` and `external-media` have no service, so (decision §4.1 default) none is shown, and no element needs a `data-cookie-consent` tag today. The framework is still worth building so that the first optional service can only arrive through it, but the banner question (decision A below) follows from this.

## 4. Site facts

- Astro 7, `output: 'static'`, Cloudflare Workers (static assets, no Worker script). Heads: `sites/main/src/components/BaseHead.astro` / `layouts/BaseLayout.astro`; `sites/lab/src/layouts/BaseLayout.astro`.
- Languages: main de + en; lab en only.
- Markdown/MDX raw embeds: none. Framework islands: none (no UI framework integration).
- Sveltia CMS leftovers: **none found** (`docs/migration-inventory.md` agrees).
- Monorepo: done (npm workspaces). The shared package goes to `packages/consent` (`@tristanrw/consent`), per handover §8.
- Privacy policy: `sites/main` `/de/datenschutz/` (binding), `/en/privacy/`; § 6 describes the storage. No cookie declaration page yet.
- Worker / Pages Function endpoint for a consent log: none (static-assets-only Workers; adding one is a deployment change).

## 5. Conflicts between the handover and this repository's rules

1. **Inline consent manager (§7.1).** The CSP forbids inline scripts (`docs/rules.md`). The manager becomes a blocking same-origin file in `<head>`, like `theme-init.js`; its service map is generated into that file at build time.
2. **Lint ban on direct storage (§6.2).** Contour's `theme` code uses localStorage directly and Contour is excluded from ESLint and replaced as a whole. `theme` is registered as an item of the necessary `theme` service instead of being routed through `consentStorage`.
3. **Banner with Accept / Reject / Settings when nothing is optional** would ask for consent to nothing (decision A).
4. **Banner and dialogue UI** need Contour additions (three equal buttons, category toggles, service/cookie tables), made in `packages/contour/` following its change procedure.
5. **New dependencies** (Playwright for the runtime suite and inventory crawl; the Open Cookie Database snapshot, a vendored data file from GitHub, Apache-2.0) need the user's go-ahead (`docs/rules.md`).

## 6. Decisions (§4 of the handover)

Defaults taken unless the user says otherwise: categories shown only when in use; lifetime 6 months; re-consent on a new service in an accepted category or a raised `policyVersion`; no consent log; GPC honoured; cookieless analytics would go under `tracking`; German translations drafted for review; texts de + en (lab: en), drafts for legal review; no third-party CMP; TypeScript registry; no tag managers; optional URL check `"warn"`.

Decided by the user (2026-12-07):

- **A — banner:** only once a service needs consent; the dialog and the declaration page exist on both sites.
- **Theme and language (revised the same day):** remembering them across visits is not strictly necessary (Art. 29 WP Opinion 04/2012, 3.6, exempts only session storage of a UI preference). The theme is kept for the visit in sessionStorage (`theme`, necessary) and remembered in localStorage only with Preferences consent (`theme-memory`); `language` is a preference. So both sites now have the banner. The table above records the state before.
- **B — scope:** the framework (package, registry, build checks, manager, banner, dialog, declaration pages, embed placeholder, GPC). The Playwright runtime suite, the inventory crawl and the monthly database job come in a later change.
- **C — Open Cookie Database:** vendored in `packages/consent/vendor/ocd/` (Apache-2.0, pinned by commit and SHA-256).
- **D — Cloudflare dashboard:** not known. Cloudflare's security cookies are declared as possible (strictly necessary); rows for features the sites don't use are excluded (`SHARED_OVERRIDES`).

How it works now: `docs/consent.md`.
