import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type GpsMode = '3sat' | '4sat';

interface GpsCanvasProps {
  mode: GpsMode;
  resetSignal: number;
}

interface Satellite {
  id: number;
  orbitRx: number;
  orbitRy: number;
  speed: number;
  angle: number;
  color: string;
}

const INITIAL_SATS: Satellite[] = [
  { id: 1, orbitRx: 0.38, orbitRy: 0.34, speed: 0.005, angle: 0.4, color: '#7dd3fc' },
  { id: 2, orbitRx: 0.41, orbitRy: 0.36, speed: 0.0042, angle: 2.3, color: '#34d399' },
  { id: 3, orbitRx: 0.36, orbitRy: 0.39, speed: 0.0048, angle: 4.1, color: '#fbbf24' },
  { id: 4, orbitRx: 0.43, orbitRy: 0.31, speed: 0.0038, angle: 5.4, color: '#c4b5fd' },
];

export function GpsCanvas({ mode, resetSignal }: GpsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const deviceRef = useRef<{ targetNx: number; targetNy: number; nx: number; ny: number }>({
    targetNx: 0.52,
    targetNy: 0.52,
    nx: 0.52,
    ny: 0.52,
  });
  const draggingRef = useRef<boolean>(false);
  const satsRef = useRef<Satellite[]>(INITIAL_SATS.map((s) => ({ ...s })));

  useEffect(() => {
    deviceRef.current = { targetNx: 0.52, targetNy: 0.52, nx: 0.52, ny: 0.52 };
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt;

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

      const dev = deviceRef.current;
      dev.nx += (dev.targetNx - dev.nx) * Math.min(1, 0.24 * dt);
      dev.ny += (dev.targetNy - dev.ny) * Math.min(1, 0.24 * dt);
      const dx = dev.nx * w;
      const dy = dev.ny * h;

      const activeCount = mode === '3sat' ? 3 : 4;
      for (const sat of satsRef.current) {
        sat.angle += sat.speed * dt;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle Earth disc in center
      const earthR = Math.min(w, h) * 0.24;
      const earthGrad = ctx.createRadialGradient(cx, cy, earthR * 0.2, cx, cy, earthR);
      earthGrad.addColorStop(0, 'rgba(39, 39, 42, 0.45)');
      earthGrad.addColorStop(1, 'rgba(24, 24, 27, 0.2)');
      ctx.fillStyle = earthGrad;
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2. Satellites, pulsing range rings, and trilateration circles intersecting at device
      for (let i = 0; i < activeCount; i++) {
        const sat = satsRef.current[i];
        const sx = cx + Math.cos(sat.angle) * (w * sat.orbitRx);
        const sy = cy + Math.sin(sat.angle) * (h * sat.orbitRy);
        const dist = Math.hypot(dx - sx, dy - sy);

        // Trilateration circle centered on satellite passing through device
        ctx.save();
        ctx.strokeStyle = `${sat.color}44`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(sx, sy, dist, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle expanding timing pulse
        const pulseR = ((time * 1.4 + i * 70) % dist) + 8;
        const pulseAlpha = Math.max(0, 1 - pulseR / dist) * 0.25;
        ctx.strokeStyle = sat.color;
        ctx.globalAlpha = pulseAlpha;
        ctx.beginPath();
        ctx.arc(sx, sy, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Satellite node
        ctx.save();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = sat.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = sat.color;
        ctx.textAlign = 'center';
        ctx.fillText(`SAT-${sat.id}`, sx, sy - 13);
        ctx.restore();
      }

      // 3. Draggable Device Marker
      ctx.save();
      ctx.fillStyle = '#f4f4f5';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(dx, dy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Your Device (drag)', dx, dy + 22);
      ctx.restore();

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === '3sat'
          ? '3 Satellites · 2D Position Lock (±15 m clock drift)'
          : '4 Satellites · 3D Lock + Atomic Clock Sync (±1.5 m)',
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dev = deviceRef.current;
    if (Math.hypot(px - dev.nx * rect.width, py - dev.ny * rect.height) <= 36) {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      soundEngine.playClick();
    } else {
      dev.targetNx = Math.max(0.15, Math.min(0.85, px / rect.width));
      dev.targetNy = Math.max(0.18, Math.min(0.82, py / rect.height));
      soundEngine.playPacketPing(0.8);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    deviceRef.current.targetNx = Math.max(0.15, Math.min(0.85, (e.clientX - rect.left) / rect.width));
    deviceRef.current.targetNy = Math.max(0.18, Math.min(0.82, (e.clientY - rect.top) / rect.height));
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (draggingRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      draggingRef.current = false;
    }
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="block h-[420px] sm:h-[500px] w-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
