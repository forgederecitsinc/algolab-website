import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Award,
  Compass,
  Cpu,
  Menu,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG } from '../config/site';
import { soundEngine, type SoundMode } from '../audio/soundEngine';
import { getLevelInfo, labProgress } from '../state/labProgress';
import { AchievementToast } from './AchievementToast';
import { LabGuide } from './LabGuide';

interface LayoutProps {
  children: React.ReactNode;
}

const LAB_DESTINATIONS = [
  { id: 'overview', label: 'Overview', to: '/' },
  { id: 'universe', label: 'Universe', to: '/universe' },
  { id: 'experiments', label: 'Experiments', to: '/space' },
  { id: 'challenges', label: 'Challenges', to: '/challenges' },
  { id: 'art-lab', label: 'Art Lab', to: '/art-lab' },
  { id: 'chaos', label: 'Chaos', to: '/chaos' },
  { id: 'daily', label: 'Daily', to: '/daily' },
  { id: 'my-lab', label: 'My Lab', to: '/my-lab' },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [query, setQuery] = useState('');
  const logoClicksRef = useRef<number>(0);

  const { scrollY } = useScroll();
  const ambientY = useTransform(scrollY, [0, 1200], [0, -70]);

  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const levelInfo = getLevelInfo(progress.xp);

  const isMuted = useSyncExternalStore(
    (cb) => soundEngine.subscribe(cb),
    () => soundEngine.isMuted(),
  );
  const volume = useSyncExternalStore(
    (cb) => soundEngine.subscribe(cb),
    () => soundEngine.getVolume(),
  );
  const soundMode = useSyncExternalStore(
    (cb) => soundEngine.subscribe(cb),
    () => soundEngine.getMode(),
  );

  const activeDestId = useMemo(() => {
    const p = location.pathname;
    if (p === '/') return 'overview';
    if (p === '/universe') return 'universe';
    if (p === '/challenges') return 'challenges';
    if (p === '/art-lab') return 'art-lab';
    if (p === '/chaos') return 'chaos';
    if (p === '/daily') return 'daily';
    if (p === '/my-lab') return 'my-lab';
    if (
      p.startsWith('/simulations') ||
      CATEGORIES.some((c) => c.route === p)
    ) {
      return 'experiments';
    }
    return undefined;
  }, [location.pathname]);

  // Cmd+K / Ctrl+K shortcut for quick-jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAudioOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAudioOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dynamic per-route SEO metadata
  useEffect(() => {
    const matchedSim = SIMULATIONS.find((s) => s.route === location.pathname);
    const matchedCat = CATEGORIES.find((c) => c.route === location.pathname);

    const routeMeta: Record<string, { title: string; desc: string }> = {
      '/universe': {
        title: `Discovery Universe — ${SITE_CONFIG.name}`,
        desc: 'Explore interconnected science, technology, mechanical, and algorithm worlds in an interactive constellation.',
      },
      '/chaos': {
        title: `Chaos Playground — ${SITE_CONFIG.name}`,
        desc: 'Experiment freely with gravity, particle collisions, restitution, and vortex forces in real time.',
      },
      '/art-lab': {
        title: `Generative Art Lab — ${SITE_CONFIG.name}`,
        desc: 'Create mathematical fractals, golden-angle spirals, spirographs, and flow fields in your browser.',
      },
      '/challenges': {
        title: `Challenge Zone — ${SITE_CONFIG.name}`,
        desc: 'Race sorting algorithms head-to-head, solve mystery physics experiments, and track personal records.',
      },
      '/daily': {
        title: `Daily Lab Mission — ${SITE_CONFIG.name}`,
        desc: 'Solve a fresh daily science or algorithm challenge and build your research streak.',
      },
      '/my-lab': {
        title: `My Laboratory & Journal — ${SITE_CONFIG.name}`,
        desc: 'View your lab level, unlocked milestones, saved experiments, generated art, and research journal.',
      },
    };

    const custom = routeMeta[location.pathname];
    const title = matchedSim
      ? `${matchedSim.title} — Interactive Simulation | ${SITE_CONFIG.name}`
      : matchedCat
        ? `${matchedCat.label} Simulations — ${SITE_CONFIG.name}`
        : custom
          ? custom.title
          : `${SITE_CONFIG.name} — Interactive Science, Tech, Space & Algorithm Simulations`;

    const description = matchedSim
      ? matchedSim.subtitle
      : matchedCat
        ? matchedCat.description
        : custom
          ? custom.desc
          : SITE_CONFIG.description;

    document.title = title;
    const setMeta = (selector: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', val);
    };
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta(
      'meta[property="og:url"]',
      `https://forgederecitsinc.github.io/algolab-website/${location.pathname === '/' ? '' : `#${location.pathname}`}`,
    );
    if (matchedSim) {
      setMeta(
        'meta[name="keywords"]',
        [matchedSim.title, matchedSim.category, ...matchedSim.tags, 'interactive simulation', 'AlgoLab'].join(', '),
      );
    }
  }, [location.pathname]);

  const liveSimulations = useMemo(() => SIMULATIONS.filter((s) => s.status === 'live'), []);
  const filteredSims = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveSimulations.slice(0, 8);
    return liveSimulations.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [liveSimulations, query]);

  function handleGlobalClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-sound-toggle]')) return;
    if (target.closest('a, button')) {
      soundEngine.playClick();
    }
    if (target.closest('a')) {
      setMobileOpen(false);
      setSearchOpen(false);
      setAudioOpen(false);
      setQuery('');
    }
  }

  function handleLogoClick() {
    logoClicksRef.current += 1;
    if (logoClicksRef.current >= 5) {
      logoClicksRef.current = 0;
      labProgress.unlockEasterEgg();
    }
  }

  return (
    <div
      onClick={handleGlobalClick}
      className="relative min-h-screen flex flex-col bg-[#050507] text-zinc-100"
    >
      {/* Scroll-reactive ambient background layers */}
      <motion.div
        aria-hidden="true"
        style={{ y: ambientY }}
        className="pointer-events-none fixed inset-0 bg-ambient-radial will-change-transform"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-noise opacity-[0.025]"
      />

      {/* Sticky glassmorphic navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050507]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-100">
              <Cpu className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm sm:text-[15px] tracking-[-0.02em]">{SITE_CONFIG.name}</span>
          </Link>

          {/* Desktop Laboratory Destinations */}
          <nav
            aria-label="Laboratory destinations"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 text-xs"
          >
            {LAB_DESTINATIONS.map((dest) => {
              const isActive = activeDestId === dest.id;
              return (
                <Link
                  key={dest.id}
                  to={dest.to}
                  className={`relative rounded-full px-2.5 py-1.5 transition-colors ${
                    isActive ? 'text-zinc-950 font-medium' : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">{dest.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search simulations"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-400 hover:border-white/15 hover:text-zinc-100 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="hidden sm:inline-block font-mono text-[10px] text-zinc-500">⌘K</kbd>
            </button>

            <Link
              to="/my-lab"
              title={`Level ${levelInfo.current.level}: ${levelInfo.current.title}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-200 hover:border-white/15 transition-colors"
            >
              <Award className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-mono text-[11px] tabular-nums">Lv.{levelInfo.current.level}</span>
            </Link>

            <button
              type="button"
              onClick={() => labProgress.reopenGuide()}
              title="Lab Assistant"
              aria-label="Open Lab Assistant"
              className="hidden sm:inline-flex rounded-lg border border-white/[0.06] bg-white/[0.02] p-1.5 text-zinc-400 hover:border-white/15 hover:text-zinc-100 transition-colors"
            >
              <Compass className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-sound-toggle
              onClick={() => setAudioOpen((o) => !o)}
              title="Sound of Science Controls"
              aria-label="Sound of Science Controls"
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-1.5 text-zinc-400 hover:border-white/15 hover:text-zinc-100 transition-colors"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-zinc-300 hover:text-white transition-colors"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Sound of Science Popover */}
            <AnimatePresence>
              {audioOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 z-50 w-60 rounded-2xl border border-white/10 bg-[#0b0b10]/95 p-4 shadow-2xl shadow-black/80 backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-100">Sound of Science</span>
                    <button
                      type="button"
                      data-sound-toggle
                      onClick={() => soundEngine.toggleMute()}
                      className="font-mono text-[11px] text-sky-300 hover:text-sky-200"
                    >
                      {isMuted ? 'Unmute' : 'Mute'}
                    </button>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                      <span>Master Volume</span>
                      <span className="font-mono">{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => soundEngine.setVolume(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {(['harmonic', 'minimal'] as SoundMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => soundEngine.setMode(m)}
                        className={`flex-1 rounded-lg py-1 text-[11px] capitalize transition-colors ${
                          soundMode === m
                            ? 'bg-zinc-100 font-medium text-zinc-950'
                            : 'border border-white/10 bg-white/[0.03] text-zinc-400'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-white/[0.06] bg-[#050507]/95 backdrop-blur-xl"
            >
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1.5 px-4 py-3">
                {LAB_DESTINATIONS.map((dest) => {
                  const isActive = activeDestId === dest.id;
                  return (
                    <Link
                      key={dest.id}
                      to={dest.to}
                      className={`flex min-h-11 items-center rounded-lg px-3 text-sm ${
                        isActive
                          ? 'bg-white/[0.1] font-medium text-white'
                          : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                      }`}
                    >
                      {dest.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content with smooth route entrance */}
      <main className="relative z-10 flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Minimal editorial footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#050507]/90 py-10 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="font-medium text-zinc-200">{SITE_CONFIG.name}</span>
            <span className="text-zinc-700">/</span>
            <span>Interactive Digital Science Laboratory</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/universe" className="hover:text-zinc-300 transition-colors">
              Universe
            </Link>
            <Link to="/chaos" className="hover:text-zinc-300 transition-colors">
              Chaos
            </Link>
            <Link to="/art-lab" className="hover:text-zinc-300 transition-colors">
              Art Lab
            </Link>
            <Link to="/challenges" className="hover:text-zinc-300 transition-colors">
              Challenges
            </Link>
            <Link to="/my-lab" className="hover:text-zinc-300 transition-colors">
              My Lab
            </Link>
          </div>
        </div>
      </footer>

      <LabGuide />
      <AchievementToast />

      {/* Command-K Quick Jump Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Quick jump to simulation"
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f] shadow-2xl shadow-black/80"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
                <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuery(val);
                    if (val.trim().toLowerCase() === 'singularity') {
                      labProgress.unlockEasterEgg();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filteredSims[0]?.route) {
                      setSearchOpen(false);
                      setQuery('');
                      navigate(filteredSims[0].route);
                    }
                  }}
                  placeholder="Jump to any simulation or lab (e.g. Black Holes, Chaos, Art, Sorting)..."
                  className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-zinc-200"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {filteredSims.length === 0 ? (
                  <p className="py-8 text-center text-xs text-zinc-500">
                    No simulations matching &ldquo;{query}&rdquo;
                  </p>
                ) : (
                  filteredSims.map((sim) => (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery('');
                        if (sim.route) navigate(sim.route);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.06] transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium text-zinc-100">{sim.title}</div>
                        <div className="text-xs text-zinc-400">{sim.category}</div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
