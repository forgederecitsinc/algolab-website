import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, Trophy, Shuffle } from 'lucide-react';
import { ALGORITHM_META, generatePresetArray, generateSortSteps } from './algorithms';
import { SortingCanvas } from './SortingCanvas';
import type { SortAlgorithmId, SortPreset } from './types';

const ALGO_IDS: SortAlgorithmId[] = ['bubble', 'merge', 'quick', 'heap'];

export function RaceMode() {
  const [leftAlgo, setLeftAlgo] = useState<SortAlgorithmId>('quick');
  const [rightAlgo, setRightAlgo] = useState<SortAlgorithmId>('bubble');
  const [preset, setPreset] = useState<SortPreset>('random');
  const [size, setSize] = useState<number>(24);
  const [baseArray, setBaseArray] = useState<number[]>(() => generatePresetArray('random', 24));

  const [tick, setTick] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(60);

  const leftSteps = useMemo(() => generateSortSteps(leftAlgo, baseArray), [leftAlgo, baseArray]);
  const rightSteps = useMemo(() => generateSortSteps(rightAlgo, baseArray), [rightAlgo, baseArray]);

  const maxTicks = Math.max(leftSteps.length, rightSteps.length) - 1;
  const leftIndex = Math.min(tick, leftSteps.length - 1);
  const rightIndex = Math.min(tick, rightSteps.length - 1);

  const leftDone = leftIndex >= leftSteps.length - 1;
  const rightDone = rightIndex >= rightSteps.length - 1;
  const bothDone = leftDone && rightDone;

  useEffect(() => {
    if (!isPlaying) return;
    if (tick >= maxTicks) {
      setIsPlaying(false);
      return;
    }

    const id = window.setInterval(() => {
      setTick((prev) => {
        if (prev + 1 >= maxTicks) {
          setIsPlaying(false);
          return maxTicks;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(id);
  }, [isPlaying, tick, maxTicks, speedMs]);

  function resetWithNewArray(nextPreset: SortPreset = preset, nextSize: number = size) {
    setIsPlaying(false);
    setTick(0);
    setBaseArray(generatePresetArray(nextPreset, nextSize));
  }

  let winnerText: string | null = null;
  if (bothDone) {
    if (leftSteps.length < rightSteps.length) {
      winnerText = `${ALGORITHM_META[leftAlgo].name} finished first (${leftSteps.length - 1} steps vs ${rightSteps.length - 1})`;
    } else if (rightSteps.length < leftSteps.length) {
      winnerText = `${ALGORITHM_META[rightAlgo].name} finished first (${rightSteps.length - 1} steps vs ${leftSteps.length - 1})`;
    } else {
      winnerText = `Exact tie at ${leftSteps.length - 1} steps!`;
    }
  }

  return (
    <section
      id="race-mode"
      className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-7"
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-50">
            Side-by-Side Race Mode
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Run two algorithms on the exact same input array to compare step count, comparisons, and writes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (bothDone) setTick(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>{isPlaying ? 'Pause' : bothDone ? 'Replay Race' : 'Start Race'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTick(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => resetWithNewArray(preset, size)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>New Input</span>
          </button>
        </div>
      </div>

      {/* Controls bar */}
      <div className="mb-6 grid gap-4 rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-4 sm:grid-cols-4">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Left Contender
          </label>
          <select
            value={leftAlgo}
            onChange={(e) => {
              setIsPlaying(false);
              setTick(0);
              setLeftAlgo(e.target.value as SortAlgorithmId);
            }}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 focus:border-cyan-400 focus:outline-none"
          >
            {ALGO_IDS.map((id) => (
              <option key={id} value={id}>
                {ALGORITHM_META[id].name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Right Contender
          </label>
          <select
            value={rightAlgo}
            onChange={(e) => {
              setIsPlaying(false);
              setTick(0);
              setRightAlgo(e.target.value as SortAlgorithmId);
            }}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 focus:border-cyan-400 focus:outline-none"
          >
            {ALGO_IDS.map((id) => (
              <option key={id} value={id}>
                {ALGORITHM_META[id].name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Input Shape
          </label>
          <select
            value={preset}
            onChange={(e) => {
              const next = e.target.value as SortPreset;
              setPreset(next);
              resetWithNewArray(next, size);
            }}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="random">Random</option>
            <option value="nearly-sorted">Nearly Sorted</option>
            <option value="reversed">Reversed</option>
            <option value="few-unique">Few Unique</option>
          </select>
        </div>

        <div className="flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
            <span>SIZE: {size}</span>
            <span>SPEED: {Math.round(1000 / speedMs)} steps/s</span>
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <input
              type="range"
              min={10}
              max={42}
              value={size}
              onChange={(e) => {
                const nextSize = Number(e.target.value);
                setSize(nextSize);
                resetWithNewArray(preset, nextSize);
              }}
              aria-label="Race array size"
              className="w-1/2 accent-cyan-400"
            />
            <input
              type="range"
              min={15}
              max={200}
              value={215 - speedMs}
              onChange={(e) => setSpeedMs(215 - Number(e.target.value))}
              aria-label="Race speed"
              className="w-1/2 accent-cyan-400"
            />
          </div>
        </div>
      </div>

      {winnerText && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
          <Trophy className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{winnerText}</span>
        </div>
      )}

      {/* Dual Canvases */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <SortingCanvas
            compact
            step={leftSteps[leftIndex]}
            label={`${ALGORITHM_META[leftAlgo].name} · Step ${leftIndex}/${leftSteps.length - 1}`}
          />
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-cyan-400 transition-all duration-100"
              style={{
                width: `${Math.round((leftIndex / Math.max(1, leftSteps.length - 1)) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div>
          <SortingCanvas
            compact
            step={rightSteps[rightIndex]}
            label={`${ALGORITHM_META[rightAlgo].name} · Step ${rightIndex}/${rightSteps.length - 1}`}
          />
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-amber-400 transition-all duration-100"
              style={{
                width: `${Math.round((rightIndex / Math.max(1, rightSteps.length - 1)) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
