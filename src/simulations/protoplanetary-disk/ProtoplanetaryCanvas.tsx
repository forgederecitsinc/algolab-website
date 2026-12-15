import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type ProtoMode = 'collapse' | 'clearing';

interface ProtoplanetaryCanvasProps {
  mode: ProtoMode;
  resetSignal: number;
}

interface Dust {
  angle: number;
  radius: number;
  targetRadius: number;
  size: number;
  alpha: number;
}

const INITIAL_DUST: Dust[] = Array.from({ length: 520 }, (_, i) => {
  const t = (i * 0.6180339) % 1;
  const r = 36 + t * 185;
  // Carve two orbital gaps when in planet-clearing mode
  const inGap1 = Math.abs(r - 96) < 12;
  const inGap2 = Math.abs(r - 156) < 14;
  const clearedR = inGap1 ? r + (r > 96 ? 14 : -14) : inGap2 ? r + (r > 156 ? 16 : -16) : r;
  return {
    angle: (i * 2.39996) % (Math.PI * 2),
    radius: clearedR,
    targetRadius: clearedR,
    size: 0.7 + (i % 3) * 0.45,
    alpha: 0.28 + (1 - t) * 0.55,
  };
});

export function ProtoplanetaryCanvas({ mode, resetSignal }: ProtoplanetaryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustRef = useRef<Dust[]>(INITIAL_DUST.map((d) => ({ ...d })));
  const collapseProgressRef = useRef<number>(mode === 'collapse' ? 0.25 : 1);

  useEffect(() => {
    collapseProgressRef.current = mode === 'collapse' ? 0.15 : 1;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let planet1Angle = 0.5;
    let planet2Angle = 2.8;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      collapseProgressRef.current = Math.min(1, collapseProgressRef.current + 0.004 * dt);
      const cp = collapseProgressRef.current;

      planet1Angle += 0.022 * dt;
      planet2Angle += 0.012 * dt;

      for (const d of dustRef.current) {
        const omega = (0.048 * Math.pow(80 / d.radius, 1.35)) * (0.35 + 0.65 * cp);
        d.angle += omega * dt;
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
      const tilt = 0.9 - cp * 0.56; // Flattens from spherical cloud into a thin disk

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Protostar Glow (ignites warmer & brighter as disk collapses)
      const starR = 10 + cp * 8;
      const starGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 78);
      starGlow.addColorStop(0, `rgba(254, 243, 199, ${0.4 + cp * 0.55})`);
      starGlow.addColorStop(0.35, `rgba(251, 146, 60, ${0.15 + cp * 0.25})`);
      starGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx, cy, starR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Dust Disk Particles
      for (const d of dustRef.current) {
        const rr = d.radius * (1.25 - cp * 0.25);
        const gx = cx + Math.cos(d.angle) * rr;
        const gy = cy + Math.sin(d.angle) * rr * tilt;
        ctx.fillStyle =
          rr < 75
            ? `rgba(253, 186, 116, ${d.alpha})`
            : `rgba(148, 163, 184, ${d.alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(gx, gy, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Clumping Protoplanets sweeping orbital lanes
      if (mode === 'clearing' || cp > 0.72) {
        const p1x = cx + Math.cos(planet1Angle) * 96;
        const p1y = cy + Math.sin(planet1Angle) * 96 * tilt;
        const p2x = cx + Math.cos(planet2Angle) * 156;
        const p2y = cy + Math.sin(planet2Angle) * 156 * tilt;

        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(p1x, p1y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(p2x, p2y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        cp < 0.7
          ? 'Cloud Collapsing · Angular momentum flattens gas into a spinning disk · Click to re-seed'
          : 'Protoplanetary Disk · Clumping planets sweep clear lanes in the dust',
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
      onPointerDown={() => {
        collapseProgressRef.current = 0.1;
        soundEngine.playSpaceLaunch(true);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
