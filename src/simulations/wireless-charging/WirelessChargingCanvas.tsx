import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type ChargingMode = 'aligned' | 'efficiency';

interface WirelessChargingCanvasProps {
  mode: ChargingMode;
  resetSignal: number;
}

export function WirelessChargingCanvas({ mode, resetSignal }: WirelessChargingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phoneRef = useRef<{ targetNx: number; targetNy: number; nx: number; ny: number }>({
    targetNx: 0.5,
    targetNy: 0.36,
    nx: 0.5,
    ny: 0.36,
  });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    phoneRef.current = { targetNx: 0.5, targetNy: 0.36, nx: 0.5, ny: 0.36 };
  }, [resetSignal]);

  useEffect(() => {
    if (mode === 'aligned') {
      phoneRef.current.targetNx = 0.5;
      phoneRef.current.targetNy = 0.42;
    }
  }, [mode]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.06;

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
      const padX = w * 0.5;
      const padY = h * 0.72;

      const ph = phoneRef.current;
      ph.nx += (ph.targetNx - ph.nx) * Math.min(1, 0.22 * dt);
      ph.ny += (ph.targetNy - ph.ny) * Math.min(1, 0.22 * dt);
      const px = ph.nx * w;
      const py = ph.ny * h;

      // Inductive coupling efficiency drops with horizontal misalignment & vertical distance
      const dx = Math.abs(px - padX);
      const dy = Math.max(0, padY - py - 36);
      const coupling = Math.max(0, Math.min(1, Math.exp(-(dx * dx) / (2 * 85 * 85)) * Math.exp(-dy / 130)));
      const watts = Math.round(coupling * 15 * 10) / 10;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Oscillating Magnetic Flux Lines from Transmitter Coil
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
      for (let i = 1; i <= 5; i++) {
        const rx = 38 + i * 24;
        const ry = 24 + i * 22 + pulse * 6;
        const alpha = (0.34 - i * 0.05) * (0.4 + 0.6 * pulse);
        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(padX, padY - 12, rx, ry, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Transmitter Charging Pad (Bottom)
      ctx.save();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(padX - 90, padY, 180, 26, 8);
      ctx.fill();
      ctx.stroke();

      // Copper transmitter coil
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(padX, padY + 6, 48, 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Transmitter Coil (AC)', padX, padY + 46);
      ctx.restore();

      // 3. Draggable Phone + Receiver Coil
      ctx.save();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = coupling > 0.35 ? '#34d399' : '#52525b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(px - 76, py - 24, 152, 48, 12);
      ctx.fill();
      ctx.stroke();

      // Receiver coil inside phone
      ctx.strokeStyle = coupling > 0.35 ? '#34d399' : '#71717a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 42, 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Induced current glow inside phone
      if (coupling > 0.08) {
        const chargeGlow = ctx.createRadialGradient(px, py, 4, px, py, 64);
        chargeGlow.addColorStop(0, `rgba(52, 211, 153, ${coupling * 0.28 * (0.6 + 0.4 * pulse)})`);
        chargeGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = chargeGlow;
        ctx.beginPath();
        ctx.arc(px, py, 64, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Phone (drag)', px, py - 4);
      ctx.fillStyle = coupling > 0.35 ? '#34d399' : '#a1a1aa';
      ctx.fillText(`${watts.toFixed(1)} W · ${Math.round(coupling * 100)}% link`, px, py - 34);
      ctx.restore();

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === 'efficiency'
          ? `Magnetic Coupling: ${Math.round(coupling * 100)}% · Induced Power: ${watts.toFixed(1)} W`
          : 'Drag the phone closer or off-center to see magnetic induction change',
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
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    phoneRef.current.targetNx = Math.max(0.18, Math.min(0.82, (e.clientX - rect.left) / rect.width));
    phoneRef.current.targetNy = Math.max(0.18, Math.min(0.60, (e.clientY - rect.top) / rect.height));
    soundEngine.playClick();
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    phoneRef.current.targetNx = Math.max(0.18, Math.min(0.82, (e.clientX - rect.left) / rect.width));
    phoneRef.current.targetNy = Math.max(0.18, Math.min(0.60, (e.clientY - rect.top) / rect.height));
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
