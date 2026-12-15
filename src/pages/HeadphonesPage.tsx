import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { HeadphonesCanvas, type HeadphoneMode } from '../simulations/headphones/HeadphonesCanvas';

export function HeadphonesPage() {
  const [mode, setMode] = useState<HeadphoneMode>('music');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-6">
        <Link
          to="/tech"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Tech</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
          How Headphones Work
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          Move your cursor up or down to change pitch, or click to hear the driver vibrate air
          molecules into sound waves.
        </p>
      </div>

      {/* Minimal, edge-to-edge simulation */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950">
        <HeadphonesCanvas mode={mode} resetSignal={resetSignal} />

        <div className="absolute left-3 top-3 pointer-events-none rounded-md border border-zinc-800/80 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
          Move cursor for pitch · Click to pulse
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMode('music')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'music'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Audio
          </button>
          <button
            type="button"
            onClick={() => setMode('anc')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'anc'
                ? 'bg-rose-500/20 text-rose-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Noise Cancel
          </button>
          <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            title="Reset frequency"
            aria-label="Reset frequency"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Concise 3-card visual guide */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Electromagnetism</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Alternating audio current flows through a copper voice coil, pushing and pulling it
            rapidly against a permanent magnet.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Air Pressure Waves</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            The attached diaphragm flexes back and forth, compressing air molecules into
            longitudinal waves your eardrum decodes as pitch and volume.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Active Noise Cancellation</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Outer microphones sample ambient noise and play an inverted wave 180° out of phase so
            the pressure waves cancel before reaching your ear.
          </p>
        </div>
      </section>
    </div>
  );
}
