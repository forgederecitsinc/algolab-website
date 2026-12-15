import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type SlingshotMode = 'trailing' | 'leading';

interface GravityAssistCanvasProps {
  mode: SlingshotMode;
  resetSignal: number;
}

export function GravityAssistCanvas({ mode, resetSignal }: GravityAssistCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({
    planetX: -240,
    planetY: 0,
    planetVx: 1.35,
    probeX: -120,
    probeY: 170,
    probeVx: 0.4,
    probeVy: -1.7,
    trail: [] as { x: number; y: number }[],
    initialSpeed: 1.75,
  });

  useEffect(() => {
    // Trailing passes BEHIND the moving planet to gain speed; Leading passes IN FRONT to brake
    const isTrailing = mode === 'trailing';
    simRef.current = {
      planetX: -240,
      planetY: 0,
      planetVx: 1.35,
      probeX: isTrailing ? -150 : -55,
      probeY: 170,
      probeVx: isTrailing ? 0.35 : 0.25,
      probeVy: -1.7,
      trail: [],
      initialSpeed: isTrailing ? Math.hypot(0.35, -1.7) : Math.hypot(0.25, -1.7),
    };
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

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
      const s = simRef.current;

      // Advance planet & probe
      const substeps = 2;
      const hStep = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        s.planetX += s.planetVx * hStep;
        const dx = s.planetX - s.probeX;
        const dy = s.planetY - s.probeY;
        const r2 = Math.max(480, dx * dx + dy * dy);
        const r = Math.sqrt(r2);
        const gm = 380;
        s.probeVx += ((gm * dx) / (r2 * r)) * hStep;
        s.probeVy += ((gm * dy) / (r2 * r)) * hStep;
        s.probeX += s.probeVx * hStep;
        s.probeY += s.probeVy * hStep;
      }

      const last = s.trail[s.trail.length - 1];
      if (!last || Math.hypot(s.probeX - last.x, s.probeY - last.y) > 3) {
        s.trail.push({ x: s.probeX, y: s.probeY });
        if (s.trail.length > 160) s.trail.shift();
      }

      // Auto-loop when planet exits right side
      if (s.planetX > cx + 80 || s.probeY < -cy - 80 || s.probeY > cy + 80) {
        const isTrailing = mode === 'trailing';
        s.planetX = -240;
        s.probeX = isTrailing ? -150 : -55;
        s.probeY = 170;
        s.probeVx = isTrailing ? 0.35 : 0.25;
        s.probeVy = -1.7;
        s.trail = [];
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Planet track
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Planet (Jupiter-like)
      const px = cx + s.planetX;
      const py = cy + s.planetY;
      const pGlow = ctx.createRadialGradient(px, py, 8, px, py, 48);
      pGlow.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
      pGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(px, py, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText('Planet →', px, py + 32);

      // 3. Probe trail & body
      if (s.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < s.trail.length; i++) {
          const t = i / s.trail.length;
          ctx.strokeStyle = mode === 'trailing' ? '#34d399' : '#fb7185';
          ctx.globalAlpha = t * 0.8;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + s.trail[i - 1].x, cy + s.trail[i - 1].y);
          ctx.lineTo(cx + s.trail[i].x, cy + s.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      const prx = cx + s.probeX;
      const pry = cy + s.probeY;
      ctx.fillStyle = '#f4f4f5';
      ctx.shadowColor = mode === 'trailing' ? '#34d399' : '#fb7185';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(prx, pry, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 4. Quiet corner telemetry
      const currSpeed = Math.hypot(s.probeVx, s.probeVy);
      const deltaPct = Math.round(((currSpeed - s.initialSpeed) / s.initialSpeed) * 100);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(
        `Probe Speed: ${currSpeed.toFixed(2)} (${deltaPct >= 0 ? `+${deltaPct}` : deltaPct}% vs entry · 0 fuel used)`,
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
        soundEngine.playSpaceLaunch(false);
        const isTrailing = mode === 'trailing';
        simRef.current.planetX = -240;
        simRef.current.probeX = isTrailing ? -150 : -55;
        simRef.current.probeY = 170;
        simRef.current.probeVx = isTrailing ? 0.35 : 0.25;
        simRef.current.probeVy = -1.7;
        simRef.current.trail = [];
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
