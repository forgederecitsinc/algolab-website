import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { SIMULATIONS, type SimulationEntry } from '../config/site';
import { labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

interface HubNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

const HUBS: HubNode[] = [
  { id: 'space', label: 'Astrophysics & Space', x: -210, y: -120, color: '#c4b5fd' },
  { id: 'tech', label: 'Tech & Photonics', x: 210, y: -110, color: '#7dd3fc' },
  { id: 'mechanical', label: 'Classical Mechanics', x: -190, y: 140, color: '#fde68a' },
  { id: 'computer-science', label: 'Algorithms & CS', x: 200, y: 145, color: '#34d399' },
];

export function UniversePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const [selected, setSelected] = useState<SimulationEntry | null>(
    () => SIMULATIONS.find((s) => s.id === 'black-holes') ?? null,
  );
  const [zoom, setZoom] = useState(1);

  const viewRef = useRef({ panX: 0, panY: 0, zoom: 1, dragging: false, lx: 0, ly: 0, moved: false });

  useEffect(() => {
    viewRef.current.zoom = zoom;
  }, [zoom]);

  const liveSims = SIMULATIONS.filter((s) => s.status === 'live');
  const nodePositionsRef = useRef<Map<string, { x: number; y: number; sim: SimulationEntry }>>(
    new Map(),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let frameId = 0;
    let time = 0;

    const draw = () => {
      time += 0.012;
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
      const { panX, panY, zoom: z } = viewRef.current;
      const cx = w * 0.5 + panX;
      const cy = h * 0.5 + panY;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Draw central AlgoLab core
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (const hub of HUBS) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + hub.x * z, cy + hub.y * z);
        ctx.stroke();
      }

      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 20 * z, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `${Math.max(9, 10 * z)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('AlgoLab', cx, cy + 3.5);

      // Draw Hubs and orbiting Simulation Nodes
      const posMap = new Map<string, { x: number; y: number; sim: SimulationEntry }>();

      for (const hub of HUBS) {
        const hx = cx + hub.x * z;
        const hy = cy + hub.y * z;
        const sims = liveSims.filter((s) => s.categoryId === hub.id);

        sims.forEach((sim, idx) => {
          const angle = (idx / Math.max(1, sims.length)) * Math.PI * 2 + time * 0.14;
          const orbitR = (68 + (idx % 2) * 32) * z;
          const sx = hx + Math.cos(angle) * orbitR;
          const sy = hy + Math.sin(angle) * orbitR;
          posMap.set(sim.id, { x: sx, y: sy, sim });

          ctx.strokeStyle = 'rgba(161, 161, 170, 0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          const isDone = progress.completedIds.includes(sim.id);
          const isSel = selected?.id === sim.id;

          ctx.fillStyle = isDone ? '#34d399' : hub.color;
          ctx.beginPath();
          ctx.arc(sx, sy, (isSel ? 7 : 4.5) * Math.max(0.8, z), 0, Math.PI * 2);
          ctx.fill();

          if (isSel) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sx, sy, 11 * Math.max(0.8, z), 0, Math.PI * 2);
            ctx.stroke();
          }

          if (z >= 0.85) {
            ctx.font = '10px Inter, sans-serif';
            ctx.fillStyle = isSel ? '#ffffff' : 'rgba(212, 212, 216, 0.72)';
            ctx.fillText(sim.title.replace('How ', '').replace(' Work', '').replace(' Works', ''), sx, sy - 10);
          }
        });

        // Hub node
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = hub.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(hx, hy, 14 * z, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = hub.color;
        ctx.fillText(hub.label, hx, hy + 26 * z);
      }

      nodePositionsRef.current = posMap;
      ctx.restore();
      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, [liveSims, progress.completedIds, selected]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
            Interactive Constellation
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Discovery Universe
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
            Pan, zoom, and click any orbiting node to inspect its concept and launch straight into
            the experiment.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
            aria-label="Zoom out"
            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/10"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
            aria-label="Zoom in"
            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/10"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              viewRef.current.panX = 0;
              viewRef.current.panY = 0;
              setZoom(1);
            }}
            aria-label="Reset view"
            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl shadow-black/70">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              viewRef.current.dragging = true;
              viewRef.current.moved = false;
              viewRef.current.lx = e.clientX;
              viewRef.current.ly = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!viewRef.current.dragging) return;
              const dx = e.clientX - viewRef.current.lx;
              const dy = e.clientY - viewRef.current.ly;
              if (Math.hypot(dx, dy) > 3) viewRef.current.moved = true;
              viewRef.current.panX += dx;
              viewRef.current.panY += dy;
              viewRef.current.lx = e.clientX;
              viewRef.current.ly = e.clientY;
            }}
            onPointerUp={(e) => {
              viewRef.current.dragging = false;
              e.currentTarget.releasePointerCapture(e.pointerId);
              if (!viewRef.current.moved) {
                const rect = e.currentTarget.getBoundingClientRect();
                const px = e.clientX - rect.left;
                const py = e.clientY - rect.top;
                for (const [, node] of nodePositionsRef.current) {
                  if (Math.hypot(px - node.x, py - node.y) <= 18) {
                    setSelected(node.sim);
                    soundEngine.playClick();
                    break;
                  }
                }
              }
            }}
            onWheel={(e) => {
              setZoom((z) => Math.max(0.6, Math.min(1.8, z - e.deltaY * 0.001)));
            }}
            className="block h-[440px] sm:h-[520px] w-full cursor-grab active:cursor-grabbing touch-none"
          />
          <div className="pointer-events-none absolute left-3.5 top-3.5 rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur-md">
            Drag to pan · Click any orbiting node
          </div>
        </div>

        {/* Node Inspector Panel */}
        <aside className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          {selected ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
                  {selected.category}
                </span>
                {progress.completedIds.includes(selected.id) && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-xl font-semibold text-zinc-50">{selected.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{selected.subtitle}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {selected.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-400">Select a node in the universe to inspect it.</p>
          )}

          {selected?.route && (
            <Link
              to={selected.route}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-white transition-colors"
            >
              <span>Launch Simulation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
