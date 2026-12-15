import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { BADGE_CLASSES, type SimulationEntry } from '../config/site';

export function LiveSimulationCard({ sim }: { sim: SimulationEntry }) {
  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      className="h-full"
    >
      <Link
        to={sim.route ?? '/'}
        onMouseMove={handleMouseMove}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/20 transition-colors"
      >
        {/* Subtle cursor-tracking spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.06), transparent 60%)',
          }}
        />

        <div className="relative z-10">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${BADGE_CLASSES[sim.accent]}`}
            >
              {sim.category}
            </span>
            <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-zinc-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </div>

          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-50 group-hover:text-white transition-colors">
            {sim.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{sim.subtitle}</p>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap gap-1.5">
          {sim.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-0.5 font-mono text-[11px] text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </Link>
    </motion.div>
  );
}

export function UpcomingSimulationCard({ sim }: { sim: SimulationEntry }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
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
            className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 font-mono text-[11px] text-zinc-500"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
