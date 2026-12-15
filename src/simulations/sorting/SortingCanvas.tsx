import type { SortStep } from './types';

interface SortingCanvasProps {
  step: SortStep;
  compact?: boolean;
  label?: string;
}

export function SortingCanvas({ step, compact = false, label }: SortingCanvasProps) {
  const maxVal = Math.max(...step.array, 100);
  const showValues = step.array.length <= (compact ? 18 : 24);
  const comparingSet = new Set(step.comparing);
  const swappingSet = new Set(step.swapping);
  const sortedSet = new Set(step.sorted);

  return (
    <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 sm:p-4">
      {label && (
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-zinc-200">{label}</span>
          <div className="flex items-center gap-3 font-mono text-zinc-400">
            <span>
              Cmp: <strong className="text-amber-300">{step.comparisons}</strong>
            </span>
            <span>
              Ops: <strong className="text-cyan-300">{step.swaps}</strong>
            </span>
          </div>
        </div>
      )}

      <div
        className={`flex items-end gap-[2px] sm:gap-1 w-full rounded-lg border border-zinc-900 bg-zinc-900/40 px-2 pt-4 pb-1 ${
          compact ? 'h-44' : 'h-64 sm:h-72'
        }`}
      >
        {step.array.map((value, idx) => {
          const isSwapping = swappingSet.has(idx);
          const isComparing = comparingSet.has(idx);
          const isPivot = step.pivot === idx;
          const isSorted = sortedSet.has(idx);

          let barColor = 'bg-zinc-600/80';
          if (isSwapping) {
            barColor = 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.45)]';
          } else if (isComparing) {
            barColor = 'bg-amber-400';
          } else if (isPivot) {
            barColor = 'bg-violet-400';
          } else if (isSorted) {
            barColor = 'bg-emerald-400/90';
          }

          const heightPct = Math.max(6, Math.round((value / maxVal) * 100));

          return (
            <div
              key={idx}
              className="flex flex-1 flex-col items-center justify-end h-full min-w-0"
              title={`Index ${idx}: ${value}`}
            >
              {showValues && (
                <span className="mb-1 font-mono text-[9px] sm:text-[10px] text-zinc-400 leading-none select-none">
                  {value}
                </span>
              )}
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full rounded-t-sm transition-all duration-100 ${barColor}`}
              />
            </div>
          );
        })}
      </div>

      {/* Color legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
          Comparing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-cyan-400" />
          Swapping / Writing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-violet-400" />
          Pivot
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400/90" />
          Sorted
        </span>
      </div>
    </div>
  );
}
