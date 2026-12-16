import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Shuffle,
  Zap,
} from 'lucide-react';
import { ALGORITHM_META, generatePresetArray, generateSortSteps } from '../simulations/sorting/algorithms';
import { soundEngine } from '../audio/soundEngine';
import { SIMULATION_OVERVIEWS } from '../config/overviews';
import { labProgress } from '../state/labProgress';
import { SortingCanvas } from '../simulations/sorting/SortingCanvas';
import { RaceMode } from '../simulations/sorting/RaceMode';
import type { SortAlgorithmId, SortPreset } from '../simulations/sorting/types';

const ALGO_LIST: SortAlgorithmId[] = ['bubble', 'merge', 'quick', 'heap'];

const PRESETS: { id: SortPreset; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'few-unique', label: 'Few Unique' },
];

export function SortingPage() {
  const [algorithm, setAlgorithm] = useState<SortAlgorithmId>('quick');
  const [preset, setPreset] = useState<SortPreset>('random');
  const [size, setSize] = useState<number>(18);
  const [baseArray, setBaseArray] = useState<number[]>(() => generatePresetArray('random', 18));
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(120);

  const steps = useMemo(() => generateSortSteps(algorithm, baseArray), [algorithm, baseArray]);
  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];
  const meta = ALGORITHM_META[algorithm];
  const isFinished = stepIndex >= steps.length - 1;

  useEffect(() => {
    labProgress.markVisited('sorting');
  }, []);

  useEffect(() => {
    if (isFinished) {
      labProgress.markCompleted('sorting');
    }
  }, [isFinished]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= steps.length - 1) {
          setIsPlaying(false);
          return steps.length - 1;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, stepIndex, steps.length, speedMs]);

  useEffect(() => {
    if (!isPlaying || stepIndex === 0) return;
    const step = steps[Math.min(stepIndex, steps.length - 1)];
    const activeIdx = step.swapping[0] ?? step.comparing[0];
    if (activeIdx === undefined) return;
    const maxVal = Math.max(...step.array, 1);
    soundEngine.playSortTone(step.array[activeIdx] / maxVal, step.swapping.length > 0);
  }, [isPlaying, stepIndex, steps]);

  function loadScenario(nextAlgo: SortAlgorithmId, nextPreset: SortPreset, nextSize = size) {
    setIsPlaying(false);
    setAlgorithm(nextAlgo);
    setPreset(nextPreset);
    setSize(nextSize);
    setBaseArray(generatePresetArray(nextPreset, nextSize));
    setStepIndex(0);
    document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Breadcrumb & Title */}
      <div className="mb-8">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalog</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-3xl">
            <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
              Module 01 · Algorithms
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
              How Sorting Algorithms Work
            </h1>
            <p className="mt-3 text-base leading-relaxed text-zinc-400">
              Sorting is the foundation of fast search, databases, and compression. Explore how four
              classic algorithms trade off comparisons, memory, and worst-case guarantees—and race
              them head-to-head below.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <a
              href="#how-they-work"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-zinc-300 hover:border-zinc-600 transition-colors"
            >
              Deep Dive
            </a>
            <a
              href="#race-mode"
              className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors"
            >
              Jump to Race Mode
            </a>
          </div>
        </div>
      </div>

      {/* What It Is & What It Does Brief */}
      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
            What It Is
          </span>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
            {SIMULATION_OVERVIEWS.sorting.whatItIs}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            What It Does
          </span>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
            {SIMULATION_OVERVIEWS.sorting.whatItDoes}
          </p>
        </div>
      </div>

      {/* Main Interactive Lab */}
      <section
        id="interactive-lab"
        className="mb-14 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6"
      >
        {/* Algorithm Selector Tabs */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex flex-wrap gap-2">
            {ALGO_LIST.map((id) => {
              const active = id === algorithm;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setAlgorithm(id);
                    setStepIndex(0);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-zinc-950 font-semibold shadow-sm shadow-cyan-500/20'
                      : 'border border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
                  }`}
                >
                  {ALGORITHM_META[id].name}
                </button>
              );
            })}
          </div>

          {/* Complexity Badges */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-400">
              Avg: <strong className="text-zinc-100">{meta.average}</strong>
            </span>
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-400">
              Worst: <strong className="text-amber-300">{meta.worst}</strong>
            </span>
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-400">
              Space: <strong className="text-cyan-300">{meta.space}</strong>
            </span>
          </div>
        </div>

        {/* Visualizer + Pseudocode Trace */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <SortingCanvas step={currentStep} />

            {/* Live Step Narration */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-xs sm:text-sm">
              <p className="text-zinc-200">{currentStep.note}</p>
              <span className="shrink-0 font-mono text-xs text-zinc-500">
                {stepIndex}/{steps.length - 1}
              </span>
            </div>
          </div>

          {/* Right Panel: Synced Pseudocode & Telemetry */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/90 p-4">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-200">{meta.name} Trace</h2>
                <span className="font-mono text-[11px] text-zinc-500">
                  {meta.stable ? 'Stable' : 'Unstable'}
                </span>
              </div>
              <p className="mb-4 text-xs leading-relaxed text-zinc-400">{meta.summary}</p>

              <div className="rounded-lg border border-zinc-800/90 bg-zinc-900/60 p-3 font-mono text-xs leading-6">
                {meta.pseudocode.map((line, idx) => {
                  const isActive = idx === currentStep.activeLine;
                  return (
                    <div
                      key={idx}
                      className={`rounded px-2 py-0.5 transition-colors ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-200 border-l-2 border-cyan-400'
                          : 'text-zinc-400'
                      }`}
                    >
                      <span className="mr-3 inline-block w-3 text-right text-zinc-600 select-none">
                        {idx + 1}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Telemetry */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                <div className="font-mono text-[11px] uppercase text-zinc-500">Comparisons</div>
                <div className="mt-1 font-mono text-xl font-semibold text-amber-300">
                  {currentStep.comparisons}
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                <div className="font-mono text-[11px] uppercase text-zinc-500">Swaps / Writes</div>
                <div className="mt-1 font-mono text-xl font-semibold text-cyan-300">
                  {currentStep.swaps}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Playback & Input Controls */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isFinished) setStepIndex(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300 transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : isFinished ? 'Replay' : 'Play'}</span>
            </button>

            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              title="Step Back"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={isFinished}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              title="Step Forward"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              title="Reset to start"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setBaseArray(generatePresetArray(preset, size));
                setStepIndex(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setPreset(p.id);
                    setBaseArray(generatePresetArray(p.id, size));
                    setStepIndex(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    preset === p.id
                      ? 'bg-zinc-800 text-cyan-300 border border-cyan-500/30'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Sliders */}
            <div className="flex items-center gap-4 font-mono text-[11px] text-zinc-400">
              <label className="flex items-center gap-2">
                <span>N={size}</span>
                <input
                  type="range"
                  min={8}
                  max={36}
                  value={size}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value);
                    setIsPlaying(false);
                    setSize(nextSize);
                    setBaseArray(generatePresetArray(preset, nextSize));
                    setStepIndex(0);
                  }}
                  className="w-20 accent-cyan-400"
                />
              </label>

              <label className="flex items-center gap-2">
                <span>Speed</span>
                <input
                  type="range"
                  min={20}
                  max={300}
                  value={320 - speedMs}
                  onChange={(e) => setSpeedMs(320 - Number(e.target.value))}
                  className="w-20 accent-cyan-400"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Explorable Prose Deep Dive */}
      <section id="how-they-work" className="mb-14 grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <span className="font-mono text-xs text-amber-400">01 · QUADRATIC VS. DIVIDE &amp; CONQUER</span>
          <h2 className="mt-2 text-xl font-bold text-zinc-100">
            Why Bubble Sort struggles—and when it surprises you
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Bubble Sort only compares neighbors, so moving a small item from the end to the front
            takes <code className="text-zinc-200">n - 1</code> swaps. On random or reversed data,
            work grows quadratically (<code className="text-zinc-200">O(n²)</code>). Yet with an
            early-exit check, it finishes a nearly sorted list in almost linear time!
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadScenario('bubble', 'nearly-sorted', 20)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Load Bubble + Nearly Sorted</span>
            </button>
            <button
              type="button"
              onClick={() => loadScenario('bubble', 'reversed', 20)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <span>Load Bubble + Reversed</span>
            </button>
          </div>
        </article>

        <article className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <span className="font-mono text-xs text-cyan-400">02 · PIVOTS &amp; GUARANTEES</span>
          <h2 className="mt-2 text-xl font-bold text-zinc-100">
            Quick Sort&apos;s pivot gamble vs. Merge &amp; Heap guarantees
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Quick Sort is blazingly fast in practice, but picking the last element as a pivot on an
            already-reversed array creates lopsided partitions (<code className="text-zinc-200">O(n²)</code>).
            Merge Sort and Heap Sort avoid that trap completely, guaranteeing{' '}
            <code className="text-zinc-200">O(n log n)</code> even on adversarial inputs.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadScenario('quick', 'reversed', 20)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Watch Quick Sort on Reversed</span>
            </button>
            <button
              type="button"
              onClick={() => loadScenario('merge', 'reversed', 20)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <span>Compare Merge Sort on Reversed</span>
            </button>
          </div>
        </article>
      </section>

      {/* Side-by-Side Race Mode */}
      <RaceMode />
    </div>
  );
}
