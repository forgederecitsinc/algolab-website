import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles, Loader2 } from 'lucide-react';
import { BADGE_CLASSES, CATEGORIES, SIMULATIONS, SITE_CONFIG } from '../config/site';
import { LiveSimulationCard, UpcomingSimulationCard } from '../components/SimulationCard';

export function HomePage() {
  const liveSims = SIMULATIONS.filter((s) => s.status === 'live');
  const upcomingSims = SIMULATIONS.filter((s) => s.status === 'coming-soon');

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Editorial Hero */}
      <section className="mb-14 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive Explorable Explanations</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl leading-[1.12]">
          {SITE_CONFIG.tagline}
        </h1>

        <p className="mt-5 text-base sm:text-lg leading-relaxed text-zinc-400">
          {SITE_CONFIG.description}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            to="/simulations/sorting"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-300 transition-colors"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Launch Sorting Simulation</span>
          </Link>
          <a
            href="#categories"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800 transition-colors"
          >
            <span>Browse Categories</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mb-14">
        <div className="mb-6 flex items-baseline justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Categories
          </h2>
          <span className="font-mono text-xs text-zinc-500">
            {CATEGORIES.length} disciplines
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={cat.route}
              className={`group flex flex-col justify-between rounded-xl border p-4 transition-all ${
                cat.status === 'live'
                  ? 'border-cyan-500/30 bg-cyan-500/5 hover:border-cyan-400/60'
                  : 'border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${BADGE_CLASSES[cat.accent]}`}
                  >
                    {cat.status === 'live' ? 'Live' : 'Loading'}
                  </span>
                  {cat.status === 'loading' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-500" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </div>

                <h3 className="text-base font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors">
                  {cat.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {cat.description}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-zinc-400 group-hover:text-cyan-300 transition-colors">
                <span>{cat.status === 'live' ? 'Open' : 'View status'}</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Simulations */}
      <section id="catalog" className="mb-14">
        <div className="mb-6 flex items-baseline justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Available Now
          </h2>
          <span className="font-mono text-xs text-zinc-500">{liveSims.length} interactive module</span>
        </div>

        <div className="grid gap-6">
          {liveSims.map((sim) => (
            <LiveSimulationCard key={sim.id} sim={sim} />
          ))}
        </div>
      </section>

      {/* Upcoming Modules */}
      <section>
        <div className="mb-6 flex items-baseline justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Roadmap · Coming Soon
          </h2>
          <span className="font-mono text-xs text-zinc-500">
            {upcomingSims.length} planned modules
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {upcomingSims.map((sim) => (
            <UpcomingSimulationCard key={sim.id} sim={sim} />
          ))}
        </div>
      </section>
    </div>
  );
}
