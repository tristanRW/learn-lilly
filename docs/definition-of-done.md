# Definition of done

Run from the repository root; each command covers every site (`--workspaces --if-present`).

```sh
npm run check          # astro check per site — 0 errors, 0 warnings, 0 hints
npm run check:contour  # packages/contour/ still fits each site that uses it (none does now: learn.lilly is in Lilly)
npm run lint           # eslint, whole repository
npm run format         # prettier (CI runs format:check)
npm test               # unit tests (packages/consent: consent ID, decisions, registry expansion, build check)
npm run build          # every site; no new warnings (docs/rules.md, "Warnings"; fix causes, never suppress)
npm run check:dist     # after build: each site's dist/ is CSP-clean, has Lilly's frame and uses only Lilly's classes (lilly-check)
npm run check:consent  # after build: each site's consent registry is complete and consent.generated.json is current
```

No new third-party resource, inline tracking call or storage use without a service tag, a registry entry and a passing `check:consent` (`docs/consent.md`). The build itself fails on an untagged third-party element, an unknown tag or a registry that the Open Cookie Database cannot fill.

One site only: `npm run <script> -w sites/<name>` (e.g. `npm run build -w sites/main`).

CI also runs Lighthouse on the main site (`sites/main/lighthouserc.js`: performance ≥ 0.90, the other categories ≥ 0.95, and no console errors) on its `dist/` served with the real headers by `contour-serve`, so a CSP violation fails CI. The pages are read from the build; nothing to update when content is renamed. `astro preview` sends none of the headers: to see a site as the host serves it, `npm run build -w sites/<name> && npm run preview:headers -w sites/<name>`. Contour's narrowed Literata files and the preloaded fonts (the upright faces and Literata italic, which the footer and the hero's sheet note use on every page) are what keep performance above the line.

## Run the checks in the dev container, never on the host

Everything above runs **inside the dev container**, including from a Claude Code session that started on the host. Never install or update anything in the host environment: the host's Node is newer than `engines` (`>=24.11.0 <25`), and on it `astro sync` fails with `Tsconfig not found astro/tsconfigs/strict`, which takes `check`, `build` and `check:dist` with it. The error is environmental and says nothing about the change being tested.

The container's workspace is bind-mounted, so it sees uncommitted edits, worktrees included. After a reboot the container is stopped, so start it first. Find it by label rather than by its random name, and map the path:

```sh
DC=$(docker ps -aq --filter label=devcontainer.local_folder=/home/tristan/Documents/projects/learn-lilly)
docker start "$DC" >/dev/null
docker exec -u node -w "/workspaces/learn-lilly${PWD#/home/tristan/Documents/projects/learn-lilly}" "$DC" \
  bash -lc 'npm run check && npm run check:contour && npm run lint && npm run format:check && npm test && npm run build && npm run check:dist && npm run check:consent'
```

- `docker ps -aq`, not `-q`: the lookup must find the container while it is stopped too. With `-q` a stopped container yields an empty `$DC` and `docker exec` fails with `invalid container name or ID: value is empty`. `docker start` on a running container is a no-op.
- If `$DC` is empty even with `-a`, the container was removed: rebuild it ("Dev Containers: Rebuild Container", or `devcontainer up --workspace-folder .`). Its post-create step installs the dependencies.
- `/home/tristan/Documents/projects/learn-lilly` on the host is `/workspaces/learn-lilly` in the container; a worktree is `/workspaces/learn-lilly/.claude/worktrees/<name>/`.
- The `node_modules` volume is mounted at the repo root only, so a worktree needs its own `npm ci` **run inside the container** (first command in a fresh worktree). If a host install already put a `node_modules/` in the worktree, delete it first: host and container must not share native binaries.
- `git` inside the container fails for a worktree created on the host, because `.git/worktrees/<name>/` records host paths. The checks don't need git, so run git on the host and the checks in the container.
- `npm` on the host also can't write its cache under the Bash sandbox (`EROFS: /home/tristan/.npm/_cacache`) — another reason installs belong in the container.
