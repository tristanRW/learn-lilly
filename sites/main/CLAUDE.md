# CLAUDE.md — sites/main (learn.lilly)

The learning site, **German only**, in its own design system, Lilly (`packages/lilly/`, `docs/design-system.md`). Read `README.md` here first: it describes the list, its entries, the filters and the interactive pages.

- **Rule:** route files in `src/pages/` and views in `src/views/` contain no content. Text belongs in `src/content/`; interface words in `src/lib/words.ts`; subjects, levels and school years in `src/lib/taxonomy.ts`. Never write an internal URL by hand: use `pagePath()`, `toolPath()`, `filteredListPath()` (`src/lib/routes.ts`).
- Every page uses Lilly's classes (`lilly-…`) and `/lilly/lilly.css`, nothing else; Contour is not used for the look. A class the site lacks goes into `packages/lilly/lilly.css` and its README.
- The learning content is the interactive pages in `public/interaktiv/<name>/`, one entry each in `src/content/tools/<name>.md` (README, "Adding an interactive page"). They address the learner as "du"; Austrian school terms (Schulstufe, Klasse, Schularbeit); numbers with a decimal comma.
- Interactive pages are standalone exports with their own CSP block; keep inline scripts and other hosts out (README, "Interactive pages").
- Privacy: the site has its own privacy policy (`src/content/pages/datenschutz.md`) and legal notice (`impressum.md`) (`docs/rules.md`, "Privacy"). The site stores nothing in the browser today. Anything that stores data or loads from another host goes through `src/consent/registry.ts` (`docs/consent.md`) and needs the policy amended (§ 5 storage, § 6 recipients) in the same commit. The site addresses learners with „du“; the legal texts keep „Sie“.
- Dates stay ISO (`2026-12-13`).
