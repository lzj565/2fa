
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { check, scenario } from './harness';

const ROOT = new URL('..', import.meta.url).pathname;
const TRANSLATIONS = join(ROOT, 'public', 'translations');

interface Manifest {
  version: string;
  permissions: string[];
  host_permissions?: string[];
}

export async function run(): Promise<void> {
  const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, 'public', 'manifest.json'), 'utf8'));
  const locales = readdirSync(TRANSLATIONS).filter(name => !name.startsWith('.'));

  scenario('Local extension identity and permissions');
  check('no host permissions', !manifest.host_permissions?.length);
  check('only expected permissions', manifest.permissions.every(p => ['storage', 'activeTab', 'scripting', 'contextMenus', 'sidePanel'].includes(p)));
  check('has translations', locales.length > 0);
  // Chrome falls back to the default locale for a missing message without a
  // word, so a key added to English alone ships as English everywhere — which
  // is how the quick fill shortcut read in chrome://extensions/shortcuts in
  // all fifty-four other locales.
  scenario('Every message the manifest names exists in every locale');
  const manifestText = readFileSync(join(ROOT, 'public', 'manifest.json'), 'utf8');
  const named = [...new Set([...manifestText.matchAll(/__MSG_(\w+)__/g)].map(match => match[1]))];
  check('the manifest names some', named.length > 0, named.join(', '));
  for (const key of named) {
    const missing = locales.filter(locale => {
      const message = JSON.parse(readFileSync(join(TRANSLATIONS, locale, 'messages.json'), 'utf8'))[key]?.message;
      return typeof message !== 'string' || message.trim() === '';
    });
    check(`"${key}" is translated in every locale`, missing.length === 0, missing.join(', '));
  }

  scenario('The listing is not describing a different build');
  const packageVersion = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
  check(
    'the manifest and package.json agree on the version',
    manifest.version === packageVersion,
    `${manifest.version} vs ${packageVersion}`
  );
}
