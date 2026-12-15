import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG } from '../config/site';
import { LiveSimulationCard, UpcomingSimulationCard } from '../components/SimulationCard';

export function HomePage() {
  const liveSims = SIMULATIONS.filter((s) => s.status === 'live');
  const upcomingSims = SIMULATIONS.filter((s) => s.status === 'coming-soon');

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      {/* Editorial Hero */}
      <section className="mb-16 max-w-2xl">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
          Interactive Explorable Explanations
        </p>

        <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl leading-[1.12]">
          {SITE_CONFIG.tagline}
        </h1>

        <p className="mt-5 text-base sm:text-lg leading-relaxed text-zinc-400">
          {SITE_CONFIG.description}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/simulations/black-holes"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-white transition-colors"
          >
            <span>Explore Black Holes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/simulations/sorting"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900 transition-colors"
          >
            <span>Sorting Lab</span>
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mb-16">
        <div className="mb-5 flex items-baseline justify-between border-b border-zinc-800/70 pb-3">
          <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-400">
            Disciplines
          </h2>
          <span className="font-mono text-xs text-zinc-500">{CATEGORIES.length} categories</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={cat.route}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800/70 bg-zinc-900/30 p-4 hover:border-zinc-700 hover:bg-zinc-900/60 transition-all"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-zinc-400">
                    {cat.status === 'live' ? 'Active' : 'Loading'}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-white transition-colors">
                  {cat.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{cat.description}</p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
                <span>Open</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Simulations */}
      <section id="catalog" className="mb-16">
        <div className="mb-5 flex items-baseline justify-between border-b border-zinc-800/70 pb-3">
          <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-400">
            Available Now
          </h2>
          <span className="font-mono text-xs text-zinc-500">
            {liveSims.length} simulations
          </span>
        </div>

        <div className="grid gap-4">
          {liveSims.map((sim) => (
            <LiveSimulationCard key={sim.id} sim={sim} />
          ))}
        </div>
      </section>

      {/* Upcoming Modules */}
      <section>
        <div className="mb-5 flex items-baseline justify-between border-b border-zinc-800/70 pb-3">
          <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-400">
            Planned
          </h2>
          <span className="font-mono text-xs text-zinc-500">
            {upcomingSims.length} modules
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
