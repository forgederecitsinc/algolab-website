import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Lock,
  Menu,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG } from '../config/site';
import { soundEngine } from '../audio/soundEngine';
import { ACHIEVEMENTS, labProgress } from '../state/labProgress';
import { AchievementToast } from './AchievementToast';
import { LabGuide } from './LabGuide';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [awardsOpen, setAwardsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const logoClicksRef = useRef<number>(0);

  const { scrollY } = useScroll();
  const ambientY = useTransform(scrollY, [0, 1200], [0, -70]);

  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);

  const isMuted = useSyncExternalStore(
    (cb) => soundEngine.subscribe(cb),
    () => soundEngine.isMuted(),
  );

  const activeCategoryId =
    SIMULATIONS.find((s) => location.pathname.startsWith(s.route ?? '__none__'))?.categoryId ??
    CATEGORIES.find((c) => c.route === location.pathname)?.id ??
    (location.pathname === '/' ? 'all' : undefined);

  // Cmd+K / Ctrl+K shortcut for quick-jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAwardsOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAwardsOpen(false);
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

    const title = matchedSim
      ? `${matchedSim.title} — ${SITE_CONFIG.name}`
      : matchedCat
        ? `${matchedCat.label} — ${SITE_CONFIG.name}`
        : `${SITE_CONFIG.name} — Interactive Science, Tech & Algorithm Simulations`;

    const description = matchedSim
      ? matchedSim.subtitle
      : matchedCat
        ? matchedCat.description
        : SITE_CONFIG.description;

    document.title = title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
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
      setAwardsOpen(false);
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
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050507]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-100 shadow-inner shadow-white/5">
              <Cpu className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm sm:text-[15px] tracking-[-0.02em]">{SITE_CONFIG.name}</span>
          </Link>

          {/* Desktop nav with spring-animated active pill */}
          <nav
            aria-label="Primary categories"
            className="hidden md:flex items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 text-xs"
          >
            <Link
              to="/"
              className={`relative rounded-full px-3 py-1.5 transition-colors ${
                activeCategoryId === 'all' ? 'text-zinc-950 font-medium' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {activeCategoryId === 'all' && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-zinc-100"
                />
              )}
              <span className="relative z-10">Overview</span>
            </Link>

            {CATEGORIES.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <Link
                  key={cat.id}
                  to={cat.route}
                  className={`relative rounded-full px-3 py-1.5 transition-colors ${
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
                  <span className="relative z-10">{cat.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right actions: Search (Cmd+K), Achievements, Guide, Sound toggle, Mobile menu */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search simulations"
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-400 hover:border-white/15 hover:text-zinc-100 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline-block rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setAwardsOpen(true)}
              title="Exploration milestones"
              aria-label="Exploration milestones"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1.5 text-xs text-zinc-300 hover:border-white/15 hover:text-white transition-colors"
            >
              <Award className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-mono text-[11px] tabular-nums">
                {progress.completedIds.length}/{liveSimulations.length}
              </span>
            </button>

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
              onClick={() => soundEngine.toggleMute()}
              title={isMuted ? 'Unmute sound' : 'Mute sound'}
              aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-1.5 text-zinc-400 hover:border-white/15 hover:text-zinc-100 transition-colors"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-zinc-300 hover:text-white transition-colors"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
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
              className="md:hidden overflow-hidden border-t border-white/[0.06] bg-[#050507]/95 backdrop-blur-xl"
            >
              <nav aria-label="Mobile categories" className="flex flex-col gap-1 px-4 py-3">
                <Link
                  to="/"
                  className={`flex min-h-11 items-center justify-between rounded-lg px-3 text-sm ${
                    activeCategoryId === 'all'
                      ? 'bg-white/[0.08] font-medium text-white'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                  }`}
                >
                  <span>Overview</span>
                </Link>
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategoryId === cat.id;
                  return (
                    <Link
                      key={cat.id}
                      to={cat.route}
                      className={`flex min-h-11 items-center justify-between rounded-lg px-3 text-sm ${
                        isActive
                          ? 'bg-white/[0.08] font-medium text-white'
                          : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {cat.status === 'live' ? 'Live' : 'Loading'}
                      </span>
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
            <span>Interactive Science, Tech &amp; Algorithm Simulations</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/space" className="hover:text-zinc-300 transition-colors">
              Space
            </Link>
            <Link to="/tech" className="hover:text-zinc-300 transition-colors">
              Tech
            </Link>
            <Link to="/mechanical" className="hover:text-zinc-300 transition-colors">
              Mechanical
            </Link>
            <Link to="/computer-science" className="hover:text-zinc-300 transition-colors">
              CS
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
                  placeholder="Jump to a simulation (e.g. Black Holes, Wi-Fi, Gears, Sorting)..."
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

      {/* Exploration Progress & Achievements Modal */}
      <AnimatePresence>
        {awardsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setAwardsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Laboratory Progress & Milestones"
              className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b10] p-6 shadow-2xl shadow-black/80"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-50">Lab Progress</h2>
                  <p className="text-xs text-zinc-400">
                    Stored locally on your device · No account needed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAwardsOpen(false)}
                  aria-label="Close progress dialog"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Overall completion bar */}
              <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">Experiments Completed</span>
                  <span className="font-mono font-medium text-zinc-100 tabular-nums">
                    {progress.completedIds.length} / {liveSimulations.length}
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.round((progress.completedIds.length / Math.max(1, liveSimulations.length)) * 100)}%`,
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                  />
                </div>
              </div>

              {/* Milestones */}
              <div className="mt-5 space-y-2.5">
                {ACHIEVEMENTS.map((a) => {
                  const unlocked = progress.unlockedAchievements.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`flex items-center gap-3 rounded-xl border p-3 ${
                        unlocked
                          ? 'border-amber-400/25 bg-amber-400/[0.06]'
                          : 'border-white/[0.06] bg-white/[0.015] opacity-65'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          unlocked
                            ? 'bg-amber-400/20 text-amber-300'
                            : 'bg-white/[0.04] text-zinc-500'
                        }`}
                      >
                        {unlocked ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-zinc-100">
                          {a.secret && !unlocked ? 'Hidden Discovery' : a.title}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {a.secret && !unlocked
                            ? 'Hint: Try clicking the AlgoLab logo 5 times.'
                            : a.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4 text-[11px] text-zinc-500">
                <span>
                  {progress.unlockedAchievements.length} / {ACHIEVEMENTS.length} milestones
                </span>
                <button
                  type="button"
                  onClick={() => labProgress.resetProgress()}
                  className="text-zinc-500 hover:text-rose-300 transition-colors"
                >
                  Reset local progress
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
