import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type BatteryMode = 'charge' | 'use';

interface BatteryCanvasProps {
  mode: BatteryMode;
  resetSignal: number;
}

interface Ion {
  nx: number;
  ny: number;
  speed: number;
  phase: number;
}

const INITIAL_IONS: Ion[] = Array.from({ length: 28 }, (_, i) => ({
  nx: 0.25 + ((i * 0.13) % 0.5),
  ny: 0.24 + ((i * 0.19) % 0.52),
  speed: 0.0014 + (i % 5) * 0.0003,
  phase: i * 0.7,
}));

export function BatteryCanvas({ mode, resetSignal }: BatteryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ionsRef = useRef<Ion[]>(INITIAL_IONS.map((ion) => ({ ...ion })));
  const chargeLevelRef = useRef<number>(0.55);
  const electronsRef = useRef<number[]>([0.1, 0.35, 0.6, 0.85]);

  useEffect(() => {
    ionsRef.current = INITIAL_IONS.map((ion) => ({ ...ion }));
    chargeLevelRef.current = 0.55;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.04;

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

      const dir = mode === 'charge' ? -1 : 1; // charge: cathode -> anode (left); use: anode -> cathode (right)
      chargeLevelRef.current = Math.max(
        0.08,
        Math.min(0.98, chargeLevelRef.current + (mode === 'charge' ? 0.0008 : -0.0008) * dt),
      );

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cellLeft = w * 0.16;
      const cellRight = w * 0.84;
      const cellTop = h * 0.28;
      const cellBot = h * 0.82;
      const cellW = cellRight - cellLeft;
      const cellH = cellBot - cellTop;

      // 1. Outer Circuit Wire (top loop)
      const circuitY = h * 0.13;
      const anodeX = cellLeft + cellW * 0.12;
      const cathodeX = cellRight - cellW * 0.12;

      ctx.save();
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(anodeX, cellTop);
      ctx.lineTo(anodeX, circuitY);
      ctx.lineTo(cathodeX, circuitY);
      ctx.lineTo(cathodeX, cellTop);
      ctx.stroke();

      // Load / Charger badge on top wire
      const midX = (anodeX + cathodeX) * 0.5;
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = mode === 'charge' ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(midX - 54, circuitY - 15, 108, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = mode === 'charge' ? '#34d399' : '#fbbf24';
      ctx.textAlign = 'center';
      ctx.fillText(mode === 'charge' ? 'Charger (In)' : 'Device Load', midX, circuitY + 4);
      ctx.restore();

      // Flowing electrons (e-) in outer circuit
      const eColor = mode === 'charge' ? '#34d399' : '#fbbf24';
      for (let i = 0; i < electronsRef.current.length; i++) {
        electronsRef.current[i] = (electronsRef.current[i] + 0.0045 * dt + 1) % 1;
        const p = mode === 'charge' ? 1 - electronsRef.current[i] : electronsRef.current[i];
        const ex = anodeX + (cathodeX - anodeX) * p;
        ctx.fillStyle = eColor;
        ctx.shadowColor = eColor;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ex, circuitY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 2. Battery Cell Housing + Electrolyte + Separator
      ctx.save();
      ctx.fillStyle = 'rgba(24, 24, 27, 0.55)';
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cellLeft, cellTop, cellW, cellH, 12);
      ctx.fill();
      ctx.stroke();

      // Porous Separator in the center
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.25)';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, cellTop + 8);
      ctx.lineTo(w * 0.5, cellBot - 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Graphite Anode (Left)
      ctx.fillStyle = 'rgba(63, 63, 70, 0.65)';
      ctx.beginPath();
      ctx.roundRect(cellLeft + 10, cellTop + 10, cellW * 0.18, cellH - 20, 8);
      ctx.fill();

      // Metal-Oxide Cathode (Right)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.roundRect(cellRight - 10 - cellW * 0.18, cellTop + 10, cellW * 0.18, cellH - 20, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Anode (-)', cellLeft + 10 + cellW * 0.09, cellBot + 22);
      ctx.fillText('Cathode (+)', cellRight - 10 - cellW * 0.09, cellBot + 22);
      ctx.fillStyle = '#71717a';
      ctx.fillText('Separator', w * 0.5, cellBot + 22);
      ctx.restore();

      // 3. Drifting Lithium Ions (Li+)
      for (const ion of ionsRef.current) {
        ion.nx += dir * ion.speed * dt;
        if (ion.nx > 0.80) ion.nx = 0.20;
        if (ion.nx < 0.20) ion.nx = 0.80;

        const ix = ion.nx * w;
        const iy = ion.ny * h + Math.sin(time + ion.phase) * 5;

        ctx.fillStyle = '#7dd3fc';
        ctx.shadowColor = '#7dd3fc';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ix, iy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Charge: ${Math.round(chargeLevelRef.current * 100)}% · Li⁺ ions ${mode === 'charge' ? 'storing in anode' : 'flowing to cathode'}`,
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
      onPointerDown={() => soundEngine.playClick()}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
