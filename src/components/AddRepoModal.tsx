import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, Download, Upload } from 'lucide-react';
import { CATEGORIES, RepoCategory, RepoItem } from '../data/repos';

export function AddRepoModal({
  open,
  mode,
  initial,
  token,
  lastSyncedAt,
  hasPin,
  vaultLocked,
  onOpenChangePin,
  onClose,
  onSaveRepo,
  onSaveToken,
  onSyncLive,
  onExportJson,
  onImportJson,
}: {
  open: boolean;
  mode: 'add' | 'edit' | 'sync';
  initial?: RepoItem | null;
  token: string;
  lastSyncedAt: string | null;
  hasPin: boolean;
  vaultLocked: boolean;
  onOpenChangePin: () => void;
  onClose: () => void;
  onSaveRepo: (repo: RepoItem) => void;
  onSaveToken: (t: string) => void;
  onSyncLive: (t: string) => Promise<void>;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [homepageUrl, setHomepageUrl] = useState('');
  const [language, setLanguage] = useState('TypeScript');
  const [category, setCategory] = useState<Exclude<RepoCategory, 'All'>>('Web & Apps');
  const [isPrivate, setIsPrivate] = useState(false);
  const [topics, setTopics] = useState('');
  const [patInput, setPatInput] = useState(token);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (open) {
      setPatInput(token);
      if (mode === 'edit' && initial) {
        setName(initial.name);
        setDescription(initial.description);
        setUrl(initial.url);
        setHomepageUrl(initial.homepageUrl);
        setLanguage(initial.language);
        setCategory(initial.category);
        setIsPrivate(initial.isPrivate);
        setTopics(initial.topics.join(', '));
      } else {
        setName('');
        setDescription('');
        setUrl('');
        setHomepageUrl('');
        setLanguage('TypeScript');
        setCategory('Web & Apps');
        setIsPrivate(false);
        setTopics('');
      }
    }
  }, [open, mode, initial, token]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanName = name.trim();
    const record: RepoItem = {
      id: initial?.id || cleanName,
      name: cleanName,
      owner: initial?.owner || '30012005hari',
      description: description.trim(),
      isPrivate,
      isFork: initial?.isFork || false,
      isArchived: initial?.isArchived || false,
      language: language.trim() || 'Other',
      topics: topics
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      category,
      status: initial?.status || 'Active',
      defaultBranch: initial?.defaultBranch || 'main',
      url: url.trim() || `https://github.com/30012005hari/${cleanName}`,
      homepageUrl: homepageUrl.trim(),
      pushedAt: new Date().toISOString(),
      createdAt: initial?.createdAt || new Date().toISOString(),
      release: initial?.release || null,
    };
    onSaveRepo(record);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 glass-backdrop"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[520px] paper-sheet p-6 text-[#1a1e1a]"
          >
            <div className="flex items-center justify-between border-b border-[#627061]/40 pb-3 mb-4">
              <h3 className="font-display text-2xl m-0">
                {mode === 'sync' ? 'Live Sync & Backup' : mode === 'edit' ? 'Edit Dossier' : 'Add Repository'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-[#1a1e1a]/25 flex items-center justify-center cursor-pointer hover:bg-[#1a1e1a] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mode === 'sync' ? (
              <div className="flex flex-col gap-4 relative z-10">
                <p className="font-editorial text-[16.5px] m-0 leading-snug">
                  Optionally paste a read-only GitHub Personal Access Token (`repo` scope for private repos). It stays strictly inside your own browser&apos;s `localStorage` and calls `api.github.com` directly.
                </p>
                <div>
                  <label className="block font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#525d51] mb-1">
                    GitHub Read-Only Token (Local Only)
                  </label>
                  <input
                    type="password"
                    value={patInput}
                    onChange={(e) => setPatInput(e.target.value)}
                    placeholder="ghp_... or github_pat_..."
                    className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                  />
                  {lastSyncedAt && (
                    <span className="font-mono-tech text-[10.5px] text-[#175c3c] mt-1 block">
                      Last synced: {new Date(lastSyncedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={async () => {
                      setSyncing(true);
                      onSaveToken(patInput.trim());
                      try {
                        await onSyncLive(patInput.trim());
                      } finally {
                        setSyncing(false);
                      }
                    }}
                    className="cta-cut px-5 py-2 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] cursor-pointer inline-flex items-center gap-2 border-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                    {syncing ? 'Syncing...' : 'Sync from GitHub'}
                  </button>
                  <button
                    type="button"
                    onClick={onExportJson}
                    className="px-4 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs font-bold uppercase cursor-pointer inline-flex items-center gap-1.5 hover:bg-white"
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                  <label className="px-4 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs font-bold uppercase cursor-pointer inline-flex items-center gap-1.5 hover:bg-white">
                    <Upload className="w-3.5 h-3.5" /> Import JSON
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onImportJson(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <div className="pt-3 border-t border-[#627061]/35 flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10.5px] uppercase text-[#525d51]">
                    Vault PIN: {hasPin ? 'Configured' : 'Not set'}
                  </span>
                  <button
                    type="button"
                    disabled={vaultLocked}
                    onClick={() => {
                      onClose();
                      onOpenChangePin();
                    }}
                    className="px-3 py-1.5 border border-[#1a1e1a]/25 bg-white/60 text-[#1a1e1a] font-mono-tech text-[10.5px] font-bold uppercase cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
                  >
                    {vaultLocked ? 'Unlock to edit PIN' : hasPin ? 'Change / Remove PIN' : 'Set Vault PIN'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                      Repo Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="my-cool-app"
                      className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                      Language
                    </label>
                    <input
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 text-sm focus:outline-none focus:border-[#cf6407]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Exclude<RepoCategory, 'All'>)}
                      className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end pb-1.5">
                    <label className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold uppercase cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isPrivate}
                        onChange={(e) => setIsPrivate(e.target.checked)}
                        className="accent-[#b42323]"
                      />
                      Private Vault Repo
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                    GitHub URL (optional)
                  </label>
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://github.com/30012005hari/..."
                    className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                    Live Site URL (optional)
                  </label>
                  <input
                    value={homepageUrl}
                    onChange={(e) => setHomepageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[10.5px] uppercase text-[#525d51] mb-1">
                    Topics (comma-separated)
                  </label>
                  <input
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    placeholder="react, python, offline-first"
                    className="w-full px-3 py-2 bg-white/70 border border-[#1a1e1a]/25 font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-[#1a1e1a]/25 font-mono-tech text-xs uppercase cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cta-cut px-5 py-2 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] cursor-pointer border-0"
                  >
                    Save Dossier
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
