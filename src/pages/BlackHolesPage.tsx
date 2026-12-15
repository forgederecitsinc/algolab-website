import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { BlackHoleCanvas } from '../simulations/black-holes/BlackHoleCanvas';
import type { ParticleKind } from '../simulations/black-holes/types';

export function BlackHolesPage() {
  const [launchKind, setLaunchKind] = useState<ParticleKind>('photon');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-6">
        <Link
          to="/space"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-violet-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Space</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
          How Black Holes Work
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          Click and drag anywhere in space to launch light rays or matter around the event horizon.
        </p>
      </div>

      {/* Minimal, edge-to-edge simulation */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-violet-950/20">
        <BlackHoleCanvas launchKind={launchKind} resetSignal={resetSignal} />

        {/* Subtle floating controls */}
        <div className="absolute left-3 top-3 pointer-events-none rounded-md border border-zinc-800/80 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
          Drag to launch {launchKind === 'photon' ? 'light' : 'matter'}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setLaunchKind('photon')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              launchKind === 'photon'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() => setLaunchKind('matter')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              launchKind === 'matter'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Matter
          </button>
          <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            title="Replay light wave"
            aria-label="Replay light wave"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Concise 3-card visual guide */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-violet-300">Event Horizon</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            The dark boundary where gravity is so strong that escape velocity equals the speed of
            light. Anything crossing it cannot return.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-sky-300">Gravitational Lensing</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Mass curves spacetime itself. Passing light rays bend around the shadow, creating the
            glowing ring around the black hole.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
          <h2 className="text-sm font-semibold text-amber-300">Accretion &amp; Time Dilation</h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-400">
            Superheated gas orbits in a glowing disk while clocks tick slower the closer you get to
            the horizon.
          </p>
        </div>
      </section>
    </div>
  );
}
