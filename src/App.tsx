import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Search,
  Lock,
  Unlock,
  Plus,
  Copy,
  Pin,
  Download,
  ExternalLink,
  Globe,
  GitFork,
  RefreshCw,
  LayoutGrid,
  List,
  Clock,
  Command,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  CATEGORIES,
  INITIAL_REPOS,
  LANGUAGE_COLORS,
  RepoCategory,
  RepoItem,
} from './data/repos';
import {
  HubState,
  RepoUserMeta,
  formatBytes,
  formatRelativeDate,
  loadHubState,
  saveHubState,
} from './lib/storage';
import { JaggedFrame } from './components/JaggedFrame';
import { WaypointRail, ChapterNode } from './components/WaypointRail';
import { RepoDrawer } from './components/RepoDrawer';
import { CommandPalette } from './components/CommandPalette';
import { AddRepoModal } from './components/AddRepoModal';
import { VaultPinModal } from './components/VaultPinModal';

const CHAPTERS: ChapterNode[] = [
  { id: 'hero', label: 'The Archive' },
  { id: 'releases', label: 'Shipped Files' },
  { id: 'desk', label: 'The Desk' },
  { id: 'telemetry', label: 'Telemetry' },
];

const PLATE_ANGLES = [-3.2, 2.4, -1.8, 3.1, -2.5, 1.7, -3.5, 2.1, -1.2, 2.9];

type ViewMode = 'plates' | 'list' | 'timeline';
type VisFilter = 'all' | 'public' | 'private';

function useToast() {
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const push = (text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2400);
  };
  return { toasts, push };
}

export default function App() {
  const [hub, setHub] = useState<HubState>(() => loadHubState());
  const [baseRepos, setBaseRepos] = useState<RepoItem[]>(INITIAL_REPOS);
  const [activeChapter, setActiveChapter] = useState('hero');
  const [featuredIdx, setFeaturedIdx] = useState(0);

  // Filters & view
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<RepoCategory>('All');
  const [vis, setVis] = useState<VisFilter>('all');
  const [langFilter, setLangFilter] = useState<string>('All');
  const [onlyReleases, setOnlyReleases] = useState(false);
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('plates');

  // Overlays
  const [selectedRepoId, setSelectedRepoId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; mode: 'add' | 'edit' | 'sync'; repo?: RepoItem | null }>({
    open: false,
    mode: 'add',
  });
  const [pinModal, setPinModal] = useState<{ open: boolean; mode: 'setup' | 'unlock' | 'change' }>({
    open: false,
    mode: 'unlock',
  });

  const requestToggleVault = () => {
    if (hub.vaultLocked) {
      if (hub.vaultPinHash) {
        setPinModal({ open: true, mode: 'unlock' });
      } else {
        setHub((prev) => ({ ...prev, vaultLocked: false }));
        toast('Private vault unlocked');
      }
    } else {
      if (!hub.vaultPinHash) {
        setPinModal({ open: true, mode: 'setup' });
      } else {
        setHub((prev) => ({ ...prev, vaultLocked: true }));
        toast('Private vault locked');
      }
    }
  };

  const { toasts, push: toast } = useToast();
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 750], [0, 110]);
  const heroBgScale = useTransform(scrollY, [0, 750], [1.08, 1.18]);

  // Persist hub state
  useEffect(() => {
    saveHubState(hub);
  }, [hub]);

  // Merge live/initial repos + custom repos
  const allRepos = useMemo(() => {
    const byId = new Map<string, RepoItem>();
    baseRepos.forEach((r) => byId.set(r.id, r));
    hub.customRepos.forEach((r) => byId.set(r.id, r));
    return Array.from(byId.values()).filter((r) => !hub.hiddenIds.includes(r.id));
  }, [baseRepos, hub.customRepos, hub.hiddenIds]);

  const customIdSet = useMemo(() => new Set(hub.customRepos.map((r) => r.id)), [hub.customRepos]);

  const featuredRepos = useMemo(
    () => allRepos.filter((r) => r.release !== null),
    [allRepos],
  );

  const selectedRepo = useMemo(
    () => allRepos.find((r) => r.id === selectedRepoId) || null,
    [allRepos, selectedRepoId],
  );

  // Counts
  const stats = useMemo(() => {
    const pub = allRepos.filter((r) => !r.isPrivate && !r.isFork).length;
    const priv = allRepos.filter((r) => r.isPrivate).length;
    const rel = allRepos.filter((r) => r.release).length;
    const forks = allRepos.filter((r) => r.isFork).length;
    const active = allRepos.filter((r) => {
      const s = hub.meta[r.id]?.statusOverride || r.status;
      return s !== 'Archived';
    }).length;
    const langMap = new Map<string, number>();
    allRepos.forEach((r) => {
      langMap.set(r.language, (langMap.get(r.language) || 0) + 1);
    });
    const langs = Array.from(langMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    return { total: allRepos.length, pub, priv, rel, forks, active, langs };
  }, [allRepos, hub.meta]);

  // Filtered desk repos (pinned first, then recently pushed)
  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRepos
      .filter((r) => category === 'All' || r.category === category)
      .filter((r) => {
        if (vis === 'public') return !r.isPrivate && !r.isFork;
        if (vis === 'private') return r.isPrivate;
        return true;
      })
      .filter((r) => langFilter === 'All' || r.language === langFilter)
      .filter((r) => !onlyReleases || Boolean(r.release))
      .filter((r) => !onlyPinned || Boolean(hub.meta[r.id]?.pinned))
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.language.toLowerCase().includes(q) ||
          r.topics.some((t) => t.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        const pa = hub.meta[a.id]?.pinned ? 1 : 0;
        const pb = hub.meta[b.id]?.pinned ? 1 : 0;
        if (pb !== pa) return pb - pa;
        return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
      });
  }, [allRepos, category, vis, langFilter, onlyReleases, onlyPinned, query, hub.meta]);

  // Scrollspy for right-edge WaypointRail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { threshold: [0.2, 0.45, 0.65] },
    );
    CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [hub.vaultLocked, hub.vaultPinHash]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(
        (document.activeElement?.tagName || '').toUpperCase(),
      );
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setSelectedRepoId(null);
        setModal((m) => ({ ...m, open: false }));
        setPinModal((p) => ({ ...p, open: false }));
        return;
      }
      if (!inInput && e.key.toLowerCase() === 'v') {
        requestToggleVault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hub.vaultLocked, hub.vaultPinHash]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(msg);
  };

  const updateMeta = (id: string, patch: Partial<RepoUserMeta>) => {
    setHub((prev) => ({
      ...prev,
      meta: { ...prev.meta, [id]: { ...(prev.meta[id] || {}), ...patch } },
    }));
  };

  const saveRepo = (repo: RepoItem) => {
    setHub((prev) => {
      const exists = prev.customRepos.some((r) => r.id === repo.id);
      const nextCustom = exists
        ? prev.customRepos.map((r) => (r.id === repo.id ? repo : r))
        : [...prev.customRepos, repo];
      return { ...prev, customRepos: nextCustom };
    });
    toast(`Saved dossier: ${repo.name}`);
  };

  const deleteCustomRepo = (id: string) => {
    setHub((prev) => ({ ...prev, customRepos: prev.customRepos.filter((r) => r.id !== id) }));
    toast('Removed custom repository');
  };

  const syncFromGitHub = async (token: string) => {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const endpoint = token
      ? 'https://api.github.com/user/repos?per_page=100&sort=pushed'
      : 'https://api.github.com/users/30012005hari/repos?per_page=100&sort=pushed';
    const res = await fetch(endpoint, { headers });
    if (!res.ok) {
      toast(`GitHub sync failed (HTTP ${res.status})`);
      return;
    }
    const data = (await res.json()) as Array<Record<string, any>>;
    const existingMap = new Map(baseRepos.map((r) => [r.name, r]));
    const merged: RepoItem[] = data.map((raw) => {
      const old = existingMap.get(raw.name);
      return {
        id: raw.name,
        name: raw.name,
        owner: raw.owner?.login || '30012005hari',
        description: raw.description || old?.description || '',
        isPrivate: Boolean(raw.private),
        isFork: Boolean(raw.fork),
        isArchived: Boolean(raw.archived),
        language: raw.language || old?.language || 'Other',
        topics: Array.isArray(raw.topics) && raw.topics.length ? raw.topics : old?.topics || [],
        category: old?.category || 'Web & Apps',
        status: old?.status || (raw.archived ? 'Archived' : 'Active'),
        defaultBranch: raw.default_branch || 'main',
        url: raw.html_url,
        homepageUrl: raw.homepage || '',
        pushedAt: raw.pushed_at || new Date().toISOString(),
        createdAt: raw.created_at || new Date().toISOString(),
        release: old?.release || null,
      };
    });
    setBaseRepos(merged);
    setHub((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
    toast(`Synced ${merged.length} repos live from GitHub`);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ hub, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hari-repo-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Downloaded JSON backup');
  };

  const importJson = (file: File) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result));
        if (parsed.hub) {
          setHub((prev) => ({ ...prev, ...parsed.hub }));
          toast('Backup restored');
        }
      } catch {
        toast('Invalid backup file');
      }
    };
    r.readAsText(file);
  };

  const featured = featuredRepos[featuredIdx % Math.max(1, featuredRepos.length)] || null;
  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setVis('all');
    setLangFilter('All');
    setOnlyReleases(false);
    setOnlyPinned(false);
  };
  const hasFilters =
    query !== '' || category !== 'All' || vis !== 'all' || langFilter !== 'All' || onlyReleases || onlyPinned;

  return (
    <div className="min-h-screen w-full relative">
      {/* Masked Blurred Floating Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
        <div className="header-mask absolute inset-0 h-24 pointer-events-none" />
        <div className="relative max-w-[1440px] mx-auto pl-5 pr-5 md:pl-10 md:pr-12 pt-4 pb-3 flex items-center justify-between gap-4 pointer-events-auto">
          <button
            type="button"
            onClick={() => scrollTo('hero')}
            className="text-left bg-transparent border-0 p-0 cursor-pointer shrink-0"
          >
            <div className="font-display text-2xl sm:text-[28px] leading-[0.88] text-white tracking-wide">
              HARI<br />ARCHIVE
            </div>
            <div className="font-editorial italic text-[11px] sm:text-xs text-[#a4c29f] mt-1 tracking-wide hidden sm:block">
              Code, releases &amp; private vaults
            </div>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            {[
              { id: 'releases', label: 'Shipped Files' },
              { id: 'desk', label: 'The Desk' },
              { id: 'telemetry', label: 'Telemetry' },
            ].map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => scrollTo(n.id)}
                className={`nav-link bg-transparent border-0 font-editorial text-lg text-white/90 hover:text-white cursor-pointer ${
                  activeChapter === n.id ? 'active text-white' : ''
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              title="Command Palette (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 bg-black/35 hover:bg-black/60 border border-white/20 text-white/90 font-mono-tech text-[11px] cursor-pointer transition-colors"
            >
              <Command className="w-3.5 h-3.5" />
              <span>K</span>
            </button>
            <button
              type="button"
              onClick={requestToggleVault}
              title={hub.vaultLocked ? 'Unlock Private Vault (V)' : 'Lock Private Vault (V)'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 border font-mono-tech text-[11px] uppercase cursor-pointer transition-colors ${
                hub.vaultLocked
                  ? 'bg-[#b42323]/80 border-[#f87171]/60 text-white'
                  : 'bg-black/35 border-white/20 text-white/90 hover:bg-black/60'
              }`}
            >
              {hub.vaultLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{hub.vaultLocked ? 'Locked' : 'Vault'}</span>
            </button>
            <button
              type="button"
              onClick={() => setModal({ open: true, mode: 'add' })}
              className="cta-cut inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 font-display text-base sm:text-lg tracking-wider border-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Repo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Right-Edge Chapter Waypoint Rail */}
      <WaypointRail chapters={CHAPTERS} activeId={activeChapter} onSelect={scrollTo} />

      {/* ==================== CHAPTER 1: HERO (pure CSS atmospheric gradient + scroll depth) ==================== */}
      <section
        id="hero"
        className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[#0d2224]"
      >
        <motion.div
          style={{ y: heroBgY, scale: heroBgScale }}
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(ellipse 90% 55% at 72% 72%, rgba(247, 133, 34, 0.38), transparent 60%), radial-gradient(ellipse 70% 50% at 18% 24%, rgba(164, 194, 159, 0.2), transparent 60%), linear-gradient(168deg, #0d2224 0%, #183b3e 42%, #29413f 68%, #70311d 92%, #17191a 100%)',
            }}
          />
        </motion.div>
        <div className="relative z-10 max-w-[1440px] w-full mx-auto pl-5 pr-5 sm:pr-16 md:pl-10 md:pr-20 pt-28 pb-24 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="ink-stamp text-[#a4c29f] text-[10.5px]">@30012005hari</span>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/65">
                {stats.total} Repositories Catalogued
              </span>
            </div>

            <h1 className="font-display text-[clamp(3.3rem,8.8vw,6.8rem)] leading-[0.88] text-white m-0 drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
              EVERY REPO.<br />
              <span className="text-[#f78522]">PUBLIC &amp;</span><br />
              CONFIDENTIAL.
            </h1>

            <p className="font-editorial text-xl sm:text-2xl text-white/85 max-w-[540px] leading-[1.4] mt-6 mb-8">
              An interactive command dossier for all your GitHub projects, prebuilt Windows EXEs, offline Android APKs, private vaults, and field notes.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => scrollTo('releases')}
                className="circle-arrow bg-transparent border-0 p-0 text-white"
              >
                <span className="font-display text-xl tracking-wide">Open Shipped Files</span>
                <span className="circle-arrow-dot">
                  <ArrowRight className="w-5 h-5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="font-mono-tech text-xs uppercase tracking-[0.12em] text-[#a4c29f] hover:text-white underline underline-offset-8 bg-transparent border-0 cursor-pointer transition-colors"
              >
                Search (Ctrl+K)
              </button>
            </div>
          </motion.div>

          {/* Hero tilted paper dossier preview */}
          <motion.div
            initial={{ opacity: 0, rotate: -6, y: 24 }}
            animate={{ opacity: 1, rotate: -2.5, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block justify-self-end w-full max-w-[390px]"
          >
            <div className="paper-sheet p-7 relative">
              <JaggedFrame variant={0} />
              <div className="relative z-10">
                <div className="flex items-center justify-between border-b border-[#627061]/45 pb-3 mb-4">
                  <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#525d51]">
                    Dossier Index · 2026
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f78522]" />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <div className="font-display text-5xl text-[#1a1e1a] leading-none tabular">{stats.total}</div>
                    <div className="font-mono-tech text-[10.5px] uppercase text-[#525d51] mt-1">Total Repos</div>
                  </div>
                  <div>
                    <div className="font-display text-5xl text-[#175c3c] leading-none tabular">{stats.pub}</div>
                    <div className="font-mono-tech text-[10.5px] uppercase text-[#525d51] mt-1">Public</div>
                  </div>
                  <div>
                    <div className="font-display text-5xl text-[#b42323] leading-none tabular">{stats.priv}</div>
                    <div className="font-mono-tech text-[10.5px] uppercase text-[#525d51] mt-1">Private Vault</div>
                  </div>
                  <div>
                    <div className="font-display text-5xl text-[#cf6407] leading-none tabular">{stats.rel}</div>
                    <div className="font-mono-tech text-[10.5px] uppercase text-[#525d51] mt-1">Shipped Builds</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#627061]/40">
                  <span className="ink-stamp text-[#b42323] text-[10px]">
                    {hub.vaultLocked ? 'Vault Locked' : 'Clearance Open'}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollTo('desk')}
                    className="font-mono-tech text-[11px] font-bold uppercase text-[#1a1e1a] hover:text-[#cf6407] bg-transparent border-0 cursor-pointer underline underline-offset-4"
                  >
                    Browse Desk →
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Torn-paper transition + funky marquee tape into Chapter 2 */}
        <div className="torn-edge-top absolute bottom-0 left-0 right-0 h-14 bg-[#17191a] pointer-events-none z-10" />
      </section>

      {/* Kinetic Diagonal Marquee Ribbon */}
      <div className="marquee-wrap relative z-20 -my-5 py-3 bg-[#f78522] border-y-2 border-[#1a1e1a] shadow-xl overflow-hidden -rotate-1 scale-[1.02]">
        <div className="marquee-track font-display text-xl sm:text-2xl tracking-[0.06em] text-[#1a1e1a] whitespace-nowrap select-none">
          {[0, 1].map((dup) => (
            <span key={dup} className="inline-flex items-center gap-6 pr-6">
              <span>NAM-ARMS</span><span>✦</span>
              <span>OPENSOUND SONY</span><span>✦</span>
              <span>PAPERLI-EXE</span><span>✦</span>
              <span>CAWT ECG</span><span>✦</span>
              <span>HEART-RISK</span><span>✦</span>
              <span>JARVIS PNT</span><span>✦</span>
              <span>TATA-STEEL</span><span>✦</span>
              <span>AETHER WEATHER</span><span>✦</span>
              <span>SIGN LANGUAGE</span><span>✦</span>
              <span>MULTIPROVIDER CHAT</span><span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ==================== CHAPTER 2: SHIPPED RELEASES ==================== */}
      <section
        id="releases"
        className="relative py-24 md:py-28 bg-[#17191a] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 55% at 18% 45%, rgba(180, 35, 35, 0.24), transparent 62%), radial-gradient(ellipse 55% 45% at 88% 35%, rgba(18, 97, 62, 0.26), transparent 60%)',
        }}
      >
        <div className="max-w-[1440px] mx-auto pl-5 pr-5 sm:pr-16 md:pl-10 md:pr-20">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f78522]">
                Chapter 02 · Prebuilt Releases
              </span>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4.1rem)] leading-[0.92] text-white mt-2 m-0">
                Shipped Dossiers
              </h2>
            </div>

            {featuredRepos.length > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFeaturedIdx((i) => (i - 1 + featuredRepos.length) % featuredRepos.length)
                  }
                  aria-label="Previous release"
                  className="circle-arrow-dot cursor-pointer border-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="font-mono-tech text-xs text-white/75 tabular px-1">
                  {String((featuredIdx % featuredRepos.length) + 1).padStart(2, '0')} /{' '}
                  {String(featuredRepos.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setFeaturedIdx((i) => (i + 1) % featuredRepos.length)}
                  aria-label="Next release"
                  className="circle-arrow-dot cursor-pointer border-0"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {featured && (
            <div className="relative">
              <motion.div
                key={featured.id}
                initial={{ opacity: 0.25, x: 30, rotate: 1.5, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="paper-sheet relative p-6 sm:p-10 max-w-[1000px] mx-auto"
              >
                <JaggedFrame variant={featuredIdx} />
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr] gap-8 items-start">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap mb-3">
                      <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#cf6407]">
                        Release {featured.release?.tagName}
                      </span>
                      <span className="text-[#627061]">·</span>
                      <span className="font-mono-tech text-[11px] uppercase text-[#525d51]">
                        {featured.language}
                      </span>
                    </div>

                    <h3 className="font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-[0.9] text-[#1a1e1a] m-0 pb-4 border-b border-[#627061]/50">
                      {hub.vaultLocked && featured.isPrivate ? 'REDACTED FILE' : featured.name}
                    </h3>

                    <p className="font-editorial text-[20px] leading-[1.45] text-[#1a1e1a] mt-5 mb-6">
                      {hub.vaultLocked && featured.isPrivate
                        ? 'This dossier belongs to your Private Vault. Unlock the vault in the top bar (or press V) to inspect its contents and download assets.'
                        : featured.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedRepoId(featured.id)}
                        className="cta-cut px-5 py-2.5 font-display text-lg tracking-wider border-0 cursor-pointer inline-flex items-center gap-2"
                      >
                        Inspect Dossier <ArrowRight className="w-4 h-4" />
                      </button>
                      <a
                        href={featured.release?.url || featured.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 border border-[#1a1e1a]/30 bg-white/55 text-[#1a1e1a] font-mono-tech text-xs font-bold uppercase no-underline hover:bg-white inline-flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Release Page
                      </a>
                    </div>
                  </div>

                  {/* Right stamp + assets column */}
                  <div className="flex flex-col gap-4 md:items-end">
                    <span
                      className={`ink-stamp text-xs ${
                        featured.isPrivate ? 'text-[#b42323]' : 'text-[#175c3c]'
                      }`}
                    >
                      {featured.isPrivate ? 'Confidential · Private' : 'Public Release'}
                    </span>

                    <div className="w-full border border-[#1a1e1a]/20 bg-white/45 p-4 flex flex-col gap-2">
                      <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.12em] text-[#525d51] mb-1">
                        Attached Binaries ({featured.release?.assets.length || 0})
                      </div>
                      {hub.vaultLocked && featured.isPrivate ? (
                        <div className="font-mono-tech text-xs text-[#b42323] py-1">
                          [Locked — press V to reveal]
                        </div>
                      ) : (
                        featured.release?.assets.map((a) => (
                          <a
                            key={a.name}
                            href={a.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white/80 border border-[#1a1e1a]/15 text-[#1a1e1a] no-underline hover:border-[#f78522] transition-colors"
                          >
                            <span className="font-mono-tech text-[11px] font-bold truncate">{a.name}</span>
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#525d51] tabular shrink-0">
                              {formatBytes(a.size)} <Download className="w-3 h-3 text-[#cf6407]" />
                            </span>
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== CHAPTER 3: THE DESK (FULL ARCHIVE) ==================== */}
      <section id="desk" className="wood-desk relative py-24 md:py-28">
        <div className="max-w-[1440px] mx-auto pl-5 pr-5 sm:pr-16 md:pl-10 md:pr-20">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f78522]">
                Chapter 03 · All Public &amp; Private Repos
              </span>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4.1rem)] leading-[0.92] text-white mt-2 m-0">
                The Archive Desk
              </h2>
            </div>

            {/* View Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-black/35 border border-white/15">
              {(
                [
                  { id: 'plates', label: 'Desk Plates', icon: LayoutGrid },
                  { id: 'list', label: 'Ledger', icon: List },
                  { id: 'timeline', label: 'Timeline', icon: Clock },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`relative px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.06em] inline-flex items-center gap-1.5 border-0 cursor-pointer transition-colors ${
                    viewMode === id ? 'text-[#1a1e1a] font-bold' : 'text-white/75 hover:text-white bg-transparent'
                  }`}
                >
                  {viewMode === id && (
                    <motion.span
                      layoutId="desk-view-pill"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 bg-[#ebe8e1]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10 hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Filter Toolbar */}
          <div className="bg-black/30 border border-white/15 p-4 mb-10 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by name, language, topic..."
                  className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/20 text-white placeholder:text-white/40 font-mono-tech text-xs focus:outline-none focus:border-[#f78522]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['all', 'public', 'private'] as VisFilter[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVis(v)}
                    className={`px-3 py-2 font-mono-tech text-[11px] uppercase border cursor-pointer transition-colors ${
                      vis === v
                        ? 'bg-[#f78522] border-[#f78522] text-white font-bold'
                        : 'bg-transparent border-white/20 text-white/80 hover:border-white/50'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyReleases((v) => !v)}
                className={`px-3 py-2 font-mono-tech text-[11px] uppercase border cursor-pointer inline-flex items-center gap-1.5 ${
                  onlyReleases
                    ? 'bg-[#175c3c] border-[#a4c29f] text-white font-bold'
                    : 'bg-transparent border-white/20 text-white/80 hover:border-white/50'
                }`}
              >
                <Package className="w-3.5 h-3.5" /> Releases
              </button>
              <button
                type="button"
                onClick={() => setOnlyPinned((v) => !v)}
                className={`px-3 py-2 font-mono-tech text-[11px] uppercase border cursor-pointer inline-flex items-center gap-1.5 ${
                  onlyPinned
                    ? 'bg-[#ebe8e1] border-[#ebe8e1] text-[#1a1e1a] font-bold'
                    : 'bg-transparent border-white/20 text-white/80 hover:border-white/50'
                }`}
              >
                <Pin className="w-3.5 h-3.5" /> Pinned
              </button>
              <button
                type="button"
                onClick={() => setModal({ open: true, mode: 'sync' })}
                className="px-3 py-2 font-mono-tech text-[11px] uppercase border border-white/20 text-[#a4c29f] hover:text-white hover:border-white/50 bg-transparent cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Sync
              </button>
            </div>

            {/* Category Stamps */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-2.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.06em] border cursor-pointer transition-colors ${
                    category === c
                      ? 'bg-[#ebe8e1] border-[#ebe8e1] text-[#1a1e1a] font-bold'
                      : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/15'
                  }`}
                >
                  {c}
                </button>
              ))}
              {langFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setLangFilter('All')}
                  className="px-2.5 py-1 bg-[#f78522] text-white font-mono-tech text-[10.5px] uppercase border-0 cursor-pointer"
                >
                  Lang: {langFilter} ✕
                </button>
              )}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto font-mono-tech text-[10.5px] uppercase text-[#a4c29f] hover:text-white bg-transparent border-0 cursor-pointer underline underline-offset-4"
                >
                  Reset ({filteredRepos.length}/{allRepos.length})
                </button>
              )}
            </div>
          </div>

          {/* VIEW 1: TILTED DESK PAPER PLATES */}
          {viewMode === 'plates' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
              {filteredRepos.map((repo, idx) => {
                const locked = hub.vaultLocked && repo.isPrivate;
                const um = hub.meta[repo.id] || {};
                const effStatus = um.statusOverride || repo.status;
                const angle = PLATE_ANGLES[idx % PLATE_ANGLES.length];
                return (
                  <motion.div
                    layout
                    key={repo.id}
                    initial={{ opacity: 0, y: 22, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22, delay: Math.min((idx % 4) * 0.04, 0.16) }}
                    onClick={() => {
                      if (locked) {
                        setPinModal({ open: true, mode: hub.vaultPinHash ? 'unlock' : 'setup' });
                        return;
                      }
                      setSelectedRepoId(repo.id);
                    }}
                    style={{ transform: `rotate(${angle}deg)` }}
                    className="paper-plate p-5 min-h-[240px] flex flex-col justify-between cursor-pointer select-none"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#627061]/35">
                        <span
                          className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1 ${
                            repo.isPrivate ? 'text-[#b42323]' : 'text-[#175c3c]'
                          }`}
                        >
                          {repo.isPrivate ? (
                            <>
                              <Lock className="w-3 h-3" /> Private
                            </>
                          ) : (
                            <>
                              <Globe className="w-3 h-3" /> Public
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateMeta(repo.id, { pinned: !um.pinned });
                          }}
                          title={um.pinned ? 'Unpin' : 'Pin'}
                          className={`p-1 border-0 bg-transparent cursor-pointer ${
                            um.pinned ? 'text-[#cf6407]' : 'text-[#525d51]/50 hover:text-[#1a1e1a]'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-display text-[22px] leading-[1.02] text-[#1a1e1a] mt-3 mb-2 break-words">
                        {locked ? 'CONFIDENTIAL' : repo.name.replace(/_/g, '_\u200b')}
                      </h3>

                      <p
                        className={`font-editorial text-[15.5px] leading-[1.38] text-[#2c332b] m-0 line-clamp-3 ${
                          locked ? 'blur-[4px] opacity-60' : ''
                        }`}
                      >
                        {locked
                          ? 'Hidden while Private Vault mode is active.'
                          : repo.description || 'No description yet — click to add notes.'}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#627061]/30 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] text-[#3a4239] font-bold">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ background: LANGUAGE_COLORS[repo.language] || '#94a3b8' }}
                        />
                        {repo.language}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {repo.release && !locked && (
                          <span className="font-mono-tech text-[9.5px] font-bold uppercase px-1.5 py-0.5 bg-[#175c3c] text-white">
                            {repo.release.tagName}
                          </span>
                        )}
                        {!locked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyText(`git clone ${repo.url}.git`, `Copied clone cmd: ${repo.name}`);
                            }}
                            title="Copy git clone"
                            className="p-1 text-[#525d51] hover:text-[#cf6407] bg-transparent border-0 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {effStatus === 'Shipped' && !locked && (
                      <span className="pointer-events-none absolute -top-2.5 -right-2 bg-[#f78522] text-white font-mono-tech text-[9px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 shadow">
                        Shipped
                      </span>
                    )}
                    {locked && (
                      <span className="ink-stamp text-[#b42323] text-[10px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#dfdcd6]/90">
                        Vault Locked
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* VIEW 2: EDITORIAL LEDGER TABLE */}
          {viewMode === 'list' && (
            <div className="paper-sheet p-4 sm:p-6 overflow-x-auto relative">
              <table className="w-full border-collapse text-left min-w-[680px] relative z-10">
                <thead>
                  <tr className="border-b-2 border-[#1a1e1a] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#525d51]">
                    <th className="py-2.5 pr-3">Repository</th>
                    <th className="py-2.5 px-3">Visibility</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Language</th>
                    <th className="py-2.5 px-3">Release</th>
                    <th className="py-2.5 pl-3 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRepos.map((repo) => {
                    const locked = hub.vaultLocked && repo.isPrivate;
                    return (
                      <tr
                        key={repo.id}
                        onClick={() => !locked && setSelectedRepoId(repo.id)}
                        className="border-b border-[#627061]/30 hover:bg-white/55 cursor-pointer transition-colors"
                      >
                        <td className="py-3 pr-3 font-display text-lg text-[#1a1e1a]">
                          {locked ? 'CONFIDENTIAL' : repo.name}
                        </td>
                        <td className="py-3 px-3 font-mono-tech text-[11px] uppercase font-bold">
                          <span className={repo.isPrivate ? 'text-[#b42323]' : 'text-[#175c3c]'}>
                            {repo.isPrivate ? 'Private' : repo.isFork ? 'Fork' : 'Public'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-editorial text-base text-[#2c332b]">
                          {repo.category}
                        </td>
                        <td className="py-3 px-3 font-mono-tech text-xs text-[#1a1e1a]">
                          {repo.language}
                        </td>
                        <td className="py-3 px-3 font-mono-tech text-xs">
                          {repo.release ? (
                            <span className="px-2 py-0.5 bg-[#175c3c] text-white font-bold">
                              {repo.release.tagName}
                            </span>
                          ) : (
                            <span className="text-[#627061]">—</span>
                          )}
                        </td>
                        <td className="py-3 pl-3 text-right font-mono-tech text-xs text-[#525d51] tabular">
                          {formatRelativeDate(repo.pushedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 3: CHRONOLOGICAL TIMELINE */}
          {viewMode === 'timeline' && (
            <div className="relative pl-6 sm:pl-10 border-l-2 border-[#f78522]/70 flex flex-col gap-5 max-w-[820px]">
              {filteredRepos.map((repo) => {
                const locked = hub.vaultLocked && repo.isPrivate;
                return (
                  <div
                    key={repo.id}
                    onClick={() => !locked && setSelectedRepoId(repo.id)}
                    className="relative paper-plate p-5 cursor-pointer"
                    style={{ transform: 'rotate(0deg)' }}
                  >
                    <span className="absolute -left-[33px] sm:-left-[49px] top-6 w-3.5 h-3.5 bg-[#f78522] border-2 border-[#2d0d16]" />
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-mono-tech text-[11px] font-bold uppercase text-[#cf6407] tabular">
                        {new Date(repo.pushedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span
                        className={`font-mono-tech text-[10px] font-bold uppercase ${
                          repo.isPrivate ? 'text-[#b42323]' : 'text-[#175c3c]'
                        }`}
                      >
                        {repo.isPrivate ? 'Private' : 'Public'} · {repo.language}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl text-[#1a1e1a] m-0">
                      {locked ? 'CONFIDENTIAL FILE' : repo.name}
                    </h3>
                    <p className="font-editorial text-[16px] text-[#2c332b] m-0 mt-1">
                      {locked ? 'Unlock Private Vault to read summary.' : repo.description || repo.category}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {filteredRepos.length === 0 && (
            <div className="paper-sheet p-10 text-center max-w-[460px] mx-auto">
              <p className="font-display text-2xl text-[#1a1e1a] m-0">No Dossiers Match</p>
              <button
                type="button"
                onClick={resetFilters}
                className="cta-cut mt-4 px-5 py-2 font-mono-tech text-xs font-bold uppercase border-0 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ==================== CHAPTER 4: TELEMETRY & COUNTERS ==================== */}
      <section id="telemetry" className="bg-[#121614] py-24 md:py-28 relative border-t border-white/10">
        <div className="max-w-[1440px] mx-auto pl-5 pr-5 sm:pr-16 md:pl-10 md:pr-20">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#a4c29f]">
            Chapter 04 · Live Repository Telemetry
          </span>
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.1rem)] leading-[0.92] text-white mt-2 mb-12">
            By The Numbers
          </h2>

          {/* Clickable Square Paper-Plate Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-14">
            {[
              { label: 'Total Repos', value: stats.total, color: '#1a1e1a', angle: -2.2, action: () => { resetFilters(); scrollTo('desk'); } },
              { label: 'Public Code', value: stats.pub, color: '#175c3c', angle: 2.1, action: () => { resetFilters(); setVis('public'); scrollTo('desk'); } },
              { label: 'Private Vault', value: stats.priv, color: '#b42323', angle: -1.6, action: () => { resetFilters(); setVis('private'); scrollTo('desk'); } },
              { label: 'Shipped Releases', value: stats.rel, color: '#cf6407', angle: 2.6, action: () => { resetFilters(); setOnlyReleases(true); scrollTo('desk'); } },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                style={{ transform: `rotate(${item.angle}deg)` }}
                className="paper-plate p-6 text-left border-0 cursor-pointer flex flex-col justify-between min-h-[155px]"
              >
                <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#525d51]">
                  {item.label}
                </span>
                <span
                  className="font-display text-6xl leading-none tabular mt-3"
                  style={{ color: item.color }}
                >
                  {item.value}
                </span>
                <span className="font-mono-tech text-[10px] uppercase text-[#525d51] mt-2">
                  Click to filter →
                </span>
              </button>
            ))}
          </div>

          {/* Interactive Language Chart (click bar to filter) */}
          <div className="paper-sheet p-6 sm:p-8 relative max-w-[920px]">
            <JaggedFrame variant={2} stroke="rgba(255,255,255,0.65)" />
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#627061]/40 pb-3 mb-5">
                <h3 className="font-display text-2xl sm:text-3xl text-[#1a1e1a] m-0">
                  Stack Distribution
                </h3>
                <span className="font-mono-tech text-[11px] uppercase text-[#525d51]">
                  Click any bar to filter The Desk
                </span>
              </div>
              <div className="w-full h-[270px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.langs} layout="vertical" margin={{ left: 16, right: 20 }}>
                    <XAxis type="number" allowDecimals={false} stroke="#525d51" fontSize={11} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={122}
                      stroke="#1a1e1a"
                      fontSize={11}
                      tick={{ fontFamily: 'Space Mono, monospace', fontWeight: 700 }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(26,30,26,0.06)' }}
                      contentStyle={{
                        background: '#1a1e1a',
                        border: 'none',
                        color: '#fff',
                        fontFamily: 'Space Mono, monospace',
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 4, 4, 0]}
                      className="cursor-pointer"
                      onClick={(d) => {
                        if (d?.name) {
                          setLangFilter(String(d.name));
                          scrollTo('desk');
                          toast(`Filtered desk by ${d.name}`);
                        }
                      }}
                    >
                      {stats.langs.map((entry, i) => (
                        <Cell
                          key={entry.name}
                          fill={i === 0 ? '#f78522' : i === 1 ? '#175c3c' : '#525d51'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-20 pt-8 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] text-white/55">
            <span>HARI (@30012005hari) · Local Repo Archive</span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setModal({ open: true, mode: 'sync' })}
                className="bg-transparent border-0 text-[#a4c29f] hover:text-white cursor-pointer underline underline-offset-4"
              >
                Sync &amp; Backup
              </button>
              <a
                href="https://github.com/30012005hari"
                target="_blank"
                rel="noreferrer"
                className="text-white/75 hover:text-[#f78522] no-underline"
              >
                github.com/30012005hari ↗
              </a>
            </div>
          </footer>
        </div>
      </section>

      {/* Slide-Over Dossier Drawer */}
      <RepoDrawer
        repo={selectedRepo}
        userMeta={selectedRepo ? hub.meta[selectedRepo.id] || {} : {}}
        onClose={() => setSelectedRepoId(null)}
        onUpdateMeta={updateMeta}
        onCopy={copyText}
        onEdit={(r) => setModal({ open: true, mode: 'edit', repo: r })}
        onDeleteCustom={deleteCustomRepo}
        isCustom={selectedRepo ? customIdSet.has(selectedRepo.id) : false}
      />

      {/* Command Palette (Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        repos={allRepos}
        vaultLocked={hub.vaultLocked}
        onClose={() => setPaletteOpen(false)}
        onSelectRepo={(r) => setSelectedRepoId(r.id)}
        onToggleVault={requestToggleVault}
        onOpenAdd={() => setModal({ open: true, mode: 'add' })}
        onJumpSection={scrollTo}
        onCopy={copyText}
        onSyncOpen={() => setModal({ open: true, mode: 'sync' })}
      />

      {/* Add / Edit / Sync Modal */}
      <AddRepoModal
        open={modal.open}
        mode={modal.mode}
        initial={modal.repo}
        token={hub.githubToken}
        lastSyncedAt={hub.lastSyncedAt}
        hasPin={Boolean(hub.vaultPinHash)}
        vaultLocked={hub.vaultLocked}
        onOpenChangePin={() => setPinModal({ open: true, mode: hub.vaultPinHash ? 'change' : 'setup' })}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
        onSaveRepo={saveRepo}
        onSaveToken={(t) => setHub((prev) => ({ ...prev, githubToken: t }))}
        onSyncLive={syncFromGitHub}
        onExportJson={exportJson}
        onImportJson={importJson}
      />

      {/* Vault PIN Lock Modal */}
      <VaultPinModal
        open={pinModal.open}
        mode={pinModal.mode}
        storedHash={hub.vaultPinHash}
        onClose={() => setPinModal((p) => ({ ...p, open: false }))}
        onSetPin={(hash) => {
          setHub((prev) => ({ ...prev, vaultPinHash: hash, vaultLocked: true, vaultPinRemoved: false }));
          toast('Vault PIN saved & locked');
        }}
        onUnlockSuccess={() => {
          setHub((prev) => ({ ...prev, vaultLocked: false }));
          toast('Private vault unlocked');
        }}
        onRemovePin={() => {
          setHub((prev) => ({ ...prev, vaultPinHash: '', vaultLocked: false, vaultPinRemoved: true }));
          toast('Vault PIN removed');
        }}
      />

      {/* Toasts */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="px-4 py-2 bg-[#1a1e1a] border border-[#f78522] text-white font-mono-tech text-xs shadow-xl"
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
