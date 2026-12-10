import assert from 'node:assert/strict';
import { test } from 'node:test';
import { declare } from '../src/declaration.ts';
import { expand } from '../src/expand.ts';
import { loadOcd } from '../src/ocd.ts';
import { LANGUAGE_SERVICE, SHARED_OVERRIDES, SHARED_SERVICES } from '../src/preset/services.ts';
import type { Registry, Service } from '../src/types.ts';

const ocd = loadOcd();
const site = (services: Record<string, Service>): Registry => ({
  policyVersion: 1,
  consentLifetimeDays: 180,
  locales: ['en', 'de'],
  services,
  overrides: SHARED_OVERRIDES,
});
const expanded = (services: Record<string, Service>) => {
  const result = expand(site(services), ocd);
  assert.deepEqual(result.errors, []);
  return result.expanded;
};
const game: Service = {
  categories: ['functionality'],
  provider: 'self',
  name: { en: 'Game', de: 'Spiel' },
  description: { en: 'A game.', de: 'Ein Spiel.' },
  items: [
    {
      name: 'game',
      type: 'localStorage',
      retention: 'persistent',
      description: { en: 'The game.', de: 'Das Spiel.' },
    },
  ],
};

test('the declaration lists every service of every site once, with the sites it is used on', () => {
  const { declaration, errors } = declare([
    { host: 'a.example', expanded: expanded({ ...SHARED_SERVICES, language: LANGUAGE_SERVICE }) },
    { host: 'b.example', expanded: expanded({ ...SHARED_SERVICES }) },
    { host: 'c.example', expanded: expanded({ ...SHARED_SERVICES, game }) },
  ]);
  assert.deepEqual(errors, []);
  assert.deepEqual(declaration.sites, ['a.example', 'b.example', 'c.example']);
  assert.deepEqual(declaration.services.theme?.sites, ['a.example', 'b.example', 'c.example']);
  assert.deepEqual(declaration.services.language?.sites, ['a.example']);
  assert.deepEqual(declaration.services.game?.sites, ['c.example']);
  assert.deepEqual(declaration.categories, ['strictly-necessary', 'functionality']);
});

test('the same service ID with different details on two sites is an error', () => {
  const { errors } = declare([
    { host: 'a.example', expanded: expanded({ game }) },
    { host: 'b.example', expanded: expanded({ game: { ...game, name: { en: 'Other' } } }) },
  ]);
  assert.equal(errors.length, 1);
  assert.match(errors[0]!, /service "game" differs between a\.example and b\.example/);
});
