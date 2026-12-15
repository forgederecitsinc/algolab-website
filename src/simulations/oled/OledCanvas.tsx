import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type OledMode = 'zoomed' | 'full';

interface OledCanvasProps {
  mode: OledMode;
  resetSignal: number;
}

const COLS = 20;
const ROWS = 11;

function createInitialPixels(): number[][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 0));
}

export function OledCanvas({ mode, resetSignal }: OledCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pixelsRef = useRef<number[][]>(createInitialPixels());
  const cursorRef = useRef<{ nx: number; ny: number; active: boolean }>({
    nx: 0.5,
    ny: 0.5,
    active: false,
  });

  useEffect(() => {
    const grid = createInitialPixels();
    // Seed a gentle glowing arc across the middle on load
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const dx = (c - COLS / 2) / 4.5;
        const dy = (r - ROWS / 2) / 2.6;
        const d = Math.hypot(dx, dy);
        grid[r][c] = Math.max(0, Math.min(1, 1.15 - d));
      }
    }
    pixelsRef.current = grid;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.025;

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
      const padX = w * 0.08;
      const padY = h * 0.14;
      const cellW = (w - padX * 2) / COLS;
      const cellH = (h - padY * 2) / ROWS;

      // Gently paint under cursor + slow decay
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          let val = pixelsRef.current[r][c] * Math.pow(0.994, dt);
          if (cursorRef.current.active) {
            const cx = padX + (c + 0.5) * cellW;
            const cy = padY + (r + 0.5) * cellH;
            const dist = Math.hypot(cx - cursorRef.current.nx * w, cy - cursorRef.current.ny * h);
            const brush = Math.exp(-(dist * dist) / (2 * 64 * 64));
            val = Math.max(val, brush);
          }
          pixelsRef.current[r][c] = val;
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      // True OLED black background (0 nits)
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      let litCount = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const intensity = pixelsRef.current[r][c];
          if (intensity > 0.04) litCount++;
          const x = padX + c * cellW;
          const y = padY + r * cellH;

          // Smooth rainbow/warm color shift across position + time
          const hue = (c / COLS) * 1.4 + (r / ROWS) * 0.8 + time;
          const rVal = (0.5 + 0.5 * Math.sin(hue)) * intensity;
          const gVal = (0.5 + 0.5 * Math.sin(hue + 2.1)) * intensity;
          const bVal = (0.5 + 0.5 * Math.sin(hue + 4.2)) * intensity;

          if (mode === 'zoomed') {
            const gap = 3;
            const subW = Math.max(2, (cellW - gap * 4) / 3);
            const subH = Math.max(4, cellH - gap * 2);
            const sy = y + gap;

            // Unlit diodes stay completely off (true black)
            const drawSub = (sx: number, rgb: string, level: number) => {
              if (level < 0.02) {
                ctx.fillStyle = 'rgba(39, 39, 42, 0.25)';
                ctx.beginPath();
                ctx.roundRect(sx, sy, subW, subH, 2);
                ctx.fill();
                return;
              }
              ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, level)})`;
              ctx.shadowColor = `rgba(${rgb}, ${level * 0.8})`;
              ctx.shadowBlur = 8 * level;
              ctx.beginPath();
              ctx.roundRect(sx, sy, subW, subH, 2);
              ctx.fill();
              ctx.shadowBlur = 0;
            };

            drawSub(x + gap, '248, 113, 113', rVal);
            drawSub(x + gap * 2 + subW, '74, 222, 128', gVal);
            drawSub(x + gap * 3 + subW * 2, '96, 165, 250', bVal);
          } else {
            if (intensity < 0.02) continue;
            const rr = Math.round(rVal * 255);
            const gg = Math.round(gVal * 255);
            const bb = Math.round(bVal * 255);
            ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${Math.min(1, intensity)})`;
            ctx.shadowColor = `rgb(${rr}, ${gg}, ${bb})`;
            ctx.shadowBlur = 14 * intensity;
            ctx.beginPath();
            ctx.roundRect(x + 1, y + 1, cellW - 2, cellH - 2, 4);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.72)';
      const offCount = ROWS * COLS - litCount;
      ctx.fillText(
        `${litCount} diodes lit · ${offCount} true-black pixels completely off (0 nits)`,
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function updateCursor(e: React.PointerEvent<HTMLCanvasElement>, active: boolean) {
    const rect = e.currentTarget.getBoundingClientRect();
    cursorRef.current = {
      nx: (e.clientX - rect.left) / rect.width,
      ny: (e.clientY - rect.top) / rect.height,
      active,
    };
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => updateCursor(e, true)}
      onPointerDown={(e) => {
        updateCursor(e, true);
        soundEngine.playClick();
      }}
      onPointerLeave={() => {
        cursorRef.current.active = false;
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
