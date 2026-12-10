#!/usr/bin/env node
// The consent tools (docs/consent.md, "Tools"). Run in a site's folder (`npm run consent -w
// sites/<name> -- <command>`), except decode, verify, ocd-search and ocd-update, which run anywhere:
//
//   consent check                       expand src/consent/registry.ts; fail on errors, or if
//                                       src/consent/consent.generated.json is out of date
//   consent decode <id>                 the decision a consent ID encodes
//   consent verify <id> <record.json>   whether the ID belongs to the stored record (cookieConsent)
//   consent ocd-search <name>           Open Cookie Database platform names close to <name>
//   consent ocd-update                  replace the database snapshot and its lock file (network)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { decodeConsentId, verifyConsentId } from '../src/consent-id.ts';
import { expand } from '../src/expand.ts';
import { GENERATED, serialize } from '../src/integration.ts';
import { loadOcd, OCD_DIR, ocdSearch, type OcdLock } from '../src/ocd.ts';
import type { ConsentRecord, Registry } from '../src/types.ts';

const [command, ...args] = process.argv.slice(2);
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

async function check() {
  const file = resolve('src/consent/registry.ts');
  if (!existsSync(file)) fail(`no ${file}: run this in a site's folder`);
  const registry = (await import(pathToFileURL(file).href)).default as Registry;
  const { expanded, errors, warnings } = expand(registry, loadOcd());
  for (const warning of warnings) console.warn(`warning: ${warning}`);
  if (errors.length) fail(`${errors.length} problem(s) in the registry:\n- ${errors.join('\n- ')}`);
  const generated = existsSync(GENERATED) ? readFileSync(GENERATED, 'utf8') : '';
  if (generated !== serialize(expanded))
    fail(
      `${GENERATED} is out of date: run the build (it rewrites the file), review the diff and commit it`,
    );
  console.log(`consent: the registry is complete and ${GENERATED} is current.`);
}

function decode(id = '') {
  const decoded = decodeConsentId(id);
  console.log(JSON.stringify(decoded, null, 2));
  if (!decoded.valid) fail('the ID is damaged or altered (check value or suffix does not match)');
}

function verify(id = '', recordFile = '') {
  if (!recordFile) fail('usage: consent verify <id> <record.json>');
  const record = JSON.parse(readFileSync(recordFile, 'utf8')) as ConsentRecord;
  if (verifyConsentId(id, record)) console.log('match: the ID is the ID of this record');
  else
    fail(
      'no match: the ID was not computed from this record (forged, altered, or another decision)',
    );
}

async function ocdUpdate() {
  const lock = JSON.parse(readFileSync(new URL('ocd.lock.json', OCD_DIR), 'utf8')) as OcdLock;
  const repo = new URL(lock.source).pathname.slice(1);
  const commits = await fetch(
    `https://api.github.com/repos/${repo}/commits?path=${lock.file}&per_page=1`,
  );
  if (!commits.ok) fail(`GitHub answered ${commits.status}`);
  const [latest] = (await commits.json()) as {
    sha: string;
    commit: { committer: { date: string } };
  }[];
  if (!latest) fail('no commit found');
  const response = await fetch(
    `https://raw.githubusercontent.com/${repo}/${latest!.sha}/${lock.file}`,
  );
  if (!response.ok) fail(`download failed: ${response.status}`);
  const text = await response.text();
  JSON.parse(text); // must be JSON
  writeFileSync(new URL(lock.file, OCD_DIR), text);
  const next: OcdLock = {
    ...lock,
    commit: latest!.sha,
    date: latest!.commit.committer.date.slice(0, 10),
    fetched: new Date().toISOString().slice(0, 10),
    sha256: createHash('sha256').update(text).digest('hex'),
  };
  writeFileSync(new URL('ocd.lock.json', OCD_DIR), `${JSON.stringify(next, null, 2)}\n`);
  console.log(
    `Open Cookie Database at ${next.commit.slice(0, 7)} (${next.date}); now run each site's build and review the diffs.`,
  );
}

switch (command) {
  case 'check':
    await check();
    break;
  case 'decode':
    decode(args[0]);
    break;
  case 'verify':
    verify(args[0], args[1]);
    break;
  case 'ocd-search':
    console.log(ocdSearch(loadOcd().snapshot, args.join(' ')).join('\n'));
    break;
  case 'ocd-update':
    await ocdUpdate();
    break;
  default:
    fail(
      'usage: consent check | decode <id> | verify <id> <record.json> | ocd-search <name> | ocd-update',
    );
}
