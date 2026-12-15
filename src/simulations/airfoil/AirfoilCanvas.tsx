import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type AirfoilMode = 'streamlines' | 'pressure';

interface AirfoilCanvasProps {
  mode: AirfoilMode;
  resetSignal: number;
}

export function AirfoilCanvas({ mode, resetSignal }: AirfoilCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aoaRef = useRef<{ target: number; current: number }>({ target: 0.14, current: 0.14 });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    aoaRef.current.target = 0.14;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.06;

      const a = aoaRef.current;
      a.current += (a.target - a.current) * Math.min(1, 0.2 * dt);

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
      const deg = (a.current * 180) / Math.PI;
      const isStalled = Math.abs(deg) > 16;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Optional Pressure Field Glow (low pressure blue above wing, high pressure amber below)
      if (mode === 'pressure') {
        const liftStrength = Math.min(1, Math.abs(deg) / 16) * (isStalled ? 0.35 : 1);
        const topGlow = ctx.createRadialGradient(cx, cy - 40, 8, cx, cy - 40, 140);
        topGlow.addColorStop(0, `rgba(56, 189, 248, ${0.26 * liftStrength})`);
        topGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = topGlow;
        ctx.beginPath();
        ctx.arc(cx, cy - 40, 140, 0, Math.PI * 2);
        ctx.fill();

        const botGlow = ctx.createRadialGradient(cx, cy + 45, 8, cx, cy + 45, 130);
        botGlow.addColorStop(0, `rgba(251, 191, 36, ${0.22 * liftStrength})`);
        botGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = botGlow;
        ctx.beginPath();
        ctx.arc(cx, cy + 45, 130, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth Airflow Streamlines
      const lines = 15;
      for (let i = 0; i < lines; i++) {
        const yBase = (i / (lines - 1) - 0.5) * (h * 0.72);
        const distFromWing = Math.abs(yBase);
        const influence = Math.exp(-(distFromWing * distFromWing) / (2 * 85 * 85));

        ctx.save();
        ctx.strokeStyle =
          isStalled && yBase < 20 && yBase > -75
            ? 'rgba(251, 113, 133, 0.45)'
            : 'rgba(125, 211, 252, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();

        for (let x = 0; x <= w; x += 10) {
          const dx = x - cx;
          const wake = dx > 0 ? Math.exp(-dx / 220) : Math.exp(-(dx * dx) / (2 * 110 * 110));
          let y = cy + yBase;

          // Deflect streamlines smoothly around the wing + downwash behind trailing edge
          const sign = yBase >= 0 ? 1 : -1;
          y += sign * influence * wake * 34;
          if (dx > -40) {
            y += a.current * 45 * influence * Math.min(1, (dx + 40) / 140);
          }
          // Stall turbulence behind upper surface
          if (isStalled && dx > -10 && yBase < 15 && yBase > -85) {
            y += Math.sin(dx * 0.06 - time * 3.5 + i) * 14 * Math.min(1, (dx + 10) / 90);
          }

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Flowing air tracer dot
        const px = ((time * 95 + i * 53) % w + w) % w;
        const pdx = px - cx;
        const pwake = pdx > 0 ? Math.exp(-pdx / 220) : Math.exp(-(pdx * pdx) / (2 * 110 * 110));
        let py = cy + yBase + (yBase >= 0 ? 1 : -1) * influence * pwake * 34;
        if (pdx > -40) py += a.current * 45 * influence * Math.min(1, (pdx + 40) / 140);
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Wing Airfoil Cross-Section
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-a.current);
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = isStalled ? '#fb7185' : '#e4e4e7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-78, 4);
      ctx.bezierCurveTo(-78, -26, -15, -24, 82, 2);
      ctx.bezierCurveTo(10, 12, -55, 14, -78, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 4. Quiet corner readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        isStalled
          ? `Angle of Attack: ${deg.toFixed(1)}° · STALL! Flow separated into vortices`
          : `Angle of Attack: ${deg.toFixed(1)}° · Smooth Lift · Drag vertically to tilt wing`,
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
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        const deg = (aoaRef.current.current * 180) / Math.PI;
        soundEngine.playAirfoilFlow(Math.abs(deg) > 16);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = 0.5 - (e.clientY - rect.top) / rect.height;
        aoaRef.current.target = Math.max(-0.22, Math.min(0.42, ny * 0.9));
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ns-resize touch-none"
    />
  );
}
