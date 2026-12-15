import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type LagrangeMode = 'rotating' | 'contours';

interface LagrangeCanvasProps {
  mode: LagrangeMode;
  resetSignal: number;
}

// Normalized rotating-frame Sun-Earth parameters (mu = Earth mass fraction, scaled for clarity)
const MU = 0.08;
const SUN_X = -MU;
const EARTH_X = 1 - MU;

function getEffectiveAccel(x: number, y: number, vx: number, vy: number): [number, number] {
  const r1 = Math.max(0.06, Math.hypot(x - SUN_X, y));
  const r2 = Math.max(0.05, Math.hypot(x - EARTH_X, y));
  // Rotating frame: gravity + centrifugal + Coriolis
  const ax =
    x + 2 * vy - ((1 - MU) * (x - SUN_X)) / (r1 * r1 * r1) - (MU * (x - EARTH_X)) / (r2 * r2 * r2);
  const ay = y - 2 * vx - ((1 - MU) * y) / (r1 * r1 * r1) - (MU * y) / (r2 * r2 * r2);
  return [ax, ay];
}

const L_POINTS = [
  { label: 'L1', x: 0.65, y: 0 },
  { label: 'L2', x: 1.24, y: 0 },
  { label: 'L3', x: -1.03, y: 0 },
  { label: 'L4', x: 0.5 - MU, y: -Math.sqrt(3) / 2 },
  { label: 'L5', x: 0.5 - MU, y: Math.sqrt(3) / 2 },
];

export function LagrangeCanvas({ mode, resetSignal }: LagrangeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const probeRef = useRef({
    x: L_POINTS[3].x + 0.04,
    y: L_POINTS[3].y + 0.02,
    vx: 0,
    vy: 0,
    trail: [] as { x: number; y: number }[],
  });

  useEffect(() => {
    probeRef.current = {
      x: L_POINTS[3].x + 0.04,
      y: L_POINTS[3].y + 0.02,
      vx: 0,
      vy: 0,
      trail: [],
    };
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = (elapsed / 16.667) * 0.016;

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
      const cx = w * 0.45;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.34;

      // Step telescope in rotating 3-body frame
      const p = probeRef.current;
      const substeps = 4;
      const hStep = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        const [ax, ay] = getEffectiveAccel(p.x, p.y, p.vx, p.vy);
        p.vx += ax * hStep;
        p.vy += ay * hStep;
        p.x += p.vx * hStep;
        p.y += p.vy * hStep;
      }

      const last = p.trail[p.trail.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 0.015) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 180) p.trail.shift();
      }

      if (Math.hypot(p.x, p.y) > 2.6) {
        p.x = L_POINTS[3].x + 0.04;
        p.y = L_POINTS[3].y + 0.02;
        p.vx = 0;
        p.vy = 0;
        p.trail = [];
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Optional Gravity Contours (Roche equipotential rings around L4/L5 & Earth)
      if (mode === 'contours') {
        for (const lp of L_POINTS.slice(3)) {
          const lx = cx + lp.x * scale;
          const ly = cy + lp.y * scale;
          for (let r = 18; r <= 72; r += 18) {
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.14)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(lx, ly, r * 1.4, r * 0.85, lp.y < 0 ? -0.5 : 0.5, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Earth's circular orbit in rotating frame
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(cx + SUN_X * scale, cy, scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Lagrange Point Markers (L1..L5)
      ctx.font = '10px "JetBrains Mono", monospace';
      for (const lp of L_POINTS) {
        const lx = cx + lp.x * scale;
        const ly = cy + lp.y * scale;
        const isStable = lp.label === 'L4' || lp.label === 'L5';
        ctx.strokeStyle = isStable ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(lx, ly, 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isStable ? '#34d399' : '#fbbf24';
        ctx.textAlign = 'center';
        ctx.fillText(lp.label, lx, ly - 10);
      }

      // 3. Sun & Earth
      const sx = cx + SUN_X * scale;
      const ex = cx + EARTH_X * scale;
      ctx.fillStyle = '#fef3c7';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(sx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(ex, cy, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Sun', sx, cy + 28);
      ctx.fillText('Earth', ex, cy + 22);

      // 4. Telescope Trail & Body
      if (p.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < p.trail.length; i++) {
          ctx.strokeStyle = '#7dd3fc';
          ctx.globalAlpha = (i / p.trail.length) * 0.75;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx + p.trail[i - 1].x * scale, cy + p.trail[i - 1].y * scale);
          ctx.lineTo(cx + p.trail[i].x * scale, cy + p.trail[i].y * scale);
          ctx.stroke();
        }
        ctx.restore();
      }

      const px = cx + p.x * scale;
      const py = cy + p.y * scale;
      ctx.fillStyle = '#f4f4f5';
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 5. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(
        'Click anywhere to drop telescope · L1/L2/L3 are saddle points, L4/L5 are stable pockets',
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.width * 0.45;
        const cy = rect.height * 0.5;
        const scale = Math.min(rect.width, rect.height) * 0.34;
        probeRef.current = {
          x: (e.clientX - rect.left - cx) / scale,
          y: (e.clientY - rect.top - cy) / scale,
          vx: 0,
          vy: 0,
          trail: [],
        };
        soundEngine.playSpaceLaunch(true);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
