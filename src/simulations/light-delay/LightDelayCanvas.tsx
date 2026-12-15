import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type LightDelayMode = 'moon' | 'mars';

interface LightDelayCanvasProps {
  mode: LightDelayMode;
  resetSignal: number;
}

export function LightDelayCanvas({ mode, resetSignal }: LightDelayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseRef = useRef<{ progress: number; direction: 1 | -1; active: boolean }>({
    progress: 0,
    direction: 1,
    active: true,
  });

  useEffect(() => {
    pulseRef.current = { progress: 0, direction: 1, active: true };
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const p = pulseRef.current;
      if (p.active) {
        // Moon takes ~1.3s at real speed; Mars is scaled to ~6s so you feel the huge gap
        const rate = mode === 'moon' ? 0.012 : 0.0028;
        p.progress += rate * p.direction * dt;
        if (p.progress >= 1) {
          p.progress = 1;
          p.direction = -1;
          soundEngine.playPacketPing(0.8);
        } else if (p.progress <= 0) {
          p.progress = 0;
          p.direction = 1;
          soundEngine.playPacketPing(0.5);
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
      const cy = h * 0.5;
      const earthX = w * 0.16;
      const targetX = w * 0.84;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Signal Track
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(earthX, cy);
      ctx.lineTo(targetX, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Earth (Left) & Moon/Mars (Right)
      ctx.fillStyle = '#0c192c';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(earthX, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = mode === 'moon' ? '#e4e4e7' : '#ea580c';
      ctx.strokeStyle = mode === 'moon' ? '#a1a1aa' : '#fdba74';
      ctx.beginPath();
      ctx.arc(targetX, cy, mode === 'moon' ? 11 : 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e4e4e7';
      ctx.fillText('Earth', earthX, cy + 40);
      ctx.fillText(mode === 'moon' ? 'Moon (384,400 km)' : 'Mars (225M km avg)', targetX, cy + 40);

      // 3. Traveling Light / Radio Pulse at c
      const px = earthX + (targetX - earthX) * p.progress;
      const tailX = Math.max(earthX, Math.min(targetX, px - p.direction * 36));
      const grad = ctx.createLinearGradient(tailX, cy, px, cy);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, '#fde68a');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, cy);
      ctx.lineTo(px, cy);
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Quiet corner readout
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === 'moon'
          ? 'One-way light time: 1.28 seconds · Round-trip conversation delay: ~2.6s'
          : 'One-way light time: ~12.5 minutes · Round-trip delay: ~25 minutes · Click to resend',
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
        pulseRef.current = { progress: 0, direction: 1, active: true };
        soundEngine.playSpaceLaunch(true);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
