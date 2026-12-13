# Rules (every site)

These apply to every package and site in the repository. Site-specific rules (languages, content, the privacy policy's text) are in each site's own `CLAUDE.md` and `README.md`.

## Code

- **No client-side JavaScript without a stated reason.** Interactive components go in a site's `src/components/islands/`, hydrated with `client:visible` or `client:idle` (prefer these over `client:load`). A UI framework integration (Preact/Svelte/React) is added only when the first island is needed.
- **Never put secrets in client code.** Only `PUBLIC_`-prefixed env vars reach the browser; secrets never get that prefix (see a site's `.env.example`).
- **Don't add dependencies without asking.** That includes adding a dependency to a package or site that the workspace already has elsewhere.
- No inline `<script>` or `<style>` elements and no `style=""` attributes: each site's CSP (`sites/<name>/public/_headers`) allows only same-origin scripts and styles, with no `'unsafe-inline'`. Lilly is one same-origin stylesheet (`/lilly/lilly.css`). All CSS is emitted as files (`build.inlineStylesheets: 'never'`, set by `contourConfig()`). If a CSP changes, update that site's `public/_headers` (the only place it is defined).
- Styling: only Lilly's classes (`packages/lilly/lilly.css`), written in the markup as its README documents them. The site has no CSS of its own; there is no CSS framework. Add a missing class to Lilly instead. See `docs/design-system.md`. The interactive pages (`sites/main/public/interaktiv/`) keep inline styles for their own content, allowed by their CSP block, and take Lilly's frame and tokens.
- Astro 7 compresses HTML JSX-style: whitespace between inline elements on separate lines is removed. Use `{' '}` where a space is needed.
- Keep `output: 'static'` (from `contourConfig()`). Future server routes use `export const prerender = false` plus an adapter, per route.
- Imports between workspace packages go through package names and their `exports` (`@tristanrw/contour/…`, `@tristanrw/contour-astro/…`), never relative paths into another package.

## Privacy

learn.lilly has its own privacy policy and legal notice (Impressum): `sites/main/src/content/pages/datenschutz.md` (`/datenschutz/`) and `impressum.md` (`/impressum/`), linked as `LEGAL` in `sites/main/src/lib/site.ts`. Both started as copies of tristanrw.info's; the operator is Elisabeth Allmer, and the values in square brackets (office address, e-mail, mail provider, business purpose) are placeholders to fill in before the domain goes public. A change that touches one of the policy's triggers (cookies or storage, a service in `src/consent/registry.ts`, analytics, third-party resources, forms, new providers, a new e-mail provider) is a change to that policy, in the same commit. The consent dialog's own provider (`self` in `packages/consent/src/preset/providers.ts`) links to the same two pages. Every page links to both. Don't add third-party resources without asking first; self-hosting is the default.

## Warnings: never suppress them

Warnings are there for a reason. **Never suppress, filter or silence a warning**, and never re-add a suppression that was removed. This covers every tool: no `onwarn`/`onLog` filters in the Vite/Rolldown config, no lowered `logLevel`, no `eslint-disable` comments, no `@ts-ignore`/`@ts-expect-error`, and no disabled lint rules or quiet flags whose purpose is to hide output.

When a warning appears, work out what causes it. Then either fix the cause, or, if it can't be fixed right away (for example, it comes from a dependency), leave it visible and tell the user what it is. Whether a warning needs an immediate fix depends on the warning; hiding it is never acceptable.

Known warning (not ours, left visible): the build prints a `MODULE_LEVEL_DIRECTIVE` warning about `"use astro:head-inject"` for `.mdx` files. It comes from Astro's MDX output under Vite 8/Rolldown and should go away with an upstream fix.
