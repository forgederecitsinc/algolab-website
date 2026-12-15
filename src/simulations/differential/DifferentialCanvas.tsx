import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type DifferentialMode = 'straight' | 'cornering';

interface DifferentialCanvasProps {
  mode: DifferentialMode;
  resetSignal: number;
}

export function DifferentialCanvas({ mode, resetSignal }: DifferentialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const steerRef = useRef<{ target: number; current: number }>({ target: 0.45, current: 0.45 });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    steerRef.current.target = mode === 'straight' ? 0 : 0.65;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let leftAngle = 0;
    let rightAngle = 0;
    let spiderAngle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const st = steerRef.current;
      st.current += (st.target - st.current) * Math.min(1, 0.2 * dt);

      const baseSpeed = 0.055;
      const diff = st.current * 0.038;
      const leftSpeed = baseSpeed - diff;
      const rightSpeed = baseSpeed + diff;

      leftAngle += leftSpeed * dt;
      rightAngle += rightSpeed * dt;
      spiderAngle += (rightSpeed - leftSpeed) * 1.4 * dt;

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
      const cy = h * 0.52;
      const leftX = w * 0.22;
      const rightX = w * 0.78;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Driveshaft from Engine (top) -> Ring Gear
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 115);
      ctx.lineTo(cx, cy - 38);
      ctx.stroke();

      // Left & Right Axles
      ctx.beginPath();
      ctx.moveTo(leftX, cy);
      ctx.lineTo(cx - 34, cy);
      ctx.moveTo(cx + 34, cy);
      ctx.lineTo(rightX, cy);
      ctx.stroke();

      // 2. Differential Carrier & Spider Gears (center)
      ctx.fillStyle = 'rgba(24, 24, 27, 0.8)';
      ctx.strokeStyle = Math.abs(st.current) > 0.05 ? '#fbbf24' : '#71717a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(cx - 40, cy - 40, 80, 80, 14);
      ctx.fill();
      ctx.stroke();

      // Spider gear spinning proportional to wheel speed difference
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(spiderAngle);
      ctx.strokeStyle = Math.abs(st.current) > 0.05 ? '#fbbf24' : '#a1a1aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();

      // 3. Left & Right Wheels with rotating spoke markers
      const drawWheel = (wx: number, ang: number, color: string, label: string, spd: number) => {
        ctx.save();
        ctx.translate(wx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 2;
        for (let s = 0; s < 4; s++) {
          const a = (s / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
          ctx.stroke();
        }
        ctx.restore();

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(`${label} (${(spd / baseSpeed).toFixed(2)}x)`, wx, cy + 70);
      };

      drawWheel(leftX, leftAngle, '#7dd3fc', 'Left Wheel', leftSpeed);
      drawWheel(rightX, rightAngle, '#34d399', 'Right Wheel', rightSpeed);

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Spider Gears', cx, cy + 60);

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(
        Math.abs(st.current) < 0.05
          ? 'Driving Straight · Spider gears locked relative to carrier · Drag left/right to steer'
          : 'Cornering · Spider gears spin to let outer wheel travel faster without skidding',
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        soundEngine.playGearMesh(1 + Math.abs(steerRef.current.current));
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        steerRef.current.target = Math.max(-0.85, Math.min(0.85, nx));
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
