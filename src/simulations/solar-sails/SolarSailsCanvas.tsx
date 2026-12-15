import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type SailMode = 'outward' | 'inward';

interface SolarSailsCanvasProps {
  mode: SailMode;
  resetSignal: number;
}

export function SolarSailsCanvas({ mode, resetSignal }: SolarSailsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shipRef = useRef({
    x: 0,
    y: -125,
    vx: 1.85,
    vy: 0,
    trail: [] as { x: number; y: number }[],
    sailTilt: 0.45,
  });

  useEffect(() => {
    shipRef.current = {
      x: 0,
      y: -125,
      vx: 1.85,
      vy: 0,
      trail: [],
      sailTilt: mode === 'outward' ? 0.55 : -0.55,
    };
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt;

      const s = shipRef.current;
      const gm = 420;
      const r = Math.max(45, Math.hypot(s.x, s.y));

      // Gravity toward Sun
      const gx = (-gm * s.x) / (r * r * r);
      const gy = (-gm * s.y) / (r * r * r);

      // Photon radiation pressure pushes normal to the reflective sail
      const radX = s.x / r;
      const radY = s.y / r;
      const tanX = -radY;
      const tanY = radX;
      const sailPush = (180 / (r * r)) * 0.25;
      const tangentPush = (mode === 'outward' ? 1 : -1) * Math.abs(Math.sin(s.sailTilt)) * sailPush;

      s.vx += (gx + radX * sailPush * 0.4 + tanX * tangentPush) * dt;
      s.vy += (gy + radY * sailPush * 0.4 + tanY * tangentPush) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (r < 34 || r > 260) {
        s.x = 0;
        s.y = -125;
        s.vx = 1.85;
        s.vy = 0;
        s.trail = [];
      } else {
        const last = s.trail[s.trail.length - 1];
        if (!last || Math.hypot(s.x - last.x, s.y - last.y) > 3) {
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 160) s.trail.shift();
        }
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

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Outward sunlight photon waves
      for (let i = 0; i < 6; i++) {
        const pr = ((time * 1.4 + i * 44) % 260) + 18;
        const alpha = Math.max(0, 1 - pr / 260) * 0.16;
        ctx.strokeStyle = `rgba(253, 224, 171, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, pr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Central Sun
      const sunGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
      sunGlow.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
      sunGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.3)');
      sunGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();

      // 3. Spacecraft Trail
      if (s.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < s.trail.length; i++) {
          ctx.strokeStyle = mode === 'outward' ? '#34d399' : '#7dd3fc';
          ctx.globalAlpha = (i / s.trail.length) * 0.78;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx + s.trail[i - 1].x, cy + s.trail[i - 1].y);
          ctx.lineTo(cx + s.trail[i].x, cy + s.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Reflective Solar Sail angled relative to sunlight
      const sx = cx + s.x;
      const sy = cy + s.y;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.atan2(s.y, s.x) + s.sailTilt);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 16);
      ctx.stroke();

      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.arc(4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. Quiet corner readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === 'outward'
          ? 'Sail angled forward · Reflected photons add orbital speed to climb outward'
          : 'Sail angled backward · Reflected photons brake orbit to spiral inward',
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
        shipRef.current.x = 0;
        shipRef.current.y = -125;
        shipRef.current.vx = 1.85;
        shipRef.current.vy = 0;
        shipRef.current.trail = [];
        soundEngine.playSpaceLaunch(true);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
