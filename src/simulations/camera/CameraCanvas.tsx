import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type CameraMode = 'wide' | 'narrow';

interface CameraCanvasProps {
  mode: CameraMode;
  resetSignal: number;
}

export function CameraCanvas({ mode, resetSignal }: CameraCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lensNxRef = useRef<{ target: number; current: number }>({ target: 0.56, current: 0.56 });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    lensNxRef.current.target = 0.56;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const ln = lensNxRef.current;
      ln.current += (ln.target - ln.current) * Math.min(1, 0.22 * dt);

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
      const srcX = w * 0.14;
      const srcY = cy;
      const lensX = ln.current * w;
      const sensorX = w * 0.86;

      // Thin-lens equation: 1/f = 1/do + 1/di
      const focalLen = w * 0.205;
      const dObj = Math.max(40, lensX - srcX);
      const dImg = 1 / Math.max(0.0005, 1 / focalLen - 1 / dObj);
      const focusX = lensX + dImg;

      const apertureHalfH = mode === 'wide' ? 74 : 26;
      const rayOffsets = [-1, -0.5, 0, 0.5, 1];

      // Circle of confusion (blur radius on sensor)
      const blurRatio = Math.abs(sensorX - focusX) / Math.max(1, dImg);
      const blurRadius = Math.min(44, blurRatio * apertureHalfH);
      const isSharp = blurRadius < 5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Light rays from Scene Object -> Lens -> Sensor
      for (const mult of rayOffsets) {
        const ly = cy + mult * apertureHalfH;
        const slope = (cy - ly) / Math.max(1, focusX - lensX);
        const sensorY = ly + slope * (sensorX - lensX);

        ctx.strokeStyle = 'rgba(253, 224, 171, 0.48)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(srcX, srcY);
        ctx.lineTo(lensX, ly);
        ctx.lineTo(sensorX, sensorY);
        ctx.stroke();
      }

      // 2. Scene Light Source (Left)
      ctx.fillStyle = '#fde68a';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(srcX, srcY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Scene Point', srcX, srcY + 26);

      // 3. Glass Convex Lens (Draggable)
      ctx.save();
      ctx.fillStyle = 'rgba(125, 211, 252, 0.14)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(lensX, cy, 14, 92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Aperture blades
      ctx.fillStyle = '#18181b';
      ctx.fillRect(lensX - 4, cy - 94, 8, 94 - apertureHalfH);
      ctx.fillRect(lensX - 4, cy + apertureHalfH, 8, 94 - apertureHalfH);

      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('Lens (drag)', lensX, cy + 114);
      ctx.restore();

      // 4. Pixel Sensor + Live Bokeh/Focus Circle
      ctx.save();
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sensorX, cy - 86);
      ctx.lineTo(sensorX, cy + 86);
      ctx.stroke();

      // Projected spot on sensor
      const spotGlow = ctx.createRadialGradient(
        sensorX,
        cy,
        1,
        sensorX,
        cy,
        Math.max(4, blurRadius + 4),
      );
      spotGlow.addColorStop(0, isSharp ? 'rgba(254, 243, 199, 0.95)' : 'rgba(253, 224, 171, 0.45)');
      spotGlow.addColorStop(1, 'rgba(253, 224, 171, 0)');
      ctx.fillStyle = spotGlow;
      ctx.beginPath();
      ctx.arc(sensorX, cy, Math.max(6, blurRadius + 6), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e4e4e7';
      ctx.fillText('CMOS Sensor', sensorX, cy + 108);
      ctx.restore();

      // 5. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(
        isSharp
          ? `In Focus · ${mode === 'wide' ? 'f/1.4 (shallow bokeh)' : 'f/11 (deep focus)'}`
          : `Out of Focus · Blur radius ${Math.round(blurRadius)} px (${mode === 'wide' ? 'f/1.4' : 'f/11'})`,
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function updateLens(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    lensNxRef.current.target = Math.max(0.32, Math.min(0.72, (e.clientX - rect.left) / rect.width));
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateLens(e);
        soundEngine.playCameraShutter();
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateLens(e);
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ew-resize touch-none"
    />
  );
}
