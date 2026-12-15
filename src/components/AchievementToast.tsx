import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award } from 'lucide-react';
import { labProgress, type AchievementDef } from '../state/labProgress';

export function AchievementToast() {
  const [active, setActive] = useState<AchievementDef | null>(null);

  useEffect(() => {
    let timer = 0;
    const unsub = labProgress.subscribeToasts((achievement) => {
      setActive(achievement);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setActive(null), 4200);
    });
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2"
    >
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-[#0b0b10]/95 px-4 py-3 shadow-2xl shadow-black/80 backdrop-blur-xl"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
              <Award className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                Discovery Unlocked
              </p>
              <p className="text-sm font-semibold text-zinc-50">{active.title}</p>
              <p className="text-xs text-zinc-400">{active.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
