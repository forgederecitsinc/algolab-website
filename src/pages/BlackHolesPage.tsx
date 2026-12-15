import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { BlackHoleCanvas } from '../simulations/black-holes/BlackHoleCanvas';
import {
  generatePresetParticles,
  massToRadiusKm,
  massToRadiusPx,
} from '../simulations/black-holes/physics';
import type {
  BlackHolePreset,
  ParticleKind,
  SimParticle,
  TelemetrySnapshot,
} from '../simulations/black-holes/types';

const PRESETS: { id: BlackHolePreset; label: string; kind: ParticleKind }[] = [
  { id: 'lensing-wave', label: 'Gravitational Lensing', kind: 'photon' },
  { id: 'orbit-vs-plunge', label: 'Orbit vs. Plunge', kind: 'matter' },
  { id: 'grazing-flyby', label: 'Grazing Flyby', kind: 'photon' },
  { id: 'tidal-capture', label: 'Tidal Capture', kind: 'matter' },
];

export function BlackHolesPage() {
  const [solarMasses, setSolarMasses] = useState<number>(15);
  const [preset, setPreset] = useState<BlackHolePreset>('lensing-wave');
  const [launchKind, setLaunchKind] = useState<ParticleKind>('photon');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [showAccretion, setShowAccretion] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showZones, setShowZones] = useState<boolean>(true);

  const [particles, setParticles] = useState<SimParticle[]>(() =>
    generatePresetParticles('lensing-wave', massToRadiusPx(15)),
  );

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() => {
    const rs = massToRadiusPx(15);
    return {
      schwarzschildRadiusPx: rs,
      schwarzschildRadiusKm: massToRadiusKm(15),
      photonSpherePx: rs * 1.5,
      iscoPx: rs * 3,
      trackedTimeDilation: null,
      trackedEscapeFractionC: null,
      activeCount: 0,
      capturedCount: 0,
      escapedCount: 0,
    };
  });

  const handleTelemetry = useCallback((snapshot: TelemetrySnapshot) => {
    setTelemetry(snapshot);
  }, []);

  function loadScenario(nextPreset: BlackHolePreset, nextKind?: ParticleKind, nextMass?: number) {
    const m = nextMass ?? solarMasses;
    if (nextMass !== undefined) setSolarMasses(nextMass);
    setPreset(nextPreset);
    if (nextKind) setLaunchKind(nextKind);
    setParticles(generatePresetParticles(nextPreset, massToRadiusPx(m)));
    setIsPlaying(true);
    document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Breadcrumb & Title */}
      <div className="mb-8">
        <Link
          to="/space"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-violet-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Space</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-3xl">
            <span className="font-mono text-xs uppercase tracking-wider text-violet-400">
              Module 02 · Space
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
              How Black Holes Work
            </h1>
            <p className="mt-3 text-base leading-relaxed text-zinc-400">
              A black hole is a region of spacetime where gravity is so intense that nothing—not
              even light—can escape once it crosses the event horizon. Fire photons and matter
              probes below to see spacetime curvature, gravitational lensing, and time dilation in
              action.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <a
              href="#how-they-work"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-zinc-300 hover:border-zinc-600 transition-colors"
            >
              Deep Dive
            </a>
          </div>
        </div>
      </div>

      {/* Main Interactive Lab */}
      <section
        id="interactive-lab"
        className="mb-14 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6"
      >
        {/* Presets & Launch Kind */}
        <div className="mb-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => loadScenario(item.id, item.kind)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  preset === item.id
                    ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                    : 'bg-zinc-950/70 text-zinc-400 border border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Click-drag launches:</span>
            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
              <button
                type="button"
                onClick={() => setLaunchKind('photon')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  launchKind === 'photon'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Photons (Light)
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
                Matter (Probe)
              </button>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <BlackHoleCanvas
          solarMasses={solarMasses}
          launchKind={launchKind}
          isPlaying={isPlaying}
          speedMultiplier={speedMultiplier}
          showAccretion={showAccretion}
          showGrid={showGrid}
          showZones={showZones}
          particles={particles}
          onParticlesChange={setParticles}
          onTelemetry={handleTelemetry}
        />

        {/* Controls & Parameters */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12 items-center">
          {/* Playback */}
          <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-violet-300 transition-colors"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => loadScenario(preset)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay Preset</span>
            </button>

            <button
              type="button"
              onClick={() => setParticles([])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>

            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
              {[0.5, 1, 2].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeedMultiplier(spd)}
                  className={`rounded px-2 py-1 font-mono transition-colors ${
                    speedMultiplier === spd
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Mass Slider */}
          <div className="lg:col-span-4 flex items-center gap-3">
            <label htmlFor="bh-mass" className="text-xs font-medium text-zinc-300 whitespace-nowrap">
              Mass: <span className="font-mono text-violet-300">{solarMasses} M☉</span>
            </label>
            <input
              id="bh-mass"
              type="range"
              min={5}
              max={50}
              step={1}
              value={solarMasses}
              onChange={(e) => setSolarMasses(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
          </div>

          {/* Layer Toggles */}
          <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2 text-xs">
            {[
              { label: 'Accretion', active: showAccretion, toggle: () => setShowAccretion((v) => !v) },
              { label: 'Grid', active: showGrid, toggle: () => setShowGrid((v) => !v) },
              { label: 'Zones', active: showZones, toggle: () => setShowZones((v) => !v) },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                className={`rounded-md border px-2.5 py-1 transition-colors ${
                  item.active
                    ? 'border-violet-500/40 bg-violet-500/15 text-violet-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Telemetry Bar */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-zinc-800/80 pt-4">
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2">
            <div className="text-[11px] text-zinc-500">Event Horizon (Rs)</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-violet-300">
              {telemetry.schwarzschildRadiusKm} km
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2">
            <div className="text-[11px] text-zinc-500">Clock Rate (Time Dilation)</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-sky-300">
              {telemetry.trackedTimeDilation !== null
                ? `${telemetry.trackedTimeDilation.toFixed(3)}x`
                : 'Hover / launch'}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2">
            <div className="text-[11px] text-zinc-500">Escape Velocity</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-amber-300">
              {telemetry.trackedEscapeFractionC !== null
                ? `${(telemetry.trackedEscapeFractionC * 100).toFixed(1)}% c`
                : 'Hover / launch'}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2">
            <div className="text-[11px] text-zinc-500">Rays / Probes</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-200">
              {telemetry.activeCount} active · {telemetry.capturedCount} captured
            </div>
          </div>
        </div>
      </section>

      {/* Deep Dive Walkthrough */}
      <section id="how-they-work" className="space-y-6">
        <div className="border-b border-zinc-800 pb-3">
          <span className="font-mono text-xs uppercase tracking-wider text-violet-400">
            Explorable Concepts
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-50">
            Four Key Ideas Behind Black Holes
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                1. The Event Horizon &amp; Schwarzschild Radius
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Compress any mass into a sphere smaller than its{' '}
                <strong className="text-zinc-200">Schwarzschild radius</strong>{' '}
                (<code className="text-violet-300">Rs = 2GM / c²</code>), and the escape velocity at
                that boundary reaches the speed of light. Inside <code className="text-violet-300">Rs</code>,
                all future paths lead inward.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadScenario('orbit-vs-plunge', 'matter', 18)}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300 hover:bg-violet-500/20 transition-colors"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Compare Orbit vs. Plunge</span>
            </button>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                2. Gravitational Lensing &amp; the Photon Sphere
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Even though photons have no mass, they follow the shortest paths through curved
                spacetime. At <code className="text-sky-300">1.5 Rs</code> (the{' '}
                <strong className="text-zinc-200">Photon Sphere</strong>), light can briefly orbit
                the black hole before either escaping at a sharp angle or spiraling in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadScenario('lensing-wave', 'photon', 15)}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Fire Parallel Light Wave</span>
            </button>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                3. Gravitational Time Dilation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Clocks tick slower deep inside a gravity well:{' '}
                <code className="text-sky-300">√(1 − Rs / r)</code>. To a distant observer, a probe
                skimming near the horizon appears to slow down in time—and at{' '}
                <code className="text-violet-300">r = Rs</code>, its clock freezes completely.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadScenario('grazing-flyby', 'matter', 25)}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Watch a Grazing Flyby</span>
            </button>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                4. Accretion Disks, ISCO &amp; Spaghettification
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Matter cannot orbit stably closer than <code className="text-amber-300">3 Rs</code>{' '}
                (the <strong className="text-zinc-200">ISCO</strong>). Gas swirling inward heats up
                into a glowing accretion disk, while extreme tidal gradients stretch falling objects
                radially—a process playfully called <em>spaghettification</em>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadScenario('tidal-capture', 'matter', 22)}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Simulate Tidal Capture</span>
            </button>
          </article>
        </div>
      </section>
    </div>
  );
}
