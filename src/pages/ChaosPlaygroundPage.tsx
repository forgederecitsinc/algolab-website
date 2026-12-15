import { useEffect, useRef, useState } from 'react';
import { Flame, Pause, Play, RotateCcw, Save } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { labProgress } from '../state/labProgress';

type ForceMode = 'attract' | 'repel' | 'vortex';

interface ChaosParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: string;
}

const PALETTE = ['#7dd3fc', '#34d399', '#c4b5fd', '#fde68a', '#fb7185'];

function createParticles(count: number, w: number, h: number): ChaosParticle[] {
  return Array.from({ length: count }, (_, i) => ({
    x: 40 + ((i * 73) % Math.max(120, w - 80)),
    y: 40 + ((i * 47) % Math.max(120, h - 100)),
    vx: ((i % 5) - 2) * 1.4,
    vy: (((i + 2) % 5) - 2) * 1.4,
    r: 2.5 + (i % 3) * 1.1,
    hue: PALETTE[i % PALETTE.length],
  }));
}

export function ChaosPlaygroundPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gravity, setGravity] = useState(0.18);
  const [count, setCount] = useState(85);
  const [restitution, setRestitution] = useState(0.86);
  const [drag, setDrag] = useState(0.996);
  const [forceMode, setForceMode] = useState<ForceMode>('vortex');
  const [isPlaying, setIsPlaying] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const paramsRef = useRef({ gravity, restitution, drag, forceMode, isPlaying });

  useEffect(() => {
    paramsRef.current = { gravity, restitution, drag, forceMode, isPlaying };
  }, [gravity, restitution, drag, forceMode, isPlaying]);

  const particlesRef = useRef<ChaosParticle[]>(createParticles(85, 800, 460));
  const pointerRef = useRef<{ x: number; y: number; down: boolean }>({ x: 400, y: 230, down: false });

  useEffect(() => {
    const curr = particlesRef.current;
    if (count > curr.length) {
      const extra = createParticles(count - curr.length, 800, 460);
      particlesRef.current = [...curr, ...extra];
    } else if (count < curr.length) {
      particlesRef.current = curr.slice(0, count);
    }
  }, [count]);

  useEffect(() => {
    let frameId = 0;
    let lastSound = 0;
    let lastNow = performance.now();

    const step = (now: number) => {
      const dt = Math.min(32, now - lastNow) / 16.667;
      lastNow = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = rect.width;
      const h = rect.height;
      const { gravity: g, restitution: bounce, drag: air, forceMode: fm, isPlaying: playing } =
        paramsRef.current;

      if (playing) {
        for (const p of particlesRef.current) {
          p.vy += g * dt;

          if (pointerRef.current.down) {
            const dx = pointerRef.current.x - p.x;
            const dy = pointerRef.current.y - p.y;
            const dist = Math.max(24, Math.hypot(dx, dy));
            const strength = 140 / (dist * dist);
            if (fm === 'attract') {
              p.vx += (dx / dist) * strength * 12 * dt;
              p.vy += (dy / dist) * strength * 12 * dt;
            } else if (fm === 'repel') {
              p.vx -= (dx / dist) * strength * 16 * dt;
              p.vy -= (dy / dist) * strength * 16 * dt;
            } else {
              p.vx += (-dy / dist) * 0.45 * dt + (dx / dist) * 0.08 * dt;
              p.vy += (dx / dist) * 0.45 * dt + (dy / dist) * 0.08 * dt;
            }
          }

          p.vx *= Math.pow(air, dt);
          p.vy *= Math.pow(air, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          let bounced = false;
          if (p.x < p.r) {
            p.x = p.r;
            p.vx = Math.abs(p.vx) * bounce;
            bounced = true;
          } else if (p.x > w - p.r) {
            p.x = w - p.r;
            p.vx = -Math.abs(p.vx) * bounce;
            bounced = true;
          }
          if (p.y < p.r) {
            p.y = p.r;
            p.vy = Math.abs(p.vy) * bounce;
            bounced = true;
          } else if (p.y > h - p.r) {
            p.y = h - p.r;
            p.vy = -Math.abs(p.vy) * bounce;
            bounced = true;
          }

          if (bounced && now - lastSound > 90 && Math.hypot(p.vx, p.vy) > 3.2) {
            lastSound = now;
            soundEngine.playCollision(Math.min(1, Math.hypot(p.vx, p.vy) / 14));
          }
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = 'rgba(5, 5, 7, 0.32)';
      ctx.fillRect(0, 0, w, h);

      for (const p of particlesRef.current) {
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pointerRef.current.down) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pointerRef.current.x, pointerRef.current.y, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  function applyBreakSimulation() {
    setGravity(-0.45);
    setRestitution(1.06);
    setDrag(1.0);
    setCount(180);
    soundEngine.playChirp();
  }

  function handleSaveConfig() {
    labProgress.saveConfig(`Chaos (${forceMode})`, '/chaos', {
      gravity,
      count,
      restitution,
      drag,
      forceMode,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  }

  const isExtreme = Math.abs(gravity) > 0.4 || restitution > 1.0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
            Sandbox · Physics Engine
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Chaos Playground
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
            Manipulate gravity, elasticity, drag, and pointer forces in real time—or push the
            parameters past physical limits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyBreakSimulation}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Break Physics</span>
          </button>
          <button
            type="button"
            onClick={handleSaveConfig}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-white/20 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savedNotice ? 'Saved to My Lab!' : 'Save Config'}</span>
          </button>
        </div>
      </div>

      {isExtreme && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-200">
          Extreme Parameters Active: Restitution &gt; 1.0 injects kinetic energy on every wall
          bounce, causing chaotic runaway velocity (clamped safely for browser stability).
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl shadow-black/70">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, down: true };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current.x = e.clientX - rect.left;
            pointerRef.current.y = e.clientY - rect.top;
          }}
          onPointerUp={(e) => {
            pointerRef.current.down = false;
            e.currentTarget.releasePointerCapture(e.pointerId);
          }}
          className="block h-[420px] sm:h-[480px] w-full cursor-crosshair touch-none"
        />
        <div className="pointer-events-none absolute left-3.5 top-3.5 rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur-md">
          Hold &amp; drag to apply {forceMode} force
        </div>
      </div>

      {/* Controls Panel */}
      <div className="mt-6 grid gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Gravity</span>
            <span className="font-mono text-sky-300">{gravity.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-0.6}
            max={0.8}
            step={0.02}
            value={gravity}
            onChange={(e) => setGravity(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Particles</span>
            <span className="font-mono text-sky-300">{count}</span>
          </div>
          <input
            type="range"
            min={20}
            max={220}
            step={5}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Bounciness</span>
            <span className="font-mono text-sky-300">{restitution.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={1.08}
            step={0.02}
            value={restitution}
            onChange={(e) => setRestitution(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Air Drag</span>
            <span className="font-mono text-sky-300">{drag.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min={0.96}
            max={1.0}
            step={0.002}
            value={drag}
            onChange={(e) => setDrag(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-1.5">
            {(['vortex', 'attract', 'repel'] as ForceMode[]).map((fm) => (
              <button
                key={fm}
                type="button"
                onClick={() => setForceMode(fm)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  forceMode === fm
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {fm}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGravity(0.18);
                setRestitution(0.86);
                setDrag(0.996);
                setCount(85);
                particlesRef.current = createParticles(85, 800, 460);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 hover:border-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
