import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type JetMode = 'bypass' | 'core';

interface JetEngineCanvasProps {
  mode: JetMode;
  resetSignal: number;
}

interface AirParticle {
  nx: number;
  ny: number;
  isCore: boolean;
}

const INITIAL_PARTICLES: AirParticle[] = Array.from({ length: 140 }, (_, i) => {
  const ny = (i / 140 - 0.5) * 0.42;
  return {
    nx: (i * 0.073) % 1,
    ny,
    isCore: Math.abs(ny) < 0.11,
  };
});

export function JetEngineCanvas({ mode, resetSignal }: JetEngineCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const throttleRef = useRef<{ target: number; current: number }>({ target: 0.72, current: 0.72 });
  const particlesRef = useRef<AirParticle[]>(INITIAL_PARTICLES.map((p) => ({ ...p })));
  const lastThrustSoundRef = useRef<number>(0);

  useEffect(() => {
    throttleRef.current.target = 0.72;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let fanPhase = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const th = throttleRef.current;
      th.current += (th.target - th.current) * Math.min(1, 0.16 * dt);
      fanPhase += (0.08 + th.current * 0.18) * dt;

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
      const engineLeft = w * 0.22;
      const engineRight = w * 0.78;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Turbofan Nacelle & Core Housing
      ctx.save();
      ctx.strokeStyle = '#3f3f46';
      ctx.fillStyle = 'rgba(24, 24, 27, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(engineLeft, cy - 104);
      ctx.lineTo(engineRight - 30, cy - 84);
      ctx.lineTo(engineRight, cy - 58);
      ctx.moveTo(engineLeft, cy + 104);
      ctx.lineTo(engineRight - 30, cy + 84);
      ctx.lineTo(engineRight, cy + 58);
      ctx.stroke();

      // Inner narrowing Core (Compressor -> Combustor -> Turbine)
      ctx.strokeStyle = '#52525b';
      ctx.beginPath();
      ctx.moveTo(engineLeft + 44, cy - 48);
      ctx.lineTo(w * 0.48, cy - 28);
      ctx.lineTo(w * 0.62, cy - 34);
      ctx.lineTo(engineRight - 10, cy - 26);
      ctx.moveTo(engineLeft + 44, cy + 48);
      ctx.lineTo(w * 0.48, cy + 28);
      ctx.lineTo(w * 0.62, cy + 34);
      ctx.lineTo(engineRight - 10, cy + 26);
      ctx.stroke();
      ctx.restore();

      // 2. Combustion Glow in Core Chamber
      const combX = w * 0.55;
      const combGlow = ctx.createRadialGradient(combX, cy, 4, combX, cy, 56);
      combGlow.addColorStop(0, `rgba(251, 146, 60, ${0.22 + th.current * 0.45})`);
      combGlow.addColorStop(0.5, `rgba(244, 63, 94, ${0.08 + th.current * 0.2})`);
      combGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = combGlow;
      ctx.beginPath();
      ctx.arc(combX, cy, 56, 0, Math.PI * 2);
      ctx.fill();

      // 3. Front Spinning Fan Blades
      ctx.save();
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 3;
      for (let b = 0; b < 8; b++) {
        const yOff = Math.sin(fanPhase + (b / 8) * Math.PI * 2) * 92;
        ctx.beginPath();
        ctx.moveTo(engineLeft + 24, cy);
        ctx.lineTo(engineLeft + 24, cy + yOff);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Air Particles (Bypass Air vs Core Combustion)
      for (const p of particlesRef.current) {
        if (mode === 'core' && !p.isCore) continue;
        const speedBoost =
          p.nx > 0.55 ? (p.isCore ? 1.8 + th.current * 1.4 : 1.3 + th.current * 0.8) : 0.7 + th.current * 0.6;
        p.nx += 0.0055 * speedBoost * dt;
        if (p.nx > 1) p.nx = 0;

        const px = p.nx * w;
        // Narrowing compression path inside core
        let yScale = 1;
        if (p.isCore && p.nx > 0.25 && p.nx < 0.82) {
          yScale = 0.62;
        }
        const py = cy + p.ny * h * yScale;

        let color = `rgba(125, 211, 252, ${mode === 'bypass' && !p.isCore ? 0.75 : 0.45})`;
        if (p.isCore && p.nx > 0.48) {
          color = p.nx > 0.74 ? 'rgba(253, 224, 171, 0.85)' : 'rgba(251, 146, 60, 0.85)';
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, p.isCore ? 2.2 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Labels
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Fan', engineLeft + 24, cy + 124);
      ctx.fillText('Compressor', w * 0.41, cy + 124);
      ctx.fillText('Combustor', combX, cy + 124);
      ctx.fillText('Nozzle', engineRight - 10, cy + 124);

      // 5. Quiet corner status
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Throttle: ${Math.round(th.current * 100)}% · ${mode === 'bypass' ? 'High-bypass air provides ~80% of thrust' : 'Core combustion drives the turbine & exhaust jet'}`,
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
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const next = Math.max(0.15, Math.min(1, (e.clientX - rect.left) / rect.width));
        throttleRef.current.target = next;
        const now = performance.now();
        if (now - lastThrustSoundRef.current > 240) {
          lastThrustSoundRef.current = now;
          soundEngine.playJetThrust(next);
        }
      }}
      onPointerDown={() => soundEngine.playJetThrust(throttleRef.current.current)}
      className="block h-[420px] sm:h-[500px] w-full cursor-ew-resize touch-none"
    />
  );
}
