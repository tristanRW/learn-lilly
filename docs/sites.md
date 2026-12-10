# Sites: layout, deployment, adding one

Each site is a workspace package under `sites/<name>/` with its own pages, content, `public/`, Astro config, `wrangler.jsonc` and build output (`sites/<name>/dist/`). All of them depend on `@tristanrw/contour` and `@tristanrw/contour-astro` (npm workspaces; the dependency is written `"*"`, which npm links to the local package).

| Site   | Folder        | Domain                                                | Worker        |
| ------ | ------------- | ----------------------------------------------------- | ------------- |
| `main` | `sites/main/` | learn.lilly (placeholder `learn-lilly.example`, open) | `learn-lilly` |

The repository started as a copy of the skeleton of tristanrw.info (`tristanRW/tristanrwinfo`): the same packages, rules, checks and deployment, with one site. The domain is not decided yet: it is `SITE_URL` in `sites/main/astro.config.mjs`, the sitemap line in `sites/main/public/robots.txt` and the host in `SITES` (`packages/consent/src/preset/sites.ts`).

## Deployment

Each site is a **static-assets-only Cloudflare Worker** (Workers Builds), described by its own `sites/<name>/wrangler.jsonc` (assets from `./dist`, relative to that file; 404 page on; `auto-trailing-slash`; no Worker script, no adapter; an empty `previews` block, which `wrangler preview` for non-production branches requires). All Workers are connected to this one repository. Keep every `wrangler.jsonc`: without one, `wrangler deploy` auto-configures Astro projects (`astro add cloudflare`, adapter rebuild), which fails on share-image routes (`sharp` cannot load in the adapter's prerender runtime). Don't add other provider-specific files, and don't add the `@astrojs/cloudflare` adapter, without asking.

Dashboard settings per Worker (Settings → Build). The Worker's **root directory is its site folder**, so the default deploy and preview commands find that site's `wrangler.jsonc`, and the same settings work for every site. They cannot be set from the repository; preview builds use the same root directory and build command as production.

| Setting           | Value                                                                     |
| ----------------- | ------------------------------------------------------------------------- |
| Root directory    | `sites/<name>`                                                            |
| Build command     | `npm run build`                                                           |
| Deploy command    | `npx wrangler deploy` (the default)                                       |
| Preview command   | `npx wrangler preview` (the default; Worker Previews, Wrangler ≥ 4.135.0) |
| Production branch | `prod`                                                                    |
| Branch control    | "Enable Preview Builds" on: every other branch gets its own preview URL   |
| Build variables   | `NODE_VERSION=24`                                                         |
| Build watch paths | leave the default (`*`): every push builds every site                     |

How it fits together: npm installs from inside `sites/<name>` into the repository's root `node_modules`, using the root `package-lock.json` (npm finds the workspace root by itself) and only the packages that site needs. `npm run build` then runs the site's own `astro build`. Wrangler is not a dependency, so `npx` fetches the latest version, which satisfies Worker Previews.

Build watch paths could make a change rebuild only the sites it affects, but Cloudflare's docs don't say whether the paths are relative to the root directory or to the repository, nor whether `*` crosses `/`; leave the default until that is tested. Don't change dashboard or DNS settings yourself; hand the exact values to the site owner.

### Creating the Worker for a site (e.g. `learn-lilly`)

1. Workers & Pages → Create → Import a repository → this repository.
2. Worker name: the `name` in `sites/<name>/wrangler.jsonc` (they must match). Root directory `sites/<name>`, build command `npm run build`, deploy command left at `npx wrangler deploy`. Build variable `NODE_VERSION=24`.
3. Settings → Build → Branch control: production branch `prod`, "Enable Preview Builds" on; preview command left at `npx wrangler preview`.
4. Wait until the site is on `prod`, run a build, then Settings → Domains & Routes → add the custom domain.
5. Before the domain goes public: the privacy policy that covers the site (`docs/rules.md`, "Privacy") must name it.

## How to add a site

1. Copy `sites/lab/` of tristanRW/tristanrwinfo (the smallest site) to `sites/<name>/`. Set `name` in its `package.json` and `name` in its `wrangler.jsonc` (the Worker's name), and delete its `dist/`, `.astro/` and `node_modules/` if present.
2. Set the site's URL: `site` in its `astro.config.mjs` (`contourConfig({ site: 'https://…', … })`). Canonical URLs and the sitemap come from it.
3. Links to another site are absolute. Every site links to the legal notice and privacy policy (`docs/rules.md`, "Privacy").
4. Add `dev:<name>` to the root `package.json` if you like, and the site to the table above. Add it to `SITES` in `packages/consent/src/preset/sites.ts` (its build fails until it is there): the shared cookie declaration lists every site's services (`docs/consent.md`).
5. `npm install` at the root (it links the new workspace into `package-lock.json`), then the definition of done (`docs/definition-of-done.md`); the root scripts pick the site up by itself.
6. Hand the site owner the Worker settings from "Deployment" above for a new Worker on this repository, and the custom domain to attach.
7. Site-specific rules go in `sites/<name>/README.md` (and `CLAUDE.md` if any); cross-site rules in `docs/` apply automatically.
8. If the content used to be a page on the main site: remove it there, add a 301 from the old path to the new address, and make sure it leaves the main sitemap.
