import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type RingsMode = 'intact' | 'breakup';

interface PlanetaryRingsCanvasProps {
  mode: RingsMode;
  resetSignal: number;
}

interface RingGrain {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
}

const INITIAL_GRAINS: RingGrain[] = Array.from({ length: 650 }, (_, i) => {
  const t = (i * 0.6180339) % 1;
  const radius = 92 + t * 88;
  return {
    angle: (i * 2.39996) % (Math.PI * 2),
    radius,
    speed: 0.025 * Math.pow(110 / radius, 1.5),
    size: 0.65 + (i % 4) * 0.35,
    alpha: 0.35 + (1 - Math.abs(t - 0.5) * 1.4) * 0.55,
  };
});

export function PlanetaryRingsCanvas({ mode, resetSignal }: PlanetaryRingsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moonDistRef = useRef<{ target: number; current: number }>({ target: 195, current: 195 });
  const grainsRef = useRef<RingGrain[]>(INITIAL_GRAINS.map((g) => ({ ...g })));
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    moonDistRef.current.target = mode === 'intact' ? 198 : 118;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let moonAngle = 0.4;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const md = moonDistRef.current;
      md.current += (md.target - md.current) * Math.min(1, 0.18 * dt);
      moonAngle += 0.012 * Math.pow(150 / md.current, 1.5) * dt;

      for (const g of grainsRef.current) {
        g.angle += g.speed * dt;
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
      const rocheR = 142;
      const brokenUp = md.current <= rocheR;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Roche Limit boundary
      ctx.strokeStyle = brokenUp ? 'rgba(251, 191, 36, 0.28)' : 'rgba(161, 161, 170, 0.16)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rocheR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Shimmering Ring Dust (back half) when inside Roche limit
      const ringStrength = Math.max(0, Math.min(1, (rocheR + 18 - md.current) / 36));
      if (ringStrength > 0.02) {
        for (const g of grainsRef.current) {
          if (Math.sin(g.angle) >= 0) continue;
          const gx = cx + Math.cos(g.angle) * g.radius;
          const gy = cy + Math.sin(g.angle) * g.radius * 0.34;
          ctx.fillStyle = `rgba(253, 224, 171, ${g.alpha * ringStrength * 0.8})`;
          ctx.beginPath();
          ctx.arc(gx, gy, g.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Giant Planet
      const pGrad = ctx.createRadialGradient(cx - 14, cy - 14, 8, cx, cy, 52);
      pGrad.addColorStop(0, '#fde68a');
      pGrad.addColorStop(0.55, '#d97706');
      pGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();

      // 4. Shimmering Ring Dust (front half)
      if (ringStrength > 0.02) {
        for (const g of grainsRef.current) {
          if (Math.sin(g.angle) < 0) continue;
          const gx = cx + Math.cos(g.angle) * g.radius;
          const gy = cy + Math.sin(g.angle) * g.radius * 0.34;
          ctx.fillStyle = `rgba(254, 243, 199, ${g.alpha * ringStrength})`;
          ctx.beginPath();
          ctx.arc(gx, gy, g.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Intact Moon (stretching slightly as it approaches Roche limit)
      if (ringStrength < 0.92) {
        const mx = cx + Math.cos(moonAngle) * md.current;
        const my = cy + Math.sin(moonAngle) * md.current * 0.42;
        const stretch = 1 + Math.max(0, (170 - md.current) / 50) * 0.6;

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(Math.atan2(my - cy, mx - cx));
        ctx.fillStyle = `rgba(228, 228, 231, ${1 - ringStrength})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10 * stretch, 10 / Math.sqrt(stretch), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Quiet corner readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        brokenUp
          ? 'Inside Roche Limit · Tidal gravity shreds moon into a shimmering ring'
          : 'Outside Roche Limit · Moon holds together · Drag inward to cross Roche limit',
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  function updateDist(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width * 0.5;
    const dy = (e.clientY - rect.top - rect.height * 0.5) / 0.42;
    moonDistRef.current.target = Math.max(85, Math.min(230, Math.hypot(dx, dy)));
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateDist(e);
        soundEngine.playClick();
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateDist(e);
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
