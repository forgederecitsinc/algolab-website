import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { WifiCanvas, type WifiBand } from '../simulations/wifi/WifiCanvas';

export function WifiPage() {
  const [band, setBand] = useState<WifiBand>('5');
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
          How Wi-Fi Works
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          Drag the laptop, phone, or wall to see how radio waves, obstacles, and frequency bands
          shape wireless speed.
        </p>
      </div>

      {/* Minimal, edge-to-edge simulation */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950">
        <WifiCanvas band={band} resetSignal={resetSignal} />

        <div className="absolute left-3 top-3 pointer-events-none rounded-md border border-zinc-800/80 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
          Drag devices or wall
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setBand('2.4')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              band === '2.4'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            2.4 GHz
          </button>
          <button
            type="button"
            onClick={() => setBand('5')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              band === '5'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            5 GHz
          </button>
          <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            title="Reset positions"
            aria-label="Reset positions"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Concise 3-card visual guide */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Radio Waves</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Your router encodes binary data into oscillating electromagnetic waves that radiate
            outward through the air.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">2.4 GHz vs. 5 GHz</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            5 GHz carries more data per second, while 2.4 GHz has longer wavelengths that pass
            through walls more easily.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Packets &amp; Signal Loss</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            As distance or obstacles weaken signal strength (dBm), devices automatically step down
            modulation speed to stay connected.
          </p>
        </div>
      </section>
    </div>
  );
}
