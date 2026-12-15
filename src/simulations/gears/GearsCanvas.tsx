import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type GearMode = 'speed' | 'torque';

interface GearsCanvasProps {
  mode: GearMode;
  resetSignal: number;
}

function drawGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  teeth: number,
  modulePx: number,
  angle: number,
  color: string,
) {
  const pitchR = (teeth * modulePx) / 2;
  const outerR = pitchR + modulePx * 0.45;
  const innerR = pitchR - modulePx * 0.55;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.fillStyle = 'rgba(24, 24, 27, 0.7)';
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const step = (Math.PI * 2) / teeth;
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.48;
    const a3 = a0 + step * 0.70;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spokes & hub
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (innerR - 6), Math.sin(a) * (innerR - 6));
    ctx.stroke();
  }
  ctx.fillStyle = '#e4e4e7';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function GearsCanvas({ mode, resetSignal }: GearsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drivenTeethRef = useRef<{ target: number; current: number }>({ target: 28, current: 28 });

  useEffect(() => {
    drivenTeethRef.current.target = mode === 'speed' ? 12 : 30;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let driverAngle = 0;
    let drivenAngle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const dtTeeth = drivenTeethRef.current;
      dtTeeth.current += (dtTeeth.target - dtTeeth.current) * Math.min(1, 0.2 * dt);

      const driverTeeth = 18;
      const drivenTeeth = Math.round(dtTeeth.current);
      const ratio = driverTeeth / drivenTeeth;
      const driverSpeed = 0.032;

      driverAngle += driverSpeed * dt;
      drivenAngle -= driverSpeed * ratio * dt;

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
      const cy = h * 0.5;
      const modulePx = 7.2;
      const r1 = (driverTeeth * modulePx) / 2;
      const r2 = (drivenTeeth * modulePx) / 2;
      const totalSpan = r1 + r2;
      const x1 = w * 0.5 - totalSpan * 0.35;
      const x2 = x1 + totalSpan;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      drawGear(ctx, x1, cy, driverTeeth, modulePx, driverAngle, '#7dd3fc');
      drawGear(ctx, x2, cy, drivenTeeth, modulePx, drivenAngle + Math.PI / drivenTeeth, '#34d399');

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`Input (${driverTeeth}T · 1.0x RPM)`, x1, cy + r1 + 28);
      ctx.fillStyle = '#34d399';
      ctx.fillText(
        `Output (${drivenTeeth}T · ${ratio.toFixed(2)}x RPM · ${(1 / ratio).toFixed(2)}x Torque)`,
        x2,
        cy + r2 + 28,
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText('Drag horizontally to resize output gear (10T–36T)', 16, h - 16);

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        if (e.buttons === 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        drivenTeethRef.current.target = Math.round(10 + nx * 26);
      }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const nextTeeth = Math.round(10 + nx * 26);
        drivenTeethRef.current.target = nextTeeth;
        soundEngine.playGearMesh(18 / nextTeeth);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ew-resize touch-none"
    />
  );
}
