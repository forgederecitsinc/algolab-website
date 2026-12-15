import { useMemo, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Atom, Calendar, Compass, Cpu, Flame, History, Orbit, Palette, Search, Sparkles, Swords, User, Wifi } from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG, type CategoryId } from '../config/site';
import { HeroField } from '../components/HeroField';
import { HeroSandbox } from '../components/HeroSandbox';
import { LiveSimulationCard, UpcomingSimulationCard } from '../components/SimulationCard';
import { labProgress } from '../state/labProgress';

type FilterTab = 'all' | 'space' | 'tech' | 'mechanical' | 'computer-science';

const FEATURED_IDS = ['black-holes', 'gravitational-waves', 'wifi', 'sorting'];

export function HomePage() {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [searchText, setSearchText] = useState('');
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);

  const liveSims = useMemo(() => SIMULATIONS.filter((s) => s.status === 'live'), []);
  const upcomingSims = useMemo(() => SIMULATIONS.filter((s) => s.status === 'coming-soon'), []);
  const featuredSims = useMemo(
    () => FEATURED_IDS.map((id) => liveSims.find((s) => s.id === id)).filter(Boolean),
    [liveSims],
  );

  const lastVisitedSim = useMemo(
    () => liveSims.find((s) => s.id === progress.lastVisitedId) ?? null,
    [liveSims, progress.lastVisitedId],
  );

  const recentSims = useMemo(
    () =>
      progress.recentIds
        .map((id) => liveSims.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [liveSims, progress.recentIds],
  );

  const recommendedSims = useMemo(() => {
    const uncompleted = liveSims.filter((s) => !progress.completedIds.includes(s.id));
    if (lastVisitedSim) {
      const sameCat = uncompleted.filter((s) => s.categoryId === lastVisitedSim.categoryId);
      if (sameCat.length > 0) return sameCat.slice(0, 3);
    }
    return uncompleted.slice(0, 3);
  }, [liveSims, progress.completedIds, lastVisitedSim]);

  const visibleSims = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return liveSims.filter((s) => {
      const matchesCat = filter === 'all' || s.categoryId === filter;
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [filter, liveSims, searchText]);

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: `All (${liveSims.length})` },
    { id: 'space', label: 'Space' },
    { id: 'tech', label: 'Tech' },
    { id: 'mechanical', label: 'Mechanical' },
    { id: 'computer-science', label: 'Computer Science' },
  ];

  return (
    <div className="relative">
      {/* Elevated Interactive Hero with Live Sandbox */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-subtle-grid" />
        <HeroField />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  {lastVisitedSim
                    ? `Welcome back · ${progress.completedIds.length}/${liveSims.length} experiments completed`
                    : `${liveSims.length} interactive physics & CS labs`}
                </span>
              </div>

              <h1 className="text-4xl font-semibold tracking-[-0.035em] text-zinc-50 sm:text-5xl lg:text-[3.85rem] leading-[1.06]">
                See how complex systems{' '}
                <span className="bg-gradient-to-r from-sky-300 via-zinc-100 to-violet-300 bg-clip-text text-transparent">
                  actually work.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-zinc-400">
                {SITE_CONFIG.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {lastVisitedSim ? (
                  <Link
                    to={lastVisitedSim.route ?? '/simulations/black-holes'}
                    className="group inline-flex items-center gap-2 rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-950 shadow-lg shadow-white/5 hover:bg-white transition-all"
                  >
                    <span>Continue: {lastVisitedSim.title}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                ) : (
                  <Link
                    to="/simulations/black-holes"
                    className="group inline-flex items-center gap-2 rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-950 shadow-lg shadow-white/5 hover:bg-white transition-all"
                  >
                    <span>Launch Black Hole Lab</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}
                <a
                  href="#simulations"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-200 backdrop-blur-md hover:border-white/20 hover:bg-white/[0.07] transition-all"
                >
                  <span>Browse All {liveSims.length}</span>
                </a>
              </div>
            </motion.div>

            {/* Interactive "Try It Yourself" Mini-Lab */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <HeroSandbox />
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 space-y-20">
        {/* Personalized Recently Explored + Recommended Next (shown after first visit) */}
        {recentSims.length > 0 && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2 text-xs font-medium text-zinc-300">
                <History className="h-3.5 w-3.5 text-sky-400" />
                <span>Recently Explored</span>
              </div>
              <div className="space-y-2">
                {recentSims.map((sim) => (
                  <Link
                    key={sim.id}
                    to={sim.route ?? '/'}
                    className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5 text-sm hover:border-white/15 hover:bg-white/[0.05] transition-colors"
                  >
                    <span className="font-medium text-zinc-100">{sim.title}</span>
                    <span className="font-mono text-[11px] text-zinc-500">{sim.category}</span>
                  </Link>
                ))}
              </div>
            </div>

            {recommendedSims.length > 0 && (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Recommended Next</span>
                </div>
                <div className="space-y-2">
                  {recommendedSims.map((sim) => (
                    <Link
                      key={sim.id}
                      to={sim.route ?? '/'}
                      className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5 text-sm hover:border-white/15 hover:bg-white/[0.05] transition-colors"
                    >
                      <span className="font-medium text-zinc-100">{sim.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Laboratory Destinations Portal */}
        <section>
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                Digital Laboratory
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                Choose your workspace.
              </h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Discovery Universe',
                desc: 'Pan and zoom through interconnected science & algorithm worlds.',
                to: '/universe',
                icon: Compass,
                accent: 'text-sky-400',
              },
              {
                title: 'Chaos Playground',
                desc: 'Manipulate gravity, collisions, and vortex forces in real time.',
                to: '/chaos',
                icon: Flame,
                accent: 'text-rose-400',
              },
              {
                title: 'Generative Art Lab',
                desc: 'Sculpt fractals, spirographs, and golden-angle patterns & export PNG.',
                to: '/art-lab',
                icon: Palette,
                accent: 'text-violet-400',
              },
              {
                title: 'Challenge Zone',
                desc: 'Race algorithms head-to-head and solve interactive mystery labs.',
                to: '/challenges',
                icon: Swords,
                accent: 'text-emerald-400',
              },
              {
                title: 'Daily Mission',
                desc: 'Solve today’s deterministic science challenge and build your streak.',
                to: '/daily',
                icon: Calendar,
                accent: 'text-amber-400',
              },
              {
                title: 'My Laboratory',
                desc: 'Review saved configs, artworks, XP level, milestones, and journal.',
                to: '/my-lab',
                icon: User,
                accent: 'text-zinc-200',
              },
            ].map((dest) => {
              const Icon = dest.icon;
              return (
                <Link
                  key={dest.to}
                  to={dest.to}
                  className="group flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 hover:border-white/20 hover:bg-white/[0.04] transition-all"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] ${dest.accent}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-white">
                      {dest.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">{dest.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Flagship Highlights Bento */}
        <section>
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                Featured Experiences
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                Built to touch, drag, and test.
              </h2>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {featuredSims.map((sim, idx) => {
              if (!sim) return null;
              const Icon =
                sim.id === 'black-holes'
                  ? Orbit
                  : sim.id === 'gravitational-waves'
                    ? Atom
                    : sim.id === 'wifi'
                      ? Wifi
                      : Cpu;

              return (
                <motion.div
                  key={sim.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to={sim.route ?? '/'}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-6 sm:p-7 hover:border-white/20 transition-all"
                  >
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 group-hover:scale-105 transition-transform">
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400">
                          {sim.category}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold tracking-tight text-zinc-50 group-hover:text-white">
                        {sim.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{sim.subtitle}</p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs font-medium text-zinc-300 group-hover:text-white">
                      <span>Open simulation</span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Disciplines Overview */}
        <section id="categories">
          <div className="mb-7 flex items-baseline justify-between border-b border-white/[0.07] pb-3.5">
            <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              Disciplines
            </h2>
            <span className="font-mono text-xs text-zinc-500">{CATEGORIES.length} tracks</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((cat, idx) => {
              const count = liveSims.filter((s) => s.categoryId === (cat.id as CategoryId)).length;
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <Link
                    to={cat.route}
                    className="group flex h-full flex-col justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 hover:border-white/20 hover:bg-white/[0.045] transition-all"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-zinc-400">
                          {cat.status === 'live' ? `${count} live` : 'Loading'}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-300 transition-colors" />
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-white">
                        {cat.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {cat.description}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Filterable + Searchable Full Simulations Catalog */}
        <section id="simulations">
          <div className="mb-7 flex flex-col gap-4 border-b border-white/[0.07] pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-50">
                All Interactive Simulations
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Filter simulations..."
                  aria-label="Filter simulations"
                  className="w-full rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] p-1">
              {filterTabs.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`relative rounded-full px-3 py-1 text-xs transition-colors ${
                      isActive ? 'text-zinc-950 font-medium' : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="home-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-zinc-100"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleSims.map((sim) => (
              <LiveSimulationCard key={sim.id} sim={sim} />
            ))}
          </div>
        </section>

        {/* Planned Roadmap */}
        <section>
          <div className="mb-6 flex items-baseline justify-between border-b border-white/[0.07] pb-3.5">
            <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              In Development
            </h2>
            <span className="font-mono text-xs text-zinc-500">{upcomingSims.length} planned</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {upcomingSims.map((sim) => (
              <UpcomingSimulationCard key={sim.id} sim={sim} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
