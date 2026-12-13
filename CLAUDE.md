# CLAUDE.md

Monorepo of **learn.lilly**, a learning site: interactive learning pages, listed by subject, topic, school year and level, with filters. A copy of the skeleton of tristanrw.info (tristanRW/tristanrwinfo): static Astro 7, one set of rules and one toolchain; the look is learn.lilly's own design system, Lilly. Node 24 LTS and npm (workspaces, one `package-lock.json`).

| Where                     | What                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `sites/main/`             | learn.lilly — the learning site (German). **Read `sites/main/CLAUDE.md` before changing anything there.**                            |
| `packages/lilly/`         | `@tristanrw/lilly`, **Lilly**, the design system of learn.lilly: one stylesheet, its Astro integration and `lilly-check`             |
| `packages/contour/`       | `@tristanrw/contour`, the Contour design system of the skeleton (no longer the look; `contourConfig()` still takes its Shiki config) |
| `packages/contour-astro/` | `@tristanrw/contour-astro`, the shared Astro config (`contourConfig()`) and `contour-serve`                                          |
| `packages/consent/`       | `@tristanrw/consent`, consent management for every site: registry, checks, consent manager, banner, dialog. See `docs/consent.md`    |
| `docs/`                   | Cross-site rules (imported below)                                                                                                    |
| root `package.json`       | Workspace root: scripts only (`npm run dev`, `build`, `check`, `lint`, … for every site)                                             |

Rules that hold for every site and package (they are imported here and are the only copy):

@docs/rules.md
@docs/design-system.md
@docs/definition-of-done.md
@docs/development.md
@docs/sites.md
@docs/consent.md
