import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type TouchMode = 'finger' | 'glove';

interface TouchscreenCanvasProps {
  mode: TouchMode;
  resetSignal: number;
}

export function TouchscreenCanvas({ mode, resetSignal }: TouchscreenCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ nx: number; ny: number; active: boolean }>({
    nx: 0.5,
    ny: 0.5,
    active: false,
  });
  const smoothPosRef = useRef<{ nx: number; ny: number; strength: number }>({
    nx: 0.5,
    ny: 0.5,
    strength: 0,
  });

  useEffect(() => {
    pointerRef.current = { nx: 0.5, ny: 0.5, active: false };
    smoothPosRef.current = { nx: 0.5, ny: 0.5, strength: 0 };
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

      const targetStrength = pointerRef.current.active ? (mode === 'finger' ? 1 : 0.14) : 0;
      const sp = smoothPosRef.current;
      sp.nx += (pointerRef.current.nx - sp.nx) * Math.min(1, 0.25 * dt);
      sp.ny += (pointerRef.current.ny - sp.ny) * Math.min(1, 0.25 * dt);
      sp.strength += (targetStrength - sp.strength) * Math.min(1, 0.18 * dt);

      const fx = sp.nx * w;
      const fy = sp.ny * h;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. X & Y ITO Electrode Grid
      const cols = 16;
      const rows = 10;
      const padX = w * 0.1;
      const padY = h * 0.14;
      const gridW = w - padX * 2;
      const gridH = h - padY * 2;

      for (let c = 0; c <= cols; c++) {
        const x = padX + (c / cols) * gridW;
        const dist = Math.abs(x - fx);
        const excitation = sp.strength * Math.exp(-(dist * dist) / (2 * 38 * 38));

        ctx.strokeStyle =
          excitation > 0.05
            ? `rgba(125, 211, 252, ${0.15 + excitation * 0.65})`
            : 'rgba(161, 161, 170, 0.10)';
        ctx.lineWidth = 1 + excitation * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, padY);
        ctx.lineTo(x, padY + gridH);
        ctx.stroke();
      }

      for (let r = 0; r <= rows; r++) {
        const y = padY + (r / rows) * gridH;
        const dist = Math.abs(y - fy);
        const excitation = sp.strength * Math.exp(-(dist * dist) / (2 * 38 * 38));

        ctx.strokeStyle =
          excitation > 0.05
            ? `rgba(52, 211, 153, ${0.15 + excitation * 0.65})`
            : 'rgba(161, 161, 170, 0.10)';
        ctx.lineWidth = 1 + excitation * 1.4;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(padX + gridW, y);
        ctx.stroke();
      }

      // 2. Mutual Capacitance Nodes & Electric Field Distortion
      for (let c = 0; c <= cols; c++) {
        for (let r = 0; r <= rows; r++) {
          const gx = padX + (c / cols) * gridW;
          const gy = padY + (r / rows) * gridH;
          const dx = gx - fx;
          const dy = gy - fy;
          const dist = Math.hypot(dx, dy);

          // Field pull toward conductive finger
          const pull = sp.strength * Math.exp(-(dist * dist) / (2 * 56 * 56));
          const px = gx - dx * pull * 0.22;
          const py = gy - dy * pull * 0.22;

          // Subtle electric field arc lines near finger
          if (pull > 0.18) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${pull * 0.45})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(fx, fy);
            ctx.stroke();
          }

          ctx.fillStyle =
            pull > 0.12
              ? `rgba(125, 211, 252, ${0.35 + pull * 0.65})`
              : 'rgba(161, 161, 170, 0.25)';
          ctx.beginPath();
          ctx.arc(px, py, 1.5 + pull * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Finger / Glove Contact Glow & Crosshair
      if (sp.strength > 0.02) {
        const radius = 58 + Math.sin(time * 2) * 3;
        const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, radius);
        if (mode === 'finger') {
          glow.addColorStop(0, `rgba(125, 211, 252, ${0.35 * sp.strength})`);
          glow.addColorStop(0.5, `rgba(52, 211, 153, ${0.14 * sp.strength})`);
          glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        } else {
          glow.addColorStop(0, `rgba(251, 113, 133, ${0.25 * sp.strength})`);
          glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = mode === 'finger' ? 'rgba(125, 211, 252, 0.8)' : 'rgba(251, 113, 133, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(fx, fy, 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Quiet corner coordinate readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      const colIdx = Math.round(sp.nx * cols);
      const rowIdx = Math.round(sp.ny * rows);
      const label = !pointerRef.current.active
        ? 'Move cursor across the glass to disturb the electric field'
        : mode === 'finger'
          ? `Detected · X${colIdx} / Y${rowIdx} · ΔC: -1.8 pF`
          : 'Insulated Glove · Electric field blocked (no touch)';
      ctx.fillText(label, 16, h - 16);

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function updatePointer(e: React.PointerEvent<HTMLCanvasElement>, active: boolean) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      nx: Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width)),
      ny: Math.max(0.14, Math.min(0.86, (e.clientY - rect.top) / rect.height)),
      active,
    };
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => updatePointer(e, true)}
      onPointerDown={(e) => {
        updatePointer(e, true);
        soundEngine.playGlassTap();
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
