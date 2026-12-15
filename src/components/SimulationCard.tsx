import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { BADGE_CLASSES, type SimulationEntry } from '../config/site';

export function LiveSimulationCard({ sim }: { sim: SimulationEntry }) {
  return (
    <Link
      to={sim.route ?? '/'}
      className="group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 rounded-xl border border-zinc-800/80 bg-zinc-900/35 p-6 sm:p-7 hover:border-zinc-700 hover:bg-zinc-900/60 transition-all"
    >
      <div className="max-w-2xl">
        <div className="mb-3 flex items-center gap-2.5">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${BADGE_CLASSES[sim.accent]}`}
          >
            {sim.category}
          </span>
          <span className="font-mono text-[11px] text-zinc-400">Interactive</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-50 group-hover:text-white transition-colors">
          {sim.title}
        </h3>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-400">{sim.subtitle}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {sim.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-zinc-800/80 bg-zinc-950/60 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-zinc-200 group-hover:text-white group-hover:translate-x-0.5 transition-all">
        <span>Open</span>
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

export function UpcomingSimulationCard({ sim }: { sim: SimulationEntry }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/20 p-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-zinc-400">{sim.category}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
            <Clock className="h-3 w-3" />
            Planned
          </span>
        </div>

        <h3 className="text-base font-semibold text-zinc-200">{sim.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{sim.subtitle}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {sim.tags.map((tag) => (
          <span
            key={tag}
            className="rounded border border-zinc-800/70 bg-zinc-950/50 px-2 py-0.5 font-mono text-[11px] text-zinc-500"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
