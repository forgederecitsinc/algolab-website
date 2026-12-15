import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { CATEGORIES, SIMULATIONS, type CategoryId } from '../config/site';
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
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="mb-10">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Categories</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
          {category.label}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-400">
          {category.description}
        </p>
      </div>

      {category.status === 'loading' ? (
        <section
          aria-live="polite"
          className="rounded-xl border border-zinc-800/70 bg-zinc-900/30 p-10 sm:p-14"
        >
          <div className="mx-auto flex max-w-sm flex-col items-center text-center">
            <Loader2 className="mb-4 h-5 w-5 animate-spin text-zinc-400" />
            <h2 className="text-base font-medium text-zinc-100">
              Loading {category.label}…
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Simulations for this category are currently being prepared.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/space"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-white transition-colors"
              >
                <span>Explore Space</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/computer-science"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700 transition-colors"
              >
                <span>Computer Science</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-12">
          {liveSims.length > 0 && (
            <section>
              <div className="mb-5 flex items-baseline justify-between border-b border-zinc-800/70 pb-3">
                <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                  Available Now
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  {liveSims.length} {liveSims.length === 1 ? 'simulation' : 'simulations'}
                </span>
              </div>
              <div className="grid gap-4">
                {liveSims.map((sim) => (
                  <LiveSimulationCard key={sim.id} sim={sim} />
                ))}
              </div>
            </section>
          )}

          {upcomingSims.length > 0 && (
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
          )}
        </div>
      )}
    </div>
  );
}
