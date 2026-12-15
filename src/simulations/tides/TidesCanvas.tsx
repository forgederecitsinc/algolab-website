import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type TidesMode = 'moon' | 'sun';

interface TidesCanvasProps {
  mode: TidesMode;
  resetSignal: number;
}

export function TidesCanvas({ mode, resetSignal }: TidesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moonRef = useRef<{ targetAngle: number; targetDist: number; angle: number; dist: number }>({
    targetAngle: 0,
    targetDist: 160,
    angle: 0,
    dist: 160,
  });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    moonRef.current = { targetAngle: 0, targetDist: 160, angle: 0, dist: 160 };
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const m = moonRef.current;
      m.angle += (m.targetAngle - m.angle) * Math.min(1, 0.22 * dt);
      m.dist += (m.targetDist - m.dist) * Math.min(1, 0.22 * dt);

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

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Optional Sun direction indicator on far left
      if (mode === 'sun') {
        const sunGlow = ctx.createRadialGradient(24, cy, 4, 24, cy, 90);
        sunGlow.addColorStop(0, 'rgba(254, 243, 199, 0.65)');
        sunGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.16)');
        sunGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(24, cy, 90, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fde68a';
        ctx.fillText('← Sun Gravity', 16, cy - 28);
      }

      // 2. Fluid Ocean Tidal Shell (bulges on BOTH sides toward & away from Moon + optional Sun)
      const earthR = 46;
      const moonStrength = Math.min(26, (26000 / (m.dist * m.dist)) * 18);
      const sunStrength = mode === 'sun' ? 9 : 0;

      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.06) {
        const moonBulge = Math.cos(2 * (a - m.angle)) * moonStrength;
        const sunBulge = Math.cos(2 * (a - Math.PI)) * sunStrength;
        const r = earthR + 10 + moonBulge + sunBulge;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 3. Solid Earth Core
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Earth', cx, cy + 4);

      // 4. Draggable Moon
      const mx = cx + Math.cos(m.angle) * m.dist;
      const my = cy + Math.sin(m.angle) * m.dist;

      ctx.strokeStyle = 'rgba(161, 161, 170, 0.12)';
      ctx.beginPath();
      ctx.arc(cx, cy, m.dist, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e4e4e7';
      ctx.shadowColor = '#f4f4f5';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#e4e4e7';
      ctx.fillText('Moon (drag)', mx, my + 26);

      // 5. Quiet corner Spring/Neap readout
      const alignment = Math.abs(Math.cos(m.angle));
      const tideType =
        mode === 'sun'
          ? alignment > 0.7
            ? 'Spring Tide (Sun + Moon aligned · Maximum bulge)'
            : alignment < 0.35
              ? 'Neap Tide (90° apart · Minimal bulge)'
              : 'Intermediate Tide'
          : 'Dual Tidal Bulge · Gravity pulls near water & inertia flings far water';

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(tideType, 16, h - 16);

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function updateMoon(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width * 0.5;
    const dy = e.clientY - rect.top - rect.height * 0.5;
    moonRef.current.targetAngle = Math.atan2(dy, dx);
    moonRef.current.targetDist = Math.max(95, Math.min(210, Math.hypot(dx, dy)));
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateMoon(e);
        soundEngine.playClick();
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateMoon(e);
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
