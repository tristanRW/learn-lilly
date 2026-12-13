# learn-lilly

**learn.lilly**: interactive learning pages for school, listed by subject, topic, school year (Schulstufe) and level, with filters.

The repository is a copy of the skeleton of [tristanrw.info](https://tristanrw.info) (tristanRW/tristanrwinfo): the same monorepo layout, the consent package, the rules, checks, CI and deployment, with one site. Its look is its own design system, Lilly (`packages/lilly/`), worked out from the interactive pages.

Built with [Astro](https://astro.build) on Node 24, with npm workspaces (one `package-lock.json`). Every site is static HTML/CSS served by a Cloudflare Worker.

## What is where

```
package.json            # workspace root: scripts only (npm workspaces: packages/*, sites/*)
package-lock.json       # the one lockfile; one node_modules at the root
.nvmrc                  # Node 24
docs/                   # rules for every site: code rules, design system, definition of done, development, sites
CLAUDE.md               # instructions for Claude Code (imports docs/)
packages/
├── lilly/              # @tristanrw/lilly — Lilly, the design system of learn.lilly (its README)
├── contour/            # @tristanrw/contour — the skeleton's design system (no longer the look)
├── contour-astro/      # @tristanrw/contour-astro — shared Astro config, contour-serve
└── consent/            # @tristanrw/consent — consent management (docs/consent.md)
sites/
└── main/               # learn.lilly — the learning site (see sites/main/README.md)
```

## Setup

Local development runs in a **dev container** (`.devcontainer/`): Node 24, npm and all tools run inside Docker. Your machine only needs Docker and an editor that supports dev containers.

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine / Podman) and [VS Code](https://code.visualstudio.com/) with the **Dev Containers** extension.
2. Open the repository folder in VS Code and choose **Reopen in Container** (or run "Dev Containers: Reopen in Container").
3. The first start pulls the image, runs `npm ci` (`.devcontainer/post-create.sh`). Then, in the VS Code terminal:

   ```sh
   npm run dev      # the main site on http://localhost:4321 (port forwarded automatically)
   ```

Notes:

- The repository stays on your machine and is mounted into the container, so Git, your editor and your browser see the same files. `node_modules/` lives in a container volume. Don't install packages on the host; use the container terminal.
- To rebuild the environment (e.g. after changing `.devcontainer/`), run "Dev Containers: Rebuild Container".
- Other tools work too: the [Dev Container CLI](https://github.com/devcontainers/cli) (`devcontainer up --workspace-folder .`), GitHub Codespaces, or JetBrains IDEs.

**Without the container:** install Node 24 LTS (see `.nvmrc`), then run `npm ci` and `npm run dev`.

## Commands

Run at the repository root. Each one covers every site; for one site use `npm run <script> -w sites/<name>` (e.g. `npm run build -w sites/main`).

| Command                 | What it does                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Dev server of the site, with live reload (shows drafts)                                                 |
| `npm run build`         | Production build of every site, to `sites/<name>/dist/`                                                 |
| `npm run check`         | Type-check and validate content frontmatter                                                             |
| `npm run check:contour` | Check that `packages/contour/` still fits each site that uses it (none does now)                        |
| `npm run check:dist`    | After `build`: each `dist/` is CSP-clean, every page has Lilly's frame and uses only Lilly's classes    |
| `npm test`              | Unit tests (`packages/consent`)                                                                         |
| `npm run check:consent` | Each site's consent registry is complete and its `consent.generated.json` current (`docs/consent.md`)   |
| `npm run lint`          | ESLint                                                                                                  |
| `npm run format`        | Prettier (write); `format:check` only checks                                                            |
| `npm run tokens`        | Regenerate Contour's `tokens.css`/`tokens.js`/`tokens.d.ts` from `tokens.json`; `tokens:check` compares |

Per site (`npm run … -w sites/<name>`): `preview` (serve `dist/`), `preview:headers` (serve `dist/` with the real headers, as the Worker does).

## Design system

Every page of learn.lilly, the interactive pages included, uses Lilly (`packages/lilly/`): one stylesheet served at `/lilly/lilly.css`, with tokens, the frame (bar, footer), type, components and the styles of the Cookie settings. Its README documents the classes; `preview.html` shows them. To change the design, edit `lilly.css` there and run the checks above. Details: `docs/design-system.md`.

## Adding a site

There is one site for now. A further one follows the steps in `docs/sites.md` (copy the `sites/lab/` template of tristanRW/tristanrwinfo, set its URL, create a Cloudflare Worker).

## Branches and releases

```
dev branch ──PR──▶ main ──PR (tested, reviewed, at intervals)──▶ prod ──▶ every site's Worker
```

- **Dev branches:** all work happens here, one branch per change, based on the latest `main`.
- **`main`:** integration branch. Changes arrive only through pull requests, and CI must pass.
- **`prod`:** production. Merging `main` into `prod` (through a pull request) publishes each site whose files changed.

Neither `main` nor `prod` gets direct commits.

## Deployment

Each site is served by its own **Cloudflare Worker** (static assets, no adapter and no server code), connected to this repository, with the site's folder as its root directory (so production and preview branches use the default deploy and preview commands), production branch `prod`, and a preview URL for every other branch. The settings per Worker are in `docs/sites.md`; each site's `wrangler.jsonc` describes its assets.

## CI

`.github/workflows/ci.yml` runs on every push to `main` and `prod` and on every pull request: `npm ci`, `astro check`, the Contour check (a no-op now), lint, format check, build and the `dist/` check (`lilly-check`) for every site, and Lighthouse CI on the site (`sites/main/lighthouserc.js`: performance ≥ 0.90, the other categories ≥ 0.95, and the console must stay free of errors, on `dist/` served with the real headers, so a CSP violation fails). Dependabot keeps the npm packages and GitHub Actions up to date.
