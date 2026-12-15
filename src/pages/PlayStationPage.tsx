import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { PlayStationCanvas, type RenderMode } from '../simulations/playstation/PlayStationCanvas';

export function PlayStationPage() {
  const [mode, setMode] = useState<RenderMode>('standard');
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
          How PlayStation Works
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          Click anywhere to send a controller input through the SSD, unified APU, and GPU to render
          a live 3D frame on screen.
        </p>
      </div>

      {/* Minimal, edge-to-edge simulation */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950">
        <PlayStationCanvas mode={mode} resetSignal={resetSignal} />

        <div className="absolute left-3 top-3 pointer-events-none rounded-md border border-zinc-800/80 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
          Click to send input · Hover chips
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMode('standard')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'standard'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            60–120 FPS
          </button>
          <button
            type="button"
            onClick={() => setMode('ray-tracing')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'ray-tracing'
                ? 'bg-violet-500/20 text-violet-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Ray Tracing
          </button>
          <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            title="Reset pipeline"
            aria-label="Reset pipeline"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Concise 3-card visual guide */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Custom SSD &amp; Decompression</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Instead of loading levels slowly into memory, a custom NVMe SSD and hardware
            decompressor stream textures straight into unified RAM in milliseconds.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Unified APU (CPU + GPU)</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Both the Zen 2 CPU and RDNA 2 GPU share one pool of high-bandwidth GDDR6 memory, so game
            physics and graphics never wait to copy data back and forth.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-zinc-100">Frame Rendering &amp; Haptics</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Every 8–16 milliseconds, the GPU shades millions of triangles or traces light rays to
            draw the next 4K frame while sending tactile feedback to DualSense.
          </p>
        </div>
      </section>
    </div>
  );
}
