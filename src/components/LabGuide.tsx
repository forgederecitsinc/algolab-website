import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { labProgress } from '../state/labProgress';

export function LabGuide() {
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);

  if (progress.guideDismissed) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Laboratory Assistant"
        className="fixed bottom-5 left-5 z-40 max-w-xs rounded-2xl border border-white/10 bg-[#0b0b10]/90 p-4 shadow-2xl shadow-black/80 backdrop-blur-xl"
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

        <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
          {progress.completedIds.length === 0
            ? 'Every simulation reacts to your cursor. Drag inside any canvas and toggle modes to unlock discovery milestones.'
            : `You’ve completed ${progress.completedIds.length} experiment${progress.completedIds.length === 1 ? '' : 's'}. Press ⌘K anytime to jump between labs.`}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <Link
            to="/simulations/black-holes"
            onClick={() => labProgress.dismissGuide()}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[11px] font-medium text-zinc-950 hover:bg-white transition-colors"
          >
            <span>Try Black Holes</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => labProgress.dismissGuide()}
            className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Got it
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
