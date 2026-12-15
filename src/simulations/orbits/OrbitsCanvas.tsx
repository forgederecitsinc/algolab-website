import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type OrbitMode = 'single' | 'binary';

interface OrbitsCanvasProps {
  mode: OrbitMode;
  resetSignal: number;
}

interface Planet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
  color: string;
}

const STAR_GM = 420;

export function OrbitsCanvas({ mode, resetSignal }: OrbitsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const planetsRef = useRef<Planet[]>([
    { x: 0, y: -128, vx: 1.95, vy: 0, trail: [], color: '#7dd3fc' },
    { x: 185, y: 0, vx: 0, vy: 1.38, trail: [], color: '#34d399' },
  ]);
  const [drag, setDrag] = useState<{ sx: number; sy: number; cx: number; cy: number } | null>(null);
  const dragRef = useRef<typeof drag>(null);

  useEffect(() => {
    planetsRef.current =
      mode === 'single'
        ? [
            { x: 0, y: -128, vx: 1.95, vy: 0, trail: [], color: '#7dd3fc' },
            { x: 185, y: 0, vx: 0, vy: 1.38, trail: [], color: '#34d399' },
          ]
        : [{ x: 0, y: -165, vx: 1.55, vy: 0, trail: [], color: '#7dd3fc' }];
  }, [resetSignal, mode]);

  useEffect(() => {
    dragRef.current = drag;
  }, [drag]);

  useEffect(() => {
    let frameId = 0;
    let starAngle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      starAngle += 0.022 * dt;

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

      const stars =
        mode === 'single'
          ? [{ x: 0, y: 0, gm: STAR_GM }]
          : [
              { x: Math.cos(starAngle) * 42, y: Math.sin(starAngle) * 42, gm: STAR_GM * 0.55 },
              { x: -Math.cos(starAngle) * 42, y: -Math.sin(starAngle) * 42, gm: STAR_GM * 0.55 },
            ];

      // Step planets (RK2/Verlet substeps)
      for (const p of planetsRef.current) {
        const substeps = 3;
        const hStep = dt / substeps;
        for (let s = 0; s < substeps; s++) {
          let ax = 0;
          let ay = 0;
          for (const st of stars) {
            const dx = st.x - p.x;
            const dy = st.y - p.y;
            const r2 = Math.max(320, dx * dx + dy * dy);
            const r = Math.sqrt(r2);
            ax += (st.gm * dx) / (r2 * r);
            ay += (st.gm * dy) / (r2 * r);
          }
          p.vx += ax * hStep;
          p.vy += ay * hStep;
          p.x += p.vx * hStep;
          p.y += p.vy * hStep;
        }
        const last = p.trail[p.trail.length - 1];
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 3) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 130) p.trail.shift();
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Stars
      for (const st of stars) {
        const sx = cx + st.x;
        const sy = cy + st.y;
        const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 44);
        glow.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
        glow.addColorStop(0.35, 'rgba(251, 191, 36, 0.35)');
        glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(sx, sy, mode === 'single' ? 12 : 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Equal-area sweep wedge for first planet + trails
      const primary = planetsRef.current[0];
      if (primary && primary.trail.length > 12) {
        ctx.save();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.08)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const startIdx = Math.max(0, primary.trail.length - 12);
        for (let i = startIdx; i < primary.trail.length; i++) {
          ctx.lineTo(cx + primary.trail[i].x, cy + primary.trail[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      for (const p of planetsRef.current) {
        if (p.trail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 1; i < p.trail.length; i++) {
            const t = i / p.trail.length;
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = t * 0.75;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx + p.trail[i - 1].x, cy + p.trail[i - 1].y);
            ctx.lineTo(cx + p.trail[i].x, cy + p.trail[i].y);
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 3. Aim vector
      const activeDrag = dragRef.current;
      if (activeDrag) {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx + activeDrag.sx, cy + activeDrag.sy);
        ctx.lineTo(cx + activeDrag.cx, cy + activeDrag.cy);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Quiet corner status
      const speed = primary ? Math.hypot(primary.vx, primary.vy).toFixed(2) : '0.00';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Orbital Speed: ${speed}x · Equal-area sweep shaded · Click & drag to launch`,
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function toSim(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left - rect.width * 0.5,
      y: e.clientY - rect.top - rect.height * 0.5,
    };
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        const pt = toSim(e);
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ sx: pt.x, sy: pt.y, cx: pt.x, cy: pt.y });
      }}
      onPointerMove={(e) => {
        if (!drag) return;
        const pt = toSim(e);
        setDrag((p) => (p ? { ...p, cx: pt.x, cy: pt.y } : null));
      }}
      onPointerUp={(e) => {
        if (!drag) return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        const dx = drag.cx - drag.sx;
        const dy = drag.cy - drag.sy;
        const dist = Math.hypot(dx, dy);
        let vx = (dx || 0) * 0.02;
        let vy = (dy || 0) * 0.02;
        if (dist < 6) {
          const r = Math.max(40, Math.hypot(drag.sx, drag.sy));
          const vCirc = Math.sqrt(STAR_GM / r);
          vx = (-drag.sy / r) * vCirc;
          vy = (drag.sx / r) * vCirc;
        }
        planetsRef.current = [
          ...planetsRef.current.slice(-5),
          { x: drag.sx, y: drag.sy, vx, vy, trail: [], color: '#fbbf24' },
        ];
        soundEngine.playSpaceLaunch(false);
        setDrag(null);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
