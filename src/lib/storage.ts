import { RepoItem, RepoStatus } from '../data/repos';

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface RepoUserMeta {
  pinned?: boolean;
  notes?: string;
  statusOverride?: RepoStatus;
  todos?: TodoItem[];
}

export interface HubState {
  customRepos: RepoItem[];
  hiddenIds: string[];
  meta: Record<string, RepoUserMeta>;
  theme: 'dark' | 'light';
  vaultLocked: boolean;
  vaultPinHash: string;
  vaultPinRemoved?: boolean;
  githubToken: string;
  lastSyncedAt: string | null;
}

const KEY = 'hari_github_hub_v1';

// Precomputed SHA-256 hash of the default salted vault PIN (never stored in plaintext)
export const DEFAULT_VAULT_PIN_HASH =
  'd661f20fef157fa049f12bb75d13364741bb2814209f389db96526e9bba9a74c';

export const DEFAULT_HUB_STATE: HubState = {
  customRepos: [],
  hiddenIds: [],
  meta: {
    'nam-arms': { pinned: true, statusOverride: 'Shipped' },
    'Paperli-exe': { pinned: true, statusOverride: 'Shipped' },
    'opensound-sony': { pinned: true, statusOverride: 'Shipped' },
    'CAWT': { pinned: true, statusOverride: 'Active' },
  },
  theme: 'dark',
  vaultLocked: true,
  vaultPinHash: DEFAULT_VAULT_PIN_HASH,
  vaultPinRemoved: false,
  githubToken: '',
  lastSyncedAt: null,
};

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`hari-vault-v1:${pin}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback FNV-1a hex if subtle crypto unavailable
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function loadHubState(): HubState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_HUB_STATE;
    const parsed = JSON.parse(raw) as Partial<HubState>;
    const needsDefaultPin = !parsed.vaultPinHash && !parsed.vaultPinRemoved;
    return {
      ...DEFAULT_HUB_STATE,
      ...parsed,
      meta: { ...DEFAULT_HUB_STATE.meta, ...(parsed.meta || {}) },
      ...(needsDefaultPin
        ? { vaultPinHash: DEFAULT_VAULT_PIN_HASH, vaultLocked: true }
        : {}),
    };
  } catch {
    return DEFAULT_HUB_STATE;
  }
}

export function saveHubState(state: HubState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}
