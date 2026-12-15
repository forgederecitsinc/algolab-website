import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Atom, Cpu, Orbit, Sparkles, Wifi } from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG, type CategoryId } from '../config/site';
import { HeroField } from '../components/HeroField';
import { LiveSimulationCard, UpcomingSimulationCard } from '../components/SimulationCard';

type FilterTab = 'all' | 'space' | 'tech' | 'mechanical' | 'computer-science';

const FEATURED_IDS = ['black-holes', 'gravitational-waves', 'wifi', 'sorting'];

export function HomePage() {
  const [filter, setFilter] = useState<FilterTab>('all');

  const liveSims = useMemo(() => SIMULATIONS.filter((s) => s.status === 'live'), []);
  const upcomingSims = useMemo(() => SIMULATIONS.filter((s) => s.status === 'coming-soon'), []);
  const featuredSims = useMemo(
    () => FEATURED_IDS.map((id) => liveSims.find((s) => s.id === id)).filter(Boolean),
    [liveSims],
  );

  const visibleSims = useMemo(() => {
    if (filter === 'all') return liveSims;
    return liveSims.filter((s) => s.categoryId === filter);
  }, [filter, liveSims]);

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: `All (${liveSims.length})` },
    { id: 'space', label: 'Space' },
    { id: 'tech', label: 'Tech' },
    { id: 'mechanical', label: 'Mechanical' },
    { id: 'computer-science', label: 'Computer Science' },
  ];

  return (
    <div className="relative">
      {/* Elevated Interactive Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-subtle-grid" />
        <HeroField />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>{liveSims.length} interactive physics &amp; CS labs</span>
            </div>

            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-zinc-50 sm:text-6xl lg:text-[4.25rem] leading-[1.06]">
              See how complex systems{' '}
              <span className="bg-gradient-to-r from-sky-300 via-zinc-100 to-violet-300 bg-clip-text text-transparent">
                actually work.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-zinc-400">
              {SITE_CONFIG.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to="/simulations/black-holes"
                className="group inline-flex items-center gap-2 rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-950 shadow-lg shadow-white/5 hover:bg-white transition-all"
              >
                <span>Launch Black Hole Lab</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="#simulations"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-200 backdrop-blur-md hover:border-white/20 hover:bg-white/[0.07] transition-all"
              >
                <span>Explore Catalog</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 space-y-24">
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

        {/* Filterable Full Simulations Catalog */}
        <section id="simulations">
          <div className="mb-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-50">
                All Interactive Simulations
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] p-1">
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
