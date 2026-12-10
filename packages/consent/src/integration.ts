// The Astro integration. In a site's astro.config.mjs, first among the integrations:
//
//   import consent from '@tristanrw/consent/integration';
//   import registry from './src/consent/registry.ts';
//   integrations: [consent({ registry }), …]
//
// At startup it expands the registry (errors stop the build, warnings are printed), writes
// src/consent/consent.generated.json when it changed, serves it as `virtual:tristanrw-consent`
// and adds the site's ServiceId type. It also reads the generated files of the other sites
// (preset/sites.ts) and serves the shared declaration of all of them (src/declaration.ts) from the
// same module. After the build it checks every
// emitted HTML and CSS file (src/check.ts) and writes dist/.consent-manifest.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { checkDist } from './check.ts';
import { declare } from './declaration.ts';
import { expand } from './expand.ts';
import { loadOcd } from './ocd.ts';
import { SITES } from './preset/sites.ts';
import type { Declaration, Expanded, Registry } from './types.ts';

const VIRTUAL = 'virtual:tristanrw-consent';
export const GENERATED = 'src/consent/consent.generated.json';

/** The generated file's text: stable, so that its diff shows exactly what changed. */
export const serialize = (expanded: Expanded): string => `${JSON.stringify(expanded, null, 2)}\n`;

/** The workspace root above `dir`: the first folder whose package.json has `workspaces`. */
function workspaceRoot(dir: string): string {
  for (let at = resolve(dir); ; at = dirname(at)) {
    const file = join(at, 'package.json');
    if (existsSync(file) && 'workspaces' in JSON.parse(readFileSync(file, 'utf8'))) return at;
    if (dirname(at) === at) throw new Error(`consent: no workspace root above ${dir}`);
  }
}

/** Every site's expansion (this one's fresh, the others' from their generated files), declared. */
function declareAll(root: string, host: string, own: Expanded): Declaration {
  if (!SITES.some((s) => s.host === host))
    throw new Error(
      `consent: ${host} is not in SITES (packages/consent/src/preset/sites.ts); add it, so that the shared cookie declaration lists its services`,
    );
  const workspace = workspaceRoot(root);
  const result = declare(
    SITES.map(({ host: siteHost, dir }) => {
      if (siteHost === host) return { host: siteHost, expanded: own };
      const file = join(workspace, dir, GENERATED);
      if (!existsSync(file))
        throw new Error(`consent: ${file} is missing; build ${dir} once to write it`);
      return { host: siteHost, expanded: JSON.parse(readFileSync(file, 'utf8')) as Expanded };
    }),
  );
  if (result.errors.length)
    throw new Error(`consent: the shared declaration:\n- ${result.errors.join('\n- ')}`);
  return result.declaration;
}

export default function consent({ registry }: { registry: Registry }): AstroIntegration {
  let expanded: Expanded | undefined;
  let site = '';
  const current = () => {
    if (!expanded) throw new Error('consent: the registry was not expanded');
    return expanded;
  };

  return {
    name: '@tristanrw/consent',
    hooks: {
      'astro:config:setup': ({ config, updateConfig, logger }) => {
        if (!config.site) throw new Error('consent: the site needs `site` in astro.config.mjs');
        site = config.site;
        const result = expand(registry, loadOcd());
        for (const warning of result.warnings) logger.warn(warning);
        if (result.errors.length)
          throw new Error(`consent: the registry is incomplete:\n- ${result.errors.join('\n- ')}`);
        expanded = result.expanded;

        const root = fileURLToPath(config.root);
        const declaration = declareAll(root, new URL(config.site).host, expanded);
        const file = join(root, GENERATED);
        const text = serialize(expanded);
        if (!existsSync(file) || readFileSync(file, 'utf8') !== text) {
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, text);
          logger.info(`wrote ${GENERATED}; review its diff and commit it`);
        }

        updateConfig({
          vite: {
            plugins: [
              {
                name: 'tristanrw-consent',
                resolveId: (id: string) => (id === VIRTUAL ? `\0${VIRTUAL}` : undefined),
                load: (id: string) =>
                  id === `\0${VIRTUAL}`
                    ? `export { default as expanded } from ${JSON.stringify(file)};\nexport const declaration = ${JSON.stringify(declaration)};`
                    : undefined,
              },
            ],
          },
        });
      },
      'astro:config:done': ({ injectTypes }) => {
        const ids = Object.keys(current().services).map((id) => JSON.stringify(id));
        injectTypes({
          filename: 'consent.d.ts',
          content: `declare module '${VIRTUAL}' {\n  /** A service of this site's registry. */\n  export type ServiceId = ${ids.join(' | ') || 'never'};\n}\n`,
        });
      },
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const result = checkDist(dist, current(), site);
        for (const warning of result.warnings) logger.warn(warning);
        if (result.errors.length)
          throw new Error(
            `consent: ${result.errors.length} problem(s) in the build:\n- ${result.errors.join('\n- ')}`,
          );
        writeFileSync(
          join(dist, '.consent-manifest.json'),
          `${JSON.stringify(result.manifest, null, 2)}\n`,
        );
        logger.info(
          `checked; ${Object.keys(result.manifest).length} route(s) with tagged elements`,
        );
      },
    },
  };
}
