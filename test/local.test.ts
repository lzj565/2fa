import { areas, check, flush, resetState, scenario } from './harness';

export async function run(): Promise<void> {
  const storage = await import('@/utils/storage');
  const { buildPlainBackupFile, buildEncryptedBackupFile } = await import('@/utils/backup-file');
  await resetState();
  delete areas.local.syncEnabled;
  scenario('Fresh installations keep accounts local and accept large backups');
  check('sync requires opt-in', !(await storage.isSyncEnabled()));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const accounts = Array.from({ length: 256 }, (_, i) => ({
    id: String(i), name: 'Test ' + i, issuer: 'Example', algorithm: 'SHA1' as const,
    secret: alphabet[i >> 5] + alphabet[i % 32] + 'BSWY3DPEHPK3PXP',
    digits: 6, period: 30, createdAt: 1,
  }));
  const plain = buildPlainBackupFile(accounts);
  const encrypted = await buildEncryptedBackupFile(accounts, 'test-backup-password');
  for (const file of [plain, encrypted]) {
    check('no installation metadata', !/sourceLink|legacy|billing/.test(file));
  }
  const old = JSON.stringify({ ...JSON.parse(plain), sourceLink: 'old-id', legacy: true });
  const result = await storage.importAccounts(old);
  check('all accounts imported', result.added === accounts.length, JSON.stringify(result));
  check('duplicate import remains idempotent', (await storage.importAccounts(old)).added === 0);
  await flush();
  check('no Chrome Sync writes', Object.keys(areas.sync).length === 0);
  check('no tracking state', !Object.keys(areas.local).some(key => /billing|codeSitesDaily|openCount/i.test(key)));
  await resetState();
}
