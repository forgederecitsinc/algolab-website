import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Heart,
  RotateCcw,
  Save,
  Sliders,
} from 'lucide-react';
import { SIMULATIONS } from '../config/site';
import { SIMULATION_OVERVIEWS } from '../config/overviews';
import { labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

export interface GuideCard {
  title: string;
  body: string;
}

interface SimulationLayoutProps {
  backTo: string;
  backLabel: string;
  title: string;
  subtitle: string;
  hint: string;
  modeA: { label: string; active: boolean; onClick: () => void };
  modeB: { label: string; active: boolean; onClick: () => void };
  onReset: () => void;
  resetLabel?: string;
  cards: [GuideCard, GuideCard, GuideCard];
  children: React.ReactNode;
}

export function SimulationLayout({
  backTo,
  backLabel,
  title,
  subtitle,
  hint,
  modeA,
  modeB,
  onReset,
  resetLabel = 'Reset simulation',
  cards,
  children,
}: SimulationLayoutProps) {
  const location = useLocation();
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const [godOpen, setGodOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const currentSim = useMemo(
    () => SIMULATIONS.find((s) => s.route === location.pathname),
    [location.pathname],
  );
  const simId = currentSim?.id;
  const overview = simId ? SIMULATION_OVERVIEWS[simId] : undefined;
  const isCompleted = simId ? progress.completedIds.includes(simId) : false;
  const isFavorite = simId ? progress.favorites.includes(simId) : false;

  useEffect(() => {
    if (simId) {
      labProgress.markVisited(simId);
    }
  }, [simId]);

  const relatedSims = useMemo(() => {
    if (!currentSim) return [];
    return SIMULATIONS.filter(
      (s) => s.status === 'live' && s.id !== currentSim.id && s.categoryId === currentSim.categoryId,
    ).slice(0, 3);
  }, [currentSim]);

  function handleCanvasInteract() {
    if (simId) {
      labProgress.markCompleted(simId);
    }
  }

  function handleModeClick(fn: () => void) {
    fn();
    if (simId) {
      labProgress.recordModeSwitch(simId);
    }
  }

  function handleSaveSnapshot() {
    if (!currentSim) return;
    labProgress.saveConfig(
      `${currentSim.title} (${modeA.active ? modeA.label : modeB.label})`,
      currentSim.route ?? '/',
      { activeMode: modeA.active ? modeA.label : modeB.label },
    );
    setSavedFlag(true);
    soundEngine.playSuccess();
    window.setTimeout(() => setSavedFlag(false), 2000);
  }

  function handleLogJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!currentSim || !noteText.trim()) return;
    labProgress.addJournalEntry(
      `${currentSim.title} Observation`,
      currentSim.category,
      noteText.trim(),
    );
    setNoteText('');
    soundEngine.playSuccess();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <Link
            to={backTo}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-[-0.03em] text-zinc-50">
            {title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
            {subtitle}
          </p>
        </div>

        {/* Action & Completion Bar */}
        {simId && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => labProgress.toggleFavorite(simId)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                isFavorite
                  ? 'border-rose-400/35 bg-rose-400/15 text-rose-300'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Pinned' : 'Pin'}</span>
            </button>

            <button
              type="button"
              onClick={() => setGodOpen((g) => !g)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                godOpen
                  ? 'border-sky-400/35 bg-sky-400/15 text-sky-300'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/20'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Lab Notebook</span>
            </button>

            <div
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                isCompleted
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? 'Completed (+40 XP)' : 'Interact to complete'}</span>
            </div>
          </div>
        )}
      </div>

      {/* What It Is & What It Does Brief */}
      {overview && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
              What It Is
            </span>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
              {overview.whatItIs}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
              What It Does
            </span>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
              {overview.whatItDoes}
            </p>
          </div>
        </div>
      )}

      {/* Expandable Lab Notebook & Save Config Drawer */}
      <AnimatePresence>
        {godOpen && currentSim && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]"
          >
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="flex flex-col justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Save Experiment State
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Bookmark your current mode ({modeA.active ? modeA.label : modeB.label}) to My
                    Laboratory, or open the Chaos Playground for full God Mode physics overrides.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSaveSnapshot}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savedFlag ? 'Saved!' : 'Save to My Lab'}</span>
                  </button>
                  <Link
                    to="/chaos"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 hover:border-white/20"
                  >
                    <span>Open Chaos Playground →</span>
                  </Link>
                </div>
              </div>

              <form onSubmit={handleLogJournal} className="flex flex-col gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Quick Journal Note (+25 XP)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Record what you observed..."
                    className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg border border-emerald-400/30 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-400/25"
                  >
                    Log
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Elevated glassmorphic simulation frame */}
      <div
        onPointerDown={handleCanvasInteract}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050507] ring-1 ring-white/[0.04] shadow-2xl shadow-black/70"
      >
        {children}

        <div className="absolute left-3.5 top-3.5 pointer-events-none rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur-md">
          {hint}
        </div>

        <div className="absolute right-3.5 top-3.5 flex items-center gap-1 rounded-xl border border-white/10 bg-black/70 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => handleModeClick(modeA.onClick)}
            className={`relative rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              modeA.active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            {modeA.active && (
              <motion.span
                layoutId="sim-mode-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-zinc-100"
              />
            )}
            <span className="relative z-10">{modeA.label}</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeClick(modeB.onClick)}
            className={`relative rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              modeB.active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            {modeB.active && (
              <motion.span
                layoutId="sim-mode-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-zinc-100"
              />
            )}
            <span className="relative z-10">{modeB.label}</span>
          </button>

          <span className="mx-0.5 h-4 w-px bg-white/10" aria-hidden="true" />

          <button
            type="button"
            onClick={onReset}
            title={resetLabel}
            aria-label={resetLabel}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Numbered conceptual guide */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {cards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.32, delay: idx * 0.05 }}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6"
          >
            <span className="font-mono text-[11px] text-zinc-500">0{idx + 1}</span>
            <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">{card.title}</h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-400">{card.body}</p>
          </motion.div>
        ))}
      </section>

      {/* Related Experiments */}
      {relatedSims.length > 0 && (
        <section className="mt-14 border-t border-white/[0.07] pt-8">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              Explore Next
            </h2>
            <Link
              to={backTo}
              className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              View all in {currentSim?.categoryId}
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {relatedSims.map((sim) => (
              <Link
                key={sim.id}
                to={sim.route ?? '/'}
                className="group flex flex-col justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 hover:border-white/20 hover:bg-white/[0.04] transition-all"
              >
                <div>
                  <span className="font-mono text-[10px] text-zinc-500">{sim.category}</span>
                  <h3 className="mt-1 text-sm font-semibold text-zinc-100 group-hover:text-white">
                    {sim.title}
                  </h3>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-400 group-hover:text-zinc-200">
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
