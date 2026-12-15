import { useMemo, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { SIMULATIONS } from '../config/site';
import { labProgress } from '../state/labProgress';

export function LabGuide() {
  const location = useLocation();
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);

  const currentSim = useMemo(
    () => SIMULATIONS.find((s) => s.route === location.pathname) ?? null,
    [location.pathname],
  );

  if (progress.guideDismissed) return null;

  const contextualTip = currentSim
    ? `You’re exploring ${currentSim.title} (${currentSim.category}). ${currentSim.subtitle} Try switching modes or opening God Mode to test edge cases.`
    : location.pathname === '/chaos'
      ? 'Tip: Try "Break Physics" to set restitution > 1.0 and watch kinetic energy multiply on every bounce.'
      : location.pathname === '/art-lab'
        ? 'Tip: Adjust Symmetry and Complexity, then save your artwork to My Laboratory or export it as a PNG.'
        : location.pathname === '/universe'
          ? 'Tip: Pan and zoom the constellation—green nodes mark experiments you have already completed.'
          : progress.completedIds.length === 0
            ? 'Welcome to AlgoLab. Every simulation responds to your cursor—drag inside any canvas or explore the Discovery Universe to begin.'
            : `You’ve completed ${progress.completedIds.length} experiments (${progress.xp} XP). Try today’s Daily Mission or explore a new discipline.`;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Contextual Lab Assistant"
        className="fixed bottom-5 left-5 z-40 max-w-xs rounded-2xl border border-white/10 bg-[#0b0b10]/92 p-4 shadow-2xl shadow-black/80 backdrop-blur-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/25 bg-sky-400/10 text-sky-300">
              <Compass className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-zinc-100">Lab Assistant</span>
          </div>
          <button
            type="button"
            onClick={() => labProgress.dismissGuide()}
            aria-label="Dismiss guide"
            className="rounded-md p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{contextualTip}</p>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <Link
            to={currentSim ? '/universe' : '/simulations/black-holes'}
            onClick={() => labProgress.dismissGuide()}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[11px] font-medium text-zinc-950 hover:bg-white transition-colors"
          >
            <span>{currentSim ? 'Discovery Universe' : 'Try Black Holes'}</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => labProgress.dismissGuide()}
            className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Dismiss
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
