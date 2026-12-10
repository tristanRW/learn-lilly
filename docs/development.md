# Development: environment, worktrees, branches

## Toolchain

- **Node 24 LTS** runs everything (Astro, sharp, Satori, the scripts): `.nvmrc`, `engines` in the root `package.json`. Keep the dev container's Node major version (`.devcontainer/devcontainer.json`), `.nvmrc`, `engines` and CI in sync.
- **npm workspaces** (`workspaces` in the root `package.json`: `packages/*`, `sites/*`). One lockfile, `package-lock.json`, and one `node_modules/` at the root, which the dev container keeps in a volume. Internal dependencies are written `"*"` (npm has no `workspace:` protocol); npm links the local package.
- Run a script in every workspace that has it with `--workspaces --if-present` (what the root scripts do), in one with `-w sites/<name>` (or `-w packages/<name>`). Add a dependency to one site with `npm install <pkg> -w sites/<name>`.
- `npm ci` run inside a site folder finds the workspace root by itself and installs only what that site needs; Cloudflare's builds rely on that (`docs/sites.md`).

## Dev container

Local development runs in the dev container (`.devcontainer/`, image `javascript-node:24`); its post-create step runs `npm ci` at the root. Checks run there, never on the host (`docs/definition-of-done.md`).

## Worktrees (parallel Claude Code sessions)

A worktree is a second checkout of this repo on its own branch, created under `.claude/worktrees/<name>/` (gitignored). Use one per change when two sessions run at once.

```sh
claude --worktree feature-x    # new worktree + branch worktree-feature-x
```

Then, **inside the worktree** (first thing, before `npm run dev`):

```sh
npm ci
```

- A worktree checks out **tracked files only**. `node_modules/` is not there, and the dev container mounts `node_modules` as a volume at the repo root, not in worktrees. Without an install the worktree has no Astro; node also resolves packages upwards into the root install, so commands half-work in confusing ways. Install explicitly.
- Gitignored files that each worktree needs are listed in `.worktreeinclude` (each site's `.env`); Claude Code copies them in at creation. Add a line there when a new gitignored-but-required file appears, and nowhere else.
- One dev server at a time: `npm run dev` binds 4321, and the dev container only forwards 4321 (plus 8976 for the `wrangler login` callback). For a second server (another worktree, or a second site) run `npm run dev -w sites/<name> -- --port 4322` and forward that port, or stop the other server.
- Pick one environment and stay in it. A worktree records absolute paths in `.git/worktrees/`, so worktrees created inside the dev container (`/workspaces/learn-lilly`) are broken from the host and vice versa. This repo develops in the container: create and use worktrees there.
- While a session is in a worktree, Claude Code **blocks edits and git commands that touch the main checkout**. That is isolation working, not a bug: `cd` into the worktree path, don't reach back into the main checkout, and let the session exit the worktree before touching it.
- Settings, permission approvals, skills, commands and agents are read from the main checkout, so don't copy `.claude/` into a worktree.
- `npm run check`, `npm run lint` and `npm run format` ignore `.claude/worktrees/` (each site's `tsconfig.json` only covers the site, eslint's default dot-dir ignore, `.prettierignore`) — run the definition-of-done checks inside the worktree.
- Branch flow is unchanged: the worktree branch is a dev branch, PR it into `main`. Remove the worktree with `git worktree remove .claude/worktrees/<name>` once merged.

## Branches and releases

| Branch             | Purpose                                                                   |
| ------------------ | ------------------------------------------------------------------------- |
| feature/dev branch | All work happens here. One branch per change.                             |
| `main`             | Integration. Dev branches are merged into `main` via pull request.        |
| `prod`             | Production. Each site's Cloudflare Worker deploys its domain from `prod`. |

- Flow: dev branch → PR into `main` → (tested, reviewed) → PR from `main` into `prod` at intervals. Merging into `prod` publishes every site whose files changed.
- Never commit or push directly to `main` or `prod`. Always base work on the latest `main`, and open pull requests against `main`, never against `prod`.
- Only the site owner merges `main` into `prod`. Don't open, merge or push release PRs into `prod` unless explicitly asked.
