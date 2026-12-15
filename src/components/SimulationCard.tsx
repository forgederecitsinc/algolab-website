import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { ACCENT_CLASSES, BADGE_CLASSES, type SimulationEntry } from '../config/site';

export function LiveSimulationCard({ sim }: { sim: SimulationEntry }) {
  return (
    <Link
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
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-400">{sim.subtitle}</p>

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

        {/* Decorative miniature preview */}
        <div className="flex flex-col items-start lg:items-end justify-between gap-4">
          {sim.id === 'black-holes' ? (
            <div
              aria-hidden="true"
              className="relative flex h-24 w-48 items-center justify-center overflow-hidden rounded-xl border border-zinc-800/90 bg-zinc-950/90 p-3"
            >
              <div className="absolute h-14 w-32 rounded-full border border-amber-400/35 rotate-[-14deg]" />
              <div className="absolute h-12 w-12 rounded-full border border-dashed border-sky-400/40" />
              <div className="relative h-7 w-7 rounded-full bg-black ring-2 ring-violet-400/70 shadow-[0_0_20px_rgba(139,92,246,0.55)]" />
            </div>
          ) : (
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
          )}
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-medium group-hover:translate-x-0.5 transition-transform ${
              sim.accent === 'violet' ? 'text-violet-400' : 'text-cyan-400'
            }`}
          >
            <span>Open simulation</span>
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function UpcomingSimulationCard({ sim }: { sim: SimulationEntry }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 opacity-85">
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
  );
}
