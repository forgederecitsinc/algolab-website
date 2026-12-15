import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type WormholeMode = 'flat' | 'throat';

interface WormholesCanvasProps {
  mode: WormholeMode;
  resetSignal: number;
}

export function WormholesCanvas({ mode, resetSignal }: WormholesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseProgressRef = useRef<number>(0);

  useEffect(() => {
    pulseProgressRef.current = 0;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const speed = mode === 'flat' ? 0.0055 : 0.011;
      pulseProgressRef.current = (pulseProgressRef.current + speed * dt) % 1;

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
      const topSheetY = h * 0.28;
      const botSheetY = h * 0.72;
      const leftX = w * 0.18;
      const rightX = w * 0.82;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Folded 2D Spacetime Sheets (Upper & Lower Regions)
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.20)';
      ctx.lineWidth = 1.4;
      // Upper sheet
      ctx.beginPath();
      ctx.moveTo(leftX, topSheetY);
      ctx.lineTo(rightX, topSheetY);
      // Lower sheet
      ctx.moveTo(leftX, botSheetY);
      ctx.lineTo(rightX, botSheetY);
      // Folded long flat-space curve on the right
      ctx.bezierCurveTo(rightX + 95, botSheetY, rightX + 95, topSheetY, rightX, topSheetY);
      ctx.stroke();

      // 2. Wormhole Throat Tunnel in center
      if (mode === 'throat') {
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - 38, topSheetY);
        ctx.quadraticCurveTo(cx - 14, h * 0.5, cx - 38, botSheetY);
        ctx.moveTo(cx + 38, topSheetY);
        ctx.quadraticCurveTo(cx + 14, h * 0.5, cx + 38, botSheetY);
        ctx.stroke();

        // Throat rings
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
        ctx.beginPath();
        ctx.ellipse(cx, topSheetY, 38, 9, 0, 0, Math.PI * 2);
        ctx.ellipse(cx, botSheetY, 38, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Point A (Top-Left) & Point B (Bottom-Left)
      const ax = w * 0.24;
      const ay = topSheetY;
      const bx = w * 0.24;
      const by = botSheetY;

      for (const [px, py, label] of [
        [ax, ay, 'Point A (Earth)'],
        [bx, by, 'Point B (Distant Galaxy)'],
      ] as [number, number, string][]) {
        ctx.fillStyle = '#e4e4e7';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#a1a1aa';
        ctx.fillText(label, px - 12, py - 12);
      }

      // 4. Photon Traveling Along Selected Path
      const t = pulseProgressRef.current;
      let photonX = ax;
      let photonY = ay;

      if (mode === 'flat') {
        // Long path: A -> rightX along top, around fold, rightX -> B along bottom
        if (t < 0.42) {
          const f = t / 0.42;
          photonX = ax + (rightX - ax) * f;
          photonY = topSheetY;
        } else if (t < 0.58) {
          const f = (t - 0.42) / 0.16;
          const ang = -Math.PI / 2 + f * Math.PI;
          photonX = rightX + Math.cos(ang) * 70;
          photonY = h * 0.5 + Math.sin(ang) * ((botSheetY - topSheetY) * 0.5);
        } else {
          const f = (t - 0.58) / 0.42;
          photonX = rightX - (rightX - bx) * f;
          photonY = botSheetY;
        }
      } else {
        // Wormhole shortcut: A -> throat -> B
        if (t < 0.35) {
          const f = t / 0.35;
          photonX = ax + (cx - ax) * f;
          photonY = topSheetY;
        } else if (t < 0.65) {
          const f = (t - 0.35) / 0.30;
          photonX = cx;
          photonY = topSheetY + (botSheetY - topSheetY) * f;
        } else {
          const f = (t - 0.65) / 0.35;
          photonX = cx - (cx - bx) * f;
          photonY = botSheetY;
        }
      }

      ctx.fillStyle = mode === 'throat' ? '#c4b5fd' : '#7dd3fc';
      ctx.shadowColor = mode === 'throat' ? '#a78bfa' : '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(photonX, photonY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 5. Quiet corner readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === 'throat'
          ? 'Wormhole Throat · Shortcut bridges folded spacetime directly · Click to pulse'
          : 'Flat Spacetime Path · Light must travel the full distance around the fold',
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
        pulseProgressRef.current = 0;
        soundEngine.playSpaceLaunch(true);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
