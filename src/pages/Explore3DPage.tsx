import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { labProgress } from '../state/labProgress';
import { SIMULATION_OVERVIEWS } from '../config/overviews';
import { soundEngine } from '../audio/soundEngine';

type Model3D = 'helix' | 'torus' | 'lattice' | 'icosahedron';

interface Pt3 {
  x: number;
  y: number;
  z: number;
  color?: string;
}

function buildModel(model: Model3D): { points: Pt3[]; edges: [number, number][] } {
  const points: Pt3[] = [];
  const edges: [number, number][] = [];

  if (model === 'helix') {
    const steps = 28;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 4;
      const y = (i / steps - 0.5) * 2.4;
      points.push({ x: Math.cos(t) * 0.75, y, z: Math.sin(t) * 0.75, color: '#7dd3fc' });
      points.push({
        x: Math.cos(t + Math.PI) * 0.75,
        y,
        z: Math.sin(t + Math.PI) * 0.75,
        color: '#c4b5fd',
      });
      const idx = i * 2;
      if (i % 2 === 0) edges.push([idx, idx + 1]);
      if (i > 0) {
        edges.push([idx - 2, idx]);
        edges.push([idx - 1, idx + 1]);
      }
    }
  } else if (model === 'torus') {
    const segs = 72;
    for (let i = 0; i < segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const r = 0.75 + 0.32 * Math.cos(3 * t);
      points.push({
        x: r * Math.cos(2 * t),
        y: r * Math.sin(2 * t),
        z: 0.35 * Math.sin(3 * t),
        color: i % 2 === 0 ? '#34d399' : '#7dd3fc',
      });
      edges.push([i, (i + 1) % segs]);
    }
  } else if (model === 'lattice') {
    const coords = [-0.7, 0, 0.7];
    for (const x of coords) {
      for (const y of coords) {
        for (const z of coords) {
          points.push({ x, y, z, color: '#fde68a' });
        }
      }
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const d = Math.hypot(
          points[i].x - points[j].x,
          points[i].y - points[j].y,
          points[i].z - points[j].z,
        );
        if (Math.abs(d - 0.7) < 0.05) edges.push([i, j]);
      }
    }
  } else {
    const phi = (1 + Math.sqrt(5)) / 2;
    const raw: [number, number, number][] = [
      [-1, phi, 0],
      [1, phi, 0],
      [-1, -phi, 0],
      [1, -phi, 0],
      [0, -1, phi],
      [0, 1, phi],
      [0, -1, -phi],
      [0, 1, -phi],
      [phi, 0, -1],
      [phi, 0, 1],
      [-phi, 0, -1],
      [-phi, 0, 1],
    ];
    for (const [x, y, z] of raw) {
      points.push({ x: x * 0.65, y: y * 0.65, z: z * 0.65, color: '#7dd3fc' });
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const d = Math.hypot(
          points[i].x - points[j].x,
          points[i].y - points[j].y,
          points[i].z - points[j].z,
        );
        if (d < 1.4) edges.push([i, j]);
      }
    }
  }

  return { points, edges };
}

export function Explore3DPage() {
  const [model, setModel] = useState<Model3D>('helix');
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ rx: 0.4, ry: 0.2, vx: 0, vy: 0.008, dragging: false, lx: 0, ly: 0 });
  const zoomRef = useRef(zoom);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    labProgress.markVisited('explore-3d');
  }, []);

  useEffect(() => {
    const { points, edges } = buildModel(model);
    let frameId = 0;
    let lastNow = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(32, now - lastNow) / 16.667;
      lastNow = now;

      const r = rotRef.current;
      if (!r.dragging) {
        r.rx += r.vx * dt;
        r.ry += r.vy * dt;
        r.vx *= 0.96;
      }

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
      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.26 * zoomRef.current;

      const cosY = Math.cos(r.ry);
      const sinY = Math.sin(r.ry);
      const cosX = Math.cos(r.rx);
      const sinX = Math.sin(r.rx);

      const projected = points.map((p, idx) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const persp = 3.5 / (3.5 - z2);
        return {
          idx,
          sx: cx + x1 * scale * persp,
          sy: cy + y2 * scale * persp,
          z: z2,
          persp,
          color: p.color ?? '#7dd3fc',
        };
      });

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Edges
      ctx.lineWidth = 1.3;
      for (const [a, b] of edges) {
        const pa = projected[a];
        const pb = projected[b];
        const depthAlpha = Math.max(0.12, Math.min(0.65, (pa.z + pb.z + 3) / 5));
        ctx.strokeStyle = `rgba(161, 161, 170, ${depthAlpha})`;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // Depth-sorted nodes (painter's algorithm)
      const sorted = [...projected].sort((a, b) => a.z - b.z);
      for (const pt of sorted) {
        const radius = Math.max(2, 4.2 * pt.persp);
        const alpha = Math.max(0.3, Math.min(1, (pt.z + 2.2) / 3.2));
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText('Drag to rotate in 3D · Scroll or use zoom slider', 16, h - 16);

      ctx.restore();
      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, [model]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <Link
            to="/tech"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Experiment Zone</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Explore in 3D
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
            Inspect molecular helices, topological torus knots, crystal lattices, and polyhedra in
            interactive 3D space.
          </p>
        </div>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
            What It Is
          </span>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
            {SIMULATION_OVERVIEWS['explore-3d'].whatItIs}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            What It Does
          </span>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">
            {SIMULATION_OVERVIEWS['explore-3d'].whatItDoes}
          </p>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl shadow-black/70">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            rotRef.current.dragging = true;
            rotRef.current.lx = e.clientX;
            rotRef.current.ly = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
            labProgress.markCompleted('explore-3d');
          }}
          onPointerMove={(e) => {
            if (!rotRef.current.dragging) return;
            const dx = e.clientX - rotRef.current.lx;
            const dy = e.clientY - rotRef.current.ly;
            rotRef.current.lx = e.clientX;
            rotRef.current.ly = e.clientY;
            rotRef.current.ry += dx * 0.008;
            rotRef.current.rx += dy * 0.008;
            rotRef.current.vx = dy * 0.002;
            rotRef.current.vy = dx * 0.002 || 0.006;
          }}
          onPointerUp={(e) => {
            rotRef.current.dragging = false;
            e.currentTarget.releasePointerCapture(e.pointerId);
          }}
          onWheel={(e) => {
            setZoom((z) => Math.max(0.6, Math.min(1.8, z - e.deltaY * 0.001)));
          }}
          className="block h-[440px] sm:h-[520px] w-full cursor-grab active:cursor-grabbing touch-none"
        />

        <div className="absolute right-3.5 top-3.5 flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-black/75 p-1 backdrop-blur-xl">
          {(
            [
              { id: 'helix', label: 'DNA Helix' },
              { id: 'torus', label: 'Torus Knot' },
              { id: 'lattice', label: 'Crystal' },
              { id: 'icosahedron', label: 'Icosahedron' },
            ] as { id: Model3D; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setModel(item.id);
                soundEngine.playClick();
                labProgress.markCompleted('explore-3d');
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                model === item.id
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              rotRef.current.rx = 0.4;
              rotRef.current.ry = 0.2;
            }}
            aria-label="Reset 3D view"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
        <span className="text-xs text-zinc-400">Zoom</span>
        <input
          type="range"
          min={0.6}
          max={1.8}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-48 accent-sky-400"
        />
        <span className="font-mono text-xs text-zinc-300">{zoom.toFixed(2)}x</span>
      </div>
    </div>
  );
}
