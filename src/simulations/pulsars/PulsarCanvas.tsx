import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type PulsarMode = 'isolated' | 'millisecond';

interface PulsarCanvasProps {
  mode: PulsarMode;
  resetSignal: number;
}

const STARS = Array.from({ length: 90 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.5 + Math.random() * 0.9,
  alpha: 0.16 + Math.random() * 0.4,
}));

export function PulsarCanvas({ mode, resetSignal }: PulsarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltRef = useRef<{ target: number; current: number }>({ target: 0.48, current: 0.48 });
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    tiltRef.current.target = 0.48;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let spinAngle = 0;
    let lastNow = performance.now();
    let lastSweepPing = 0;

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const tl = tiltRef.current;
      tl.current += (tl.target - tl.current) * Math.min(1, 0.2 * dt);

      const spinSpeed = mode === 'isolated' ? 0.045 : 0.16;
      const prevSin = Math.sin(spinAngle);
      spinAngle += spinSpeed * dt;
      const currSin = Math.sin(spinAngle);

      // Subtle rhythmic radio-telescope sweep when beam crosses viewer line of sight
      const minGap = mode === 'millisecond' ? 140 : 320;
      if (prevSin < 0 && currSin >= 0 && now - lastSweepPing > minGap) {
        lastSweepPing = now;
        soundEngine.playPulsarSweep(mode === 'millisecond');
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
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Starfield
      for (const s of STARS) {
        ctx.fillStyle = `rgba(228, 228, 231, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Companion star & accretion stream (Millisecond Pulsar mode)
      if (mode === 'millisecond') {
        const compX = w * 0.18;
        const compY = cy + 28;
        const compGlow = ctx.createRadialGradient(compX, compY, 8, compX, compY, 64);
        compGlow.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
        compGlow.addColorStop(0.4, 'rgba(234, 88, 12, 0.25)');
        compGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = compGlow;
        ctx.beginPath();
        ctx.arc(compX, compY, 64, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fdba74';
        ctx.beginPath();
        ctx.arc(compX, compY, 20, 0, Math.PI * 2);
        ctx.fill();

        // Accretion stream curving into pulsar
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 186, 116, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 6]);
        ctx.lineDashOffset = -spinAngle * 20;
        ctx.beginPath();
        ctx.moveTo(compX + 18, compY - 6);
        ctx.quadraticCurveTo(w * 0.34, cy - 42, cx - 14, cy);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Magnetic Axis & Dipolar Field Lines
      const magAngle = Math.sin(spinAngle) * tl.current;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(magAngle);

      // Dipole magnetic field loops
      for (const side of [-1, 1]) {
        for (let r = 36; r <= 88; r += 26) {
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(side * r * 0.72, 0, r * 0.72, r * 0.95, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Twin Lighthouse Radiation Cones
      const beamLen = Math.max(w, h) * 0.65;
      for (const dir of [-1, 1]) {
        const beamGrad = ctx.createLinearGradient(0, 0, 0, dir * beamLen);
        beamGrad.addColorStop(0, 'rgba(186, 230, 253, 0.62)');
        beamGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.16)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-42, dir * beamLen);
        ctx.lineTo(42, dir * beamLen);
        ctx.closePath();
        ctx.fill();
      }

      // Neutron Star Core
      ctx.fillStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();

      // 4. Quiet corner readout
      const periodMs = mode === 'isolated' ? 320 : 4.2;
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Spin Period: ${periodMs} ms · Magnetic Tilt: ${Math.round((tl.current * 180) / Math.PI)}° · Drag vertically to tilt axis`,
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
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        soundEngine.playClick();
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / rect.height;
        tiltRef.current.target = 0.1 + Math.max(0, Math.min(1, ny)) * 1.1;
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          e.currentTarget.releasePointerCapture(e.pointerId);
          draggingRef.current = false;
        }
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ns-resize touch-none"
    />
  );
}
