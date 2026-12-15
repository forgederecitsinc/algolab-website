import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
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
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-7">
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

      {/* Elevated glassmorphic simulation frame */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050507] ring-1 ring-white/[0.04] shadow-2xl shadow-black/70">
        {children}

        <div className="absolute left-3.5 top-3.5 pointer-events-none rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur-md">
          {hint}
        </div>

        <div className="absolute right-3.5 top-3.5 flex items-center gap-1 rounded-xl border border-white/10 bg-black/70 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={modeA.onClick}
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
            onClick={modeB.onClick}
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
    </div>
  );
}
