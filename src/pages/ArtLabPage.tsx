import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Save, Shuffle, Undo2 } from 'lucide-react';
import { labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

type ArtMode = 'spirograph' | 'fractal-tree' | 'phyllotaxis' | 'flow-ribbons';
type PaletteKey = 'cyan' | 'amber' | 'violet' | 'emerald';

interface ArtParams {
  mode: ArtMode;
  complexity: number;
  symmetry: number;
  palette: PaletteKey;
  seed: number;
}

const PALETTES: Record<PaletteKey, string[]> = {
  cyan: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#818cf8'],
  amber: ['#f59e0b', '#fbbf24', '#fef3c7', '#fb7185'],
  violet: ['#8b5cf6', '#c4b5fd', '#f472b6', '#38bdf8'],
  emerald: ['#10b981', '#34d399', '#a7f3d0', '#38bdf8'],
};

export function ArtLabPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [params, setParams] = useState<ArtParams>({
    mode: 'spirograph',
    complexity: 65,
    symmetry: 8,
    palette: 'cyan',
    seed: 1,
  });
  const [history, setHistory] = useState<ArtParams[]>([]);
  const [savedToast, setSavedToast] = useState(false);

  function updateParams(patch: Partial<ArtParams>) {
    setHistory((prev) => [...prev.slice(-14), params]);
    setParams((prev) => ({ ...prev, ...patch }));
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const w = rect.width;
    const h = rect.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const colors = PALETTES[params.palette];

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, w, h);

    if (params.mode === 'spirograph') {
      const R = Math.min(w, h) * 0.34;
      const r = R * (0.22 + (params.symmetry % 7) * 0.08);
      const d = R * (0.45 + (params.seed % 5) * 0.09);
      const steps = params.complexity * 24;

      ctx.lineWidth = 1.2;
      for (let i = 0; i < steps; i++) {
        const t0 = i * 0.04;
        const t1 = (i + 1) * 0.04;
        const x0 = cx + (R - r) * Math.cos(t0) + d * Math.cos(((R - r) / r) * t0);
        const y0 = cy + (R - r) * Math.sin(t0) - d * Math.sin(((R - r) / r) * t0);
        const x1 = cx + (R - r) * Math.cos(t1) + d * Math.cos(((R - r) / r) * t1);
        const y1 = cy + (R - r) * Math.sin(t1) - d * Math.sin(((R - r) / r) * t1);
        ctx.strokeStyle = colors[Math.floor((i / steps) * colors.length) % colors.length];
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    } else if (params.mode === 'phyllotaxis') {
      const count = params.complexity * 12;
      const goldenAngle = (137.5 + (params.symmetry - 6) * 0.35) * (Math.PI / 180);
      for (let n = 0; n < count; n++) {
        const angle = n * goldenAngle;
        const radius = Math.sqrt(n) * (Math.min(w, h) * 0.0135);
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        ctx.fillStyle = colors[n % colors.length];
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + (n / count) * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (params.mode === 'fractal-tree') {
      const maxDepth = Math.min(10, Math.max(5, Math.round(params.complexity / 10)));
      const spread = 0.25 + (params.symmetry / 14) * 0.5;
      const drawBranch = (x: number, y: number, len: number, ang: number, depth: number) => {
        if (depth <= 0) return;
        const x2 = x + Math.cos(ang) * len;
        const y2 = y + Math.sin(ang) * len;
        ctx.strokeStyle = colors[depth % colors.length];
        ctx.globalAlpha = 0.35 + (depth / maxDepth) * 0.55;
        ctx.lineWidth = Math.max(0.7, depth * 0.45);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        drawBranch(x2, y2, len * 0.72, ang - spread, depth - 1);
        drawBranch(x2, y2, len * 0.72, ang + spread, depth - 1);
      };
      drawBranch(cx, h * 0.86, Math.min(w, h) * 0.22, -Math.PI / 2, maxDepth);
    } else {
      // Flow field ribbons
      const lines = params.complexity * 2;
      for (let i = 0; i < lines; i++) {
        let x = ((i * 37 + params.seed * 53) % w);
        let y = ((i * 61 + params.seed * 29) % h);
        ctx.strokeStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 42; s++) {
          const ang =
            Math.sin(x * 0.008 + params.seed) * params.symmetry * 0.35 +
            Math.cos(y * 0.008);
          x += Math.cos(ang) * 7;
          y += Math.sin(ang) * 7;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [params]);

  function handleExportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `algolab-${params.mode}.png`;
    a.click();
    soundEngine.playSuccess();
  }

  function handleSaveToLab() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    labProgress.saveArtwork(`${params.mode} #${params.seed}`, params.mode, url);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-violet-400">
            Creative Studio · Algorithmic Art
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Generative Art Lab
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
            Sculpt mathematical fractals, golden-angle spirals, spirographs, and flow fields—then
            save or export your artwork.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveToLab}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-white/20"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savedToast ? 'Saved to My Lab!' : 'Save Artwork'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export PNG</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl shadow-black/70">
        <canvas ref={canvasRef} className="block h-[420px] sm:h-[490px] w-full" />
      </div>

      <div className="mt-6 grid gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'spirograph', label: 'Spirograph' },
                { id: 'phyllotaxis', label: 'Golden Spiral' },
                { id: 'fractal-tree', label: 'Fractal Tree' },
                { id: 'flow-ribbons', label: 'Flow Ribbons' },
              ] as { id: ArtMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateParams({ mode: m.id })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  params.mode === m.id
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={() => {
                const prev = history[history.length - 1];
                if (!prev) return;
                setHistory((h) => h.slice(0, -1));
                setParams(prev);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateParams({
                  complexity: 35 + Math.floor(Math.random() * 60),
                  symmetry: 3 + Math.floor(Math.random() * 10),
                  seed: Math.floor(Math.random() * 99) + 1,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-violet-400/20 border border-violet-400/30 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-400/30"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateParams({ mode: 'spirograph', complexity: 65, symmetry: 8, palette: 'cyan', seed: 1 })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Complexity</span>
            <span className="font-mono text-violet-300">{params.complexity}</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={params.complexity}
            onChange={(e) => updateParams({ complexity: Number(e.target.value) })}
            className="w-full accent-violet-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-zinc-300">
            <span>Symmetry / Angle</span>
            <span className="font-mono text-violet-300">{params.symmetry}</span>
          </div>
          <input
            type="range"
            min={2}
            max={14}
            value={params.symmetry}
            onChange={(e) => updateParams({ symmetry: Number(e.target.value) })}
            className="w-full accent-violet-400"
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 mr-2">Palette:</span>
          {(['cyan', 'amber', 'violet', 'emerald'] as PaletteKey[]).map((pk) => (
            <button
              key={pk}
              type="button"
              onClick={() => updateParams({ palette: pk })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs capitalize ${
                params.palette === pk
                  ? 'border-white/30 bg-white/10 text-white'
                  : 'border-white/[0.07] bg-white/[0.02] text-zinc-400'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: PALETTES[pk][0] }}
              />
              {pk}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
