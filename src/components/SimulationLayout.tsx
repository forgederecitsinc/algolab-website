import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';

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
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-6">
        <Link
          to={backTo}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          {subtitle}
        </p>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950">
        {children}

        <div className="absolute left-3 top-3 pointer-events-none rounded-md border border-zinc-800/80 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
          {hint}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={modeA.onClick}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              modeA.active
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {modeA.label}
          </button>
          <button
            type="button"
            onClick={modeB.onClick}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              modeB.active
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {modeB.label}
          </button>
          <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={onReset}
            title={resetLabel}
            aria-label={resetLabel}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5"
          >
            <h2 className="text-sm font-semibold text-zinc-100">{card.title}</h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">{card.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
