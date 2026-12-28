import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Lock, Unlock, Plus, ExternalLink, Copy, RefreshCw, X } from 'lucide-react';
import { RepoItem } from '../data/repos';

export function CommandPalette({
  open,
  repos,
  vaultLocked,
  onClose,
  onSelectRepo,
  onToggleVault,
  onOpenAdd,
  onJumpSection,
  onCopy,
  onSyncOpen,
}: {
  open: boolean;
  repos: RepoItem[];
  vaultLocked: boolean;
  onClose: () => void;
  onSelectRepo: (repo: RepoItem) => void;
  onToggleVault: () => void;
  onOpenAdd: () => void;
  onJumpSection: (id: string) => void;
  onCopy: (text: string, msg: string) => void;
  onSyncOpen: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos
      .filter((r) => !(vaultLocked && r.isPrivate))
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.language.toLowerCase().includes(q) ||
          r.topics.some((t) => t.toLowerCase().includes(q)),
      )
      .slice(0, 8);
  }, [query, repos, vaultLocked]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 glass-backdrop"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[600px] bg-[#141718] border border-white/20 shadow-[0_28px_70px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/12">
              <Search className="w-4 h-4 text-[#f78522] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search repos, languages, topics, or jump..."
                className="flex-1 bg-transparent text-white placeholder:text-white/40 font-mono-tech text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="text-white/50 hover:text-white cursor-pointer bg-transparent border-0 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2 flex flex-col gap-1">
              <div className="px-2.5 pt-1.5 pb-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#a4c29f]">
                Quick Actions
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-1.5 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleVault();
                    onClose();
                  }}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-[#f78522] text-white font-mono-tech text-[11px] cursor-pointer border border-white/10 transition-colors"
                >
                  {vaultLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {vaultLocked ? 'Unlock' : 'Lock Vault'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdd();
                  }}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-[#f78522] text-white font-mono-tech text-[11px] cursor-pointer border border-white/10 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Repo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSyncOpen();
                  }}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-[#f78522] text-white font-mono-tech text-[11px] cursor-pointer border border-white/10 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Live Sync
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpSection('desk');
                  }}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-[#f78522] text-white font-mono-tech text-[11px] cursor-pointer border border-white/10 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Archive
                </button>
              </div>

              <div className="px-2.5 pt-2 pb-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#a4c29f]">
                Repositories ({matches.length})
              </div>
              {matches.length === 0 ? (
                <div className="px-3 py-6 text-center font-mono-tech text-xs text-white/45">
                  No matching repositories found.
                </div>
              ) : (
                matches.map((r) => (
                  <div
                    key={r.id}
                    className="group flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-white/8 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRepo(r);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-xs font-bold text-white truncate">
                          {r.name}
                        </span>
                        <span
                          className={`font-mono-tech text-[9.5px] uppercase px-1.5 py-0.5 ${
                            r.isPrivate
                              ? 'bg-[#b42323]/30 text-[#fca5a5]'
                              : 'bg-[#175c3c]/40 text-[#a4c29f]'
                          }`}
                        >
                          {r.isPrivate ? 'Private' : 'Public'}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-white/55 truncate mt-0.5">
                        {r.description || r.language}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopy(`git clone ${r.url}.git`, `Copied clone cmd: ${r.name}`)}
                      title="Copy git clone"
                      className="opacity-0 group-hover:opacity-100 p-1.5 bg-white/10 hover:bg-[#f78522] text-white border-0 cursor-pointer transition-all"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="px-4 py-2 border-t border-white/10 bg-black/30 flex items-center justify-between font-mono-tech text-[10px] text-white/40">
              <span>ESC to close · V to toggle vault</span>
              <span>30012005hari</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
