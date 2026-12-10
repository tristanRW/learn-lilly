# CLAUDE.md

Monorepo of **learn.lilly**, a learning site: learning pages grouped by subject, topic, school year and level, with filters, plus standalone interactive tools. A copy of the skeleton of tristanrw.info (tristanRW/tristanrwinfo): static Astro 7, one design system, one set of rules and one toolchain. Node 24 LTS and npm (workspaces, one `package-lock.json`).

| Where                     | What                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `sites/main/`             | learn.lilly — the learning site (German). **Read `sites/main/CLAUDE.md` before changing anything there.**                         |
| `packages/contour/`       | `@tristanrw/contour`, the Contour design system (an export, replaced as a whole)                                                  |
| `packages/contour-astro/` | `@tristanrw/contour-astro`, the shared Astro components, helpers, config and checks                                               |
| `packages/consent/`       | `@tristanrw/consent`, consent management for every site: registry, checks, consent manager, banner, dialog. See `docs/consent.md` |
| `docs/`                   | Cross-site rules (imported below)                                                                                                 |
| root `package.json`       | Workspace root: scripts only (`npm run dev`, `build`, `check`, `lint`, … for every site)                                          |

Rules that hold for every site and package (they are imported here and are the only copy):

@docs/rules.md
@docs/design-system.md
@docs/definition-of-done.md
@docs/development.md
@docs/sites.md
@docs/consent.md
