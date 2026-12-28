import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Copy,
  Check,
  Lock,
  Globe,
  GitFork,
  Download,
  Pin,
  Plus,
  Trash2,
  Edit3,
  Package,
} from 'lucide-react';
import { LANGUAGE_COLORS, RepoItem, RepoStatus } from '../data/repos';
import { RepoUserMeta, TodoItem, formatBytes, formatRelativeDate } from '../lib/storage';
import { JaggedFrame } from './JaggedFrame';

const STATUSES: RepoStatus[] = ['Shipped', 'Live', 'Active', 'Idea', 'Archived'];

export function RepoDrawer({
  repo,
  userMeta,
  onClose,
  onUpdateMeta,
  onCopy,
  onEdit,
  onDeleteCustom,
  isCustom,
}: {
  repo: RepoItem | null;
  userMeta: RepoUserMeta;
  onClose: () => void;
  onUpdateMeta: (id: string, patch: Partial<RepoUserMeta>) => void;
  onCopy: (text: string, label: string) => void;
  onEdit: (repo: RepoItem) => void;
  onDeleteCustom: (id: string) => void;
  isCustom: boolean;
}) {
  const [newTodo, setNewTodo] = useState('');
  const [copiedClone, setCopiedClone] = useState(false);

  const effectiveStatus: RepoStatus = userMeta.statusOverride || repo?.status || 'Active';
  const todos: TodoItem[] = userMeta.todos || [];

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !newTodo.trim()) return;
    onUpdateMeta(repo.id, {
      todos: [...todos, { id: `t_${Date.now()}`, text: newTodo.trim(), done: false }],
    });
    setNewTodo('');
  };

  return (
    <AnimatePresence>
      {repo && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 glass-backdrop"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: '100%', rotate: 3.5 }}
            animate={{ x: 0, rotate: 0 }}
            exit={{ x: '100%', rotate: 2 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="relative z-10 w-full max-w-[540px] h-full overflow-y-auto p-5 sm:p-8 flex flex-col"
          >
            <div className="paper-sheet relative p-6 sm:p-8 flex-1 flex flex-col gap-6">
              <JaggedFrame stroke="rgba(255,255,255,0.88)" variant={1} />

              {/* Header */}
              <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[#627061]/45 pb-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span
                      className={`font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 border ${
                        repo.isPrivate
                          ? 'border-[#b42323] text-[#b42323]'
                          : repo.isFork
                          ? 'border-[#525d51] text-[#525d51]'
                          : 'border-[#175c3c] text-[#175c3c]'
                      }`}
                    >
                      {repo.isPrivate ? (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Private Vault
                        </span>
                      ) : repo.isFork ? (
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="w-3 h-3" /> Fork
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Public
                        </span>
                      )}
                    </span>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#525d51]">
                      {repo.category}
                    </span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#1a1e1a] leading-[0.95] break-words">
                    {repo.name}
                  </h2>
                  <p className="font-mono-tech text-[11px] text-[#525d51] mt-2 tabular">
                    {repo.owner}/{repo.name} · branch: {repo.defaultBranch} · updated{' '}
                    {formatRelativeDate(repo.pushedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateMeta(repo.id, { pinned: !userMeta.pinned })}
                    title={userMeta.pinned ? 'Unpin' : 'Pin to top'}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      userMeta.pinned
                        ? 'bg-[#f78522] border-[#cf6407] text-white'
                        : 'border-[#1a1e1a]/25 text-[#1a1e1a] hover:bg-[#1a1e1a]/10'
                    }`}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dossier"
                    className="w-9 h-9 rounded-full border border-[#1a1e1a]/25 text-[#1a1e1a] hover:bg-[#1a1e1a] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Description + rubber stamp */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <p className="font-editorial text-[19px] leading-[1.45] text-[#1a1e1a] m-0 flex-1">
                  {repo.description || 'No description recorded yet for this repository.'}
                </p>
                <span
                  className={`ink-stamp text-[11px] shrink-0 self-start ${
                    repo.isPrivate
                      ? 'text-[#b42323]'
                      : effectiveStatus === 'Shipped' || effectiveStatus === 'Live'
                      ? 'text-[#175c3c]'
                      : 'text-[#525d51]'
                  }`}
                >
                  {effectiveStatus}
                </span>
              </div>

              {/* Primary Actions */}
              <div className="relative z-10 flex flex-wrap gap-2.5">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="cta-cut inline-flex items-center gap-2 px-5 py-2.5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] no-underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open on GitHub
                </a>
                {repo.homepageUrl && (
                  <a
                    href={repo.homepageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#175c3c] text-white font-mono-tech text-xs font-bold uppercase tracking-[0.08em] no-underline hover:bg-[#11442c] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" /> Live Site
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onCopy(`git clone ${repo.url}.git`, `Copied clone command for ${repo.name}`);
                    setCopiedClone(true);
                    setTimeout(() => setCopiedClone(false), 1600);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1a1e1a]/30 bg-white/55 text-[#1a1e1a] font-mono-tech text-xs font-bold uppercase tracking-[0.06em] cursor-pointer hover:bg-white transition-colors"
                >
                  {copiedClone ? <Check className="w-3.5 h-3.5 text-[#175c3c]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedClone ? 'Copied' : 'Clone Cmd'}
                </button>
              </div>

              {/* Release Assets */}
              {repo.release && (
                <div className="relative z-10 border-t border-[#627061]/35 pt-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#175c3c] inline-flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" /> Release {repo.release.tagName}
                    </span>
                    <a
                      href={repo.release.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono-tech text-[11px] text-[#525d51] underline underline-offset-4 hover:text-[#1a1e1a]"
                    >
                      View release notes
                    </a>
                  </div>
                  <div className="flex flex-col gap-2">
                    {repo.release.assets.map((asset) => (
                      <a
                        key={asset.name}
                        href={asset.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white/60 border border-[#1a1e1a]/15 text-[#1a1e1a] no-underline hover:bg-white hover:border-[#f78522] transition-colors"
                      >
                        <span className="font-mono-tech text-xs font-bold truncate">{asset.name}</span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#525d51] tabular shrink-0">
                          {formatBytes(asset.size)} <Download className="w-3.5 h-3.5 text-[#cf6407]" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Language & Topics */}
              <div className="relative z-10 border-t border-[#627061]/35 pt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1a1e1a] text-white font-mono-tech text-[11px]">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: LANGUAGE_COLORS[repo.language] || '#94a3b8' }}
                  />
                  {repo.language}
                </span>
                {repo.topics.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 border border-[#1a1e1a]/25 bg-white/35 text-[#1a1e1a] font-mono-tech text-[10.5px] uppercase tracking-[0.06em]"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              {/* Status Override */}
              <div className="relative z-10 border-t border-[#627061]/35 pt-4">
                <div className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#525d51] mb-2">
                  Project Status
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateMeta(repo.id, { statusOverride: st })}
                      className={`px-3 py-1 font-mono-tech text-[11px] uppercase tracking-[0.06em] border cursor-pointer transition-colors ${
                        effectiveStatus === st
                          ? 'bg-[#1a1e1a] border-[#1a1e1a] text-white font-bold'
                          : 'bg-transparent border-[#1a1e1a]/25 text-[#1a1e1a] hover:bg-[#1a1e1a]/10'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Field Notes (saved locally) */}
              <div className="relative z-10 border-t border-[#627061]/35 pt-4">
                <label
                  htmlFor="dossier-notes"
                  className="block font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#525d51] mb-2"
                >
                  Private Field Notes (Saved Locally)
                </label>
                <textarea
                  id="dossier-notes"
                  rows={3}
                  value={userMeta.notes || ''}
                  onChange={(e) => onUpdateMeta(repo.id, { notes: e.target.value })}
                  placeholder="Next steps, deploy reminders, bugs to revisit..."
                  className="w-full p-3 bg-white/55 border border-[#1a1e1a]/25 text-[#1a1e1a] font-editorial text-[16px] leading-snug focus:outline-none focus:border-[#cf6407]"
                />
              </div>

              {/* Per-Repo Checklist */}
              <div className="relative z-10 border-t border-[#627061]/35 pt-4">
                <div className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#525d51] mb-2">
                  Checklist ({todos.filter((t) => t.done).length}/{todos.length})
                </div>
                <form onSubmit={handleAddTodo} className="flex gap-2 mb-2.5">
                  <input
                    type="text"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    placeholder="Add a task..."
                    className="flex-1 px-3 py-1.5 bg-white/55 border border-[#1a1e1a]/25 text-[#1a1e1a] font-mono-tech text-xs focus:outline-none focus:border-[#cf6407]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-[#1a1e1a] text-white font-mono-tech text-xs cursor-pointer inline-flex items-center gap-1 hover:bg-[#cf6407] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>
                <div className="flex flex-col gap-1.5">
                  {todos.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white/40 border border-[#1a1e1a]/10"
                    >
                      <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() =>
                            onUpdateMeta(repo.id, {
                              todos: todos.map((t) => (t.id === item.id ? { ...t, done: !t.done } : t)),
                            })
                          }
                          className="accent-[#175c3c]"
                        />
                        <span
                          className={`text-sm truncate ${
                            item.done ? 'line-through text-[#627061]' : 'text-[#1a1e1a]'
                          }`}
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMeta(repo.id, { todos: todos.filter((t) => t.id !== item.id) })
                        }
                        className="text-[#b42323]/70 hover:text-[#b42323] cursor-pointer bg-transparent border-0 p-1"
                        aria-label="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Edit / Delete */}
              <div className="relative z-10 border-t border-[#627061]/35 pt-4 mt-auto flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(repo)}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#525d51] hover:text-[#1a1e1a] cursor-pointer bg-transparent border-0 p-0"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Metadata
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustom(repo.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#b42323] hover:underline cursor-pointer bg-transparent border-0 p-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Custom Repo
                  </button>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
