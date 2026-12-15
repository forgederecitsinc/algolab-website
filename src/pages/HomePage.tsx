import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles, Clock } from 'lucide-react';
import { SIMULATIONS, SITE_CONFIG, type SimulationEntry } from '../config/site';

const ACCENT_CLASSES: Record<SimulationEntry['accent'], string> = {
  cyan: 'border-cyan-500/30 hover:border-cyan-400/60 bg-cyan-500/5',
  emerald: 'border-zinc-800 bg-zinc-900/40',
  violet: 'border-zinc-800 bg-zinc-900/40',
  amber: 'border-zinc-800 bg-zinc-900/40',
  rose: 'border-zinc-800 bg-zinc-900/40',
};

const BADGE_CLASSES: Record<SimulationEntry['accent'], string> = {
  cyan: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30',
  emerald: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  violet: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
  amber: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
  rose: 'text-rose-300 bg-rose-500/10 border-rose-500/20',
};

export function HomePage() {
  const liveSims = SIMULATIONS.filter((s) => s.status === 'live');
  const upcomingSims = SIMULATIONS.filter((s) => s.status === 'coming-soon');

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Editorial Hero */}
      <section className="mb-16 max-w-3xl">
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
            href="#catalog"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800 transition-colors"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </a>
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
            <Link
              key={sim.id}
              to={sim.route ?? '/'}
              className={`group relative overflow-hidden rounded-2xl border p-6 sm:p-8 transition-all ${ACCENT_CLASSES[sim.accent]}`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="mb-3 flex items-center gap-2.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${BADGE_CLASSES[sim.accent]}`}
                    >
                      {sim.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Interactive
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold tracking-tight text-zinc-50 group-hover:text-cyan-300 transition-colors">
                    {sim.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-400">
                    {sim.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {sim.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 font-mono text-xs text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Decorative miniature sorting bar preview */}
                <div className="flex flex-col items-start lg:items-end justify-between gap-4">
                  <div
                    aria-hidden="true"
                    className="flex h-24 w-48 items-end gap-1.5 rounded-xl border border-zinc-800/90 bg-zinc-950/90 p-3"
                  >
                    {[38, 72, 24, 90, 54, 65, 30, 82, 46, 95].map((h, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${h}%` }}
                        className={`flex-1 rounded-t-sm transition-all duration-300 ${
                          idx === 3 || idx === 7
                            ? 'bg-cyan-400'
                            : idx === 1
                              ? 'bg-amber-400'
                              : 'bg-zinc-700 group-hover:bg-zinc-600'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Open simulation</span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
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
            <div
              key={sim.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 opacity-85"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${BADGE_CLASSES[sim.accent]}`}
                  >
                    {sim.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                    <Clock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-zinc-200">{sim.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{sim.subtitle}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {sim.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-zinc-800 bg-zinc-950/70 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
