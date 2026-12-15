import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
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
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="mb-12">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Overview</span>
        </Link>

        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-zinc-50">
          {category.label}
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-lg leading-relaxed text-zinc-400">
          {category.description}
        </p>
      </div>

      {category.status === 'loading' ? (
        <section
          aria-live="polite"
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-12 sm:p-16"
        >
          <div className="mx-auto flex max-w-sm flex-col items-center text-center">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-300" />
            </div>
            <h2 className="text-lg font-medium text-zinc-100">
              Loading {category.label}…
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Interactive simulations for this track are currently in development.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/space"
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-white transition-colors"
              >
                <span>Explore Space</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/tech"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-200 hover:border-white/20 transition-colors"
              >
                <span>Explore Tech</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-14">
          {liveSims.length > 0 && (
            <section>
              <div className="mb-6 flex items-baseline justify-between border-b border-white/[0.07] pb-3.5">
                <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                  Available Now
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  {liveSims.length} {liveSims.length === 1 ? 'simulation' : 'simulations'}
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {liveSims.map((sim, idx) => (
                  <motion.div
                    key={sim.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                  >
                    <LiveSimulationCard sim={sim} />
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {upcomingSims.length > 0 && (
            <section>
              <div className="mb-6 flex items-baseline justify-between border-b border-white/[0.07] pb-3.5">
                <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  In Development
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  {upcomingSims.length} planned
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
