import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type FiberMode = 'single' | 'stream';

interface FiberOpticsCanvasProps {
  mode: FiberMode;
  resetSignal: number;
}

export function FiberOpticsCanvas({ mode, resetSignal }: FiberOpticsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetAngleRef = useRef<number>(0.36); // radians relative to fiber axis
  const angleRef = useRef<number>(0.36);
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    targetAngleRef.current = 0.36;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.035;

      angleRef.current += (targetAngleRef.current - angleRef.current) * Math.min(1, 0.2 * dt);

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
      const coreHalfH = 56;
      const cladHalfH = 88;
      const startX = w * 0.12;
      const endX = w * 0.90;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Cladding & High-Index Glass Core
      ctx.fillStyle = 'rgba(39, 39, 42, 0.30)';
      ctx.fillRect(startX, cy - cladHalfH, endX - startX, cladHalfH * 2);

      ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(startX, cy - coreHalfH, endX - startX, coreHalfH * 2);
      ctx.beginPath();
      ctx.moveTo(startX, cy - coreHalfH);
      ctx.lineTo(endX, cy - coreHalfH);
      ctx.moveTo(startX, cy + coreHalfH);
      ctx.lineTo(endX, cy + coreHalfH);
      ctx.stroke();

      // Labels
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#71717a';
      ctx.fillText('Cladding (n = 1.44)', startX + 8, cy - cladHalfH + 16);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('Glass Core (n = 1.48)', startX + 8, cy - coreHalfH + 16);

      // 2. Ray Trace with Total Internal Reflection
      const theta = angleRef.current; // angle from horizontal
      const criticalAngleFromAxis = 0.62; // ~35.5 deg from axis
      const isTir = Math.abs(theta) <= criticalAngleFromAxis;

      const points: { x: number; y: number }[] = [{ x: startX, y: cy }];
      let curX = startX;
      let curY = cy;
      let dirX = Math.cos(theta);
      let dirY = Math.sin(theta);

      if (Math.abs(dirY) < 0.01) {
        points.push({ x: endX, y: cy });
      } else {
        for (let bounce = 0; bounce < 18; bounce++) {
          const targetY = dirY > 0 ? cy + coreHalfH : cy - coreHalfH;
          const tHit = (targetY - curY) / dirY;
          const nextX = curX + dirX * tHit;

          if (nextX >= endX) {
            const tEnd = (endX - curX) / dirX;
            points.push({ x: endX, y: curY + dirY * tEnd });
            break;
          }

          points.push({ x: nextX, y: targetY });
          curX = nextX;
          curY = targetY;

          if (!isTir) {
            // Refracts & leaks out into cladding!
            const leakX = curX + dirX * 95;
            const leakY = curY + dirY * 140;
            points.push({ x: leakX, y: leakY });
            break;
          }

          dirY = -dirY; // Reflect cleanly inside the core
        }
      }

      // Draw glowing laser path
      ctx.save();
      ctx.strokeStyle = isTir ? 'rgba(125, 211, 252, 0.85)' : 'rgba(251, 113, 133, 0.8)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = isTir ? '#38bdf8' : '#fb7185';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        if (i === 0) ctx.moveTo(points[i].x, points[i].y);
        else ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.restore();

      // Animate light pulses along the path
      if (points.length >= 2) {
        let totalLen = 0;
        const segLens: number[] = [];
        for (let i = 1; i < points.length; i++) {
          const l = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
          segLens.push(l);
          totalLen += l;
        }

        const pulseCount = mode === 'single' ? 1 : 6;
        for (let p = 0; p < pulseCount; p++) {
          const distAlong = (((time * 180 + (p * totalLen) / pulseCount) % totalLen) + totalLen) % totalLen;
          let acc = 0;
          for (let i = 0; i < segLens.length; i++) {
            if (acc + segLens[i] >= distAlong) {
              const frac = (distAlong - acc) / Math.max(1, segLens[i]);
              const px = points[i].x + (points[i + 1].x - points[i].x) * frac;
              const py = points[i].y + (points[i + 1].y - points[i].y) * frac;
              ctx.fillStyle = isTir ? '#e0f2fe' : '#fda4af';
              ctx.shadowColor = isTir ? '#38bdf8' : '#fb7185';
              ctx.shadowBlur = 12;
              ctx.beginPath();
              ctx.arc(px, py, 3.6, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0;
              break;
            }
            acc += segLens[i];
          }
        }
      }

      // Laser emitter node
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = isTir ? '#7dd3fc' : '#fb7185';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(startX, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Quiet corner status
      const deg = Math.round(Math.abs((theta * 180) / Math.PI));
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        isTir
          ? `Entry Angle: ${deg}° · Total Internal Reflection (100% trapped in core)`
          : `Entry Angle: ${deg}° · Past critical angle! Light leaks into cladding`,
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function updateAngle(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = Math.max(40, e.clientX - rect.left - rect.width * 0.12);
    const dy = e.clientY - rect.top - rect.height * 0.5;
    targetAngleRef.current = Math.max(-0.95, Math.min(0.95, Math.atan2(dy, dx)));
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateAngle(e);
        soundEngine.playSpaceLaunch(Math.abs(targetAngleRef.current) <= 0.62);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateAngle(e);
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
