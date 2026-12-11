# CLAUDE.md — sites/main (learn.lilly)

The learning site, **German only**, on the shared design system (`docs/design-system.md`). Read `README.md` here first: it describes the learning pages, the facets and filters, and the interactive tools.

- **Rule:** route files in `src/pages/` and views in `src/views/` contain no content. Text belongs in `src/content/`; interface words in `src/lib/words.ts`; subjects, levels and school years in `src/lib/taxonomy.ts`. Never write an internal URL by hand: use `pagePath()`, `lessonPath()`, `filteredLessonsPath()`, `interactivePath()` (`src/lib/routes.ts`).
- Learning pages address the learner as "du". Short paragraphs, sections from `##`, formulas in plain Unicode (K₁² + K₂² = H²), numbers with a decimal comma (7,21 cm), Austrian school terms (Schulstufe, Klasse, Schularbeit).
- A new learning page: copy `src/content/_templates/lessons.md`. A `topic` groups pages: reuse the exact spelling of an existing topic when it fits.
- Interactive tools are standalone exports in `public/interaktiv/` with their own CSP block; keep inline scripts and other hosts out (README, "Interactive tools"). They and the overview at `/` share `public/lilly/lilly.css` (README, "The look of the interactive tools") and are the one place outside Contour's styling rules.
- Privacy: the site has its own privacy policy (`src/content/pages/datenschutz.md`) and legal notice (`impressum.md`) (`docs/rules.md`, "Privacy"). Anything that stores data or loads from another host goes through `src/consent/registry.ts` (`docs/consent.md`) and needs the policy amended (§ 5 storage, § 6 recipients) in the same commit. The site addresses learners with „du“; the legal texts keep „Sie“.
- Dates stay ISO (`2026-12-10`).
