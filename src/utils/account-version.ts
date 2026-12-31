import type { Account } from '@/types';
import { normalizeSiteList } from './account-sites';

/**
 * The fields sync carries. Not `id` (each device's own), `createdAt` or the
 * place in the list — and not `secret`, which is what makes two records one
 * account: its spelling may differ between devices (`JBSW Y3DP` and
 * `JBSWY3DP`), and comparing it would call the same account two versions that
 * replace each other on every sync, forever.
 */
export const SYNCED_FIELDS = [
  'name',
  'issuer',
  'algorithm',
  'digits',
  'period',
  'type',
  'color',
  'group',
  'groupRank',
  'pinned',
  'sites',
] as const satisfies readonly (keyof Account)[];

type SyncedField = (typeof SYNCED_FIELDS)[number];

const value = (account: Account, field: SyncedField): unknown => {
  const v = account[field];
  // `pinned: false` and no `pinned` are one state.
  if (field === 'pinned') return v === true ? true : undefined;
  // A list, compared by what it says: one string, since a hostname has no
  // spaces. An empty list and none are one state too.
  if (field === 'sites') {
    const sites = normalizeSiteList(v);
    return sites.length ? sites.join(' ') : undefined;
  }
  return v === null ? undefined : v;
};

/** Whether two versions of an account say the same, for everything sync carries. */
export function sameSyncedFields(a: Account, b: Account): boolean {
  return SYNCED_FIELDS.every(field => value(a, field) === value(b, field));
}

/** A stamp sync trusts: a finite positive number. */
function stamp(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;
}

/** When this version was last changed, as far as anyone can tell. */
export function versionStamp(account: Account): number {
  return stamp(account.updatedAt) ?? stamp(account.createdAt) ?? 0;
}
