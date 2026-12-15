import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { BADGE_CLASSES, CATEGORIES, SIMULATIONS, type CategoryId } from '../config/site';
import { LiveSimulationCard, UpcomingSimulationCard } from '../components/SimulationCard';

interface CategoryPageProps {
  categoryId: CategoryId;
}

export function CategoryPage({ categoryId }: CategoryPageProps) {
  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const categorySims = SIMULATIONS.filter((s) => s.categoryId === category.id);
  const liveSims = categorySims.filter((s) => s.status === 'live');
  const upcomingSims = categorySims.filter((s) => s.status === 'coming-soon');

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Categories</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span
            className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-medium ${BADGE_CLASSES[category.accent]}`}
          >
            Category
          </span>
          {category.status === 'live' ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />
              Loading
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
          {category.label}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-400">
          {category.description}
        </p>
      </div>

      {category.status === 'loading' ? (
        <section
          aria-live="polite"
          className="rounded-2xl border border-zinc-800/90 bg-zinc-900/40 p-8 sm:p-12"
        >
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300">
              <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
            </div>

            <h2 className="text-xl font-semibold text-zinc-100">
              Loading {category.label}...
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Interactive simulations for <span className="text-zinc-200">{category.label}</span>{' '}
              are not built yet. Check back soon, or explore our live Computer Science lab in the
              meantime.
            </p>

            {/* Subtle loading skeleton bars */}
            <div className="mt-6 w-full space-y-2.5" aria-hidden="true">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/80">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-cyan-500/40" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-14 animate-pulse rounded-lg border border-zinc-800/70 bg-zinc-950/60" />
                <div className="h-14 animate-pulse rounded-lg border border-zinc-800/70 bg-zinc-950/60" />
                <div className="h-14 animate-pulse rounded-lg border border-zinc-800/70 bg-zinc-950/60" />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/computer-science"
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-300 transition-colors"
              >
                <span>Explore Computer Science</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500 transition-colors"
              >
                <span>All Categories</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-12">
          {liveSims.length > 0 && (
            <section>
              <div className="mb-6 flex items-baseline justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                  Available Now
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  {liveSims.length} interactive module
                </span>
              </div>
              <div className="grid gap-6">
                {liveSims.map((sim) => (
                  <LiveSimulationCard key={sim.id} sim={sim} />
                ))}
              </div>
            </section>
          )}

          {upcomingSims.length > 0 && (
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
          )}
        </div>
      )}
    </div>
  );
}
