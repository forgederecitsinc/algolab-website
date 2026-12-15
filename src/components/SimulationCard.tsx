import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { BADGE_CLASSES, type SimulationEntry } from '../config/site';
import { labProgress } from '../state/labProgress';

export function LiveSimulationCard({ sim }: { sim: SimulationEntry }) {
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const isCompleted = progress.completedIds.includes(sim.id);
  const isVisited = progress.visitedIds.includes(sim.id);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [3.5, -3.5]), {
    stiffness: 300,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-3.5, 3.5]), {
    stiffness: 300,
    damping: 26,
  });

  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${px}px`);
    e.currentTarget.style.setProperty('--my', `${py}px`);
    mx.set(px / rect.width - 0.5);
    my.set(py / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileTap={{ scale: 0.985 }}
      className="h-full"
    >
      <Link
        to={sim.route ?? '/'}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/20 transition-colors"
      >
        {/* Subtle cursor-tracking spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.065), transparent 60%)',
          }}
        />

        <div className="relative z-10">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${BADGE_CLASSES[sim.accent]}`}
              >
                {sim.category}
              </span>
              {isCompleted ? (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Completed
                </span>
              ) : isVisited ? (
                <span className="font-mono text-[10px] text-zinc-500">Explored</span>
              ) : null}
            </div>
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
