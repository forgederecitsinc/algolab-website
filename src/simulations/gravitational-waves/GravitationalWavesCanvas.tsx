import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type BinaryMode = 'black-holes' | 'neutron-stars';

interface GravitationalWavesCanvasProps {
  mode: BinaryMode;
  resetSignal: number;
}

export function GravitationalWavesCanvas({ mode, resetSignal }: GravitationalWavesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ringPosRef = useRef<{ targetNx: number; targetNy: number; nx: number; ny: number }>({
    targetNx: 0.78,
    targetNy: 0.5,
    nx: 0.78,
    ny: 0.5,
  });
  const stateRef = useRef<{ sep: number; angle: number; merged: boolean; ringdown: number }>({
    sep: 58,
    angle: 0,
    merged: false,
    ringdown: 0,
  });

  useEffect(() => {
    stateRef.current = { sep: 58, angle: 0, merged: false, ringdown: 0 };
  }, [resetSignal, mode]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt;

      const rp = ringPosRef.current;
      rp.nx += (rp.targetNx - rp.nx) * Math.min(1, 0.2 * dt);
      rp.ny += (rp.targetNy - rp.ny) * Math.min(1, 0.2 * dt);

      const st = stateRef.current;
      if (!st.merged) {
        const omega = 0.045 * Math.pow(58 / Math.max(10, st.sep), 1.4);
        st.angle += omega * dt;
        st.sep -= (mode === 'black-holes' ? 0.095 : 0.065) * dt;
        if (st.sep <= 11) {
          st.merged = true;
          st.ringdown = 1.0;
          soundEngine.playChirp();
        }
      } else {
        st.ringdown = Math.max(0, st.ringdown - 0.006 * dt);
        if (st.ringdown === 0) {
          // Gently restart inspiral after ringdown fades
          st.sep = 58;
          st.merged = false;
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
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Quadrupole Spiral Spacetime Ripples
      const maxR = Math.hypot(cx, cy) + 40;
      const waveFreq = st.merged ? 0.14 : 0.045 * Math.pow(58 / Math.max(12, st.sep), 0.7);
      const waveAmp = st.merged ? st.ringdown : 0.45 + 0.55 * (1 - st.sep / 58);

      for (let r = 24; r < maxR; r += 26) {
        const phase = st.angle - r * 0.028;
        const fade = Math.max(0, 1 - r / maxR) * waveAmp;
        if (fade < 0.02) continue;

        ctx.save();
        ctx.strokeStyle =
          mode === 'black-holes'
            ? `rgba(167, 139, 250, ${fade * 0.34})`
            : `rgba(125, 211, 252, ${fade * 0.34})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        // Quadrupole (cos 2*theta) strain pattern
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.1) {
          const strain = Math.cos(2 * (a - phase)) * 5 * fade;
          const rr = r + strain;
          const px = cx + Math.cos(a) * rr;
          const py = cy + Math.sin(a) * rr;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 2. Binary Objects (or Merged Remnant)
      if (!st.merged) {
        const ox = Math.cos(st.angle) * st.sep;
        const oy = Math.sin(st.angle) * st.sep;
        const bodyR = mode === 'black-holes' ? 11 : 7;

        for (const sign of [-1, 1]) {
          const bx = cx + ox * sign;
          const by = cy + oy * sign;
          ctx.save();
          if (mode === 'black-holes') {
            ctx.fillStyle = '#020204';
            ctx.strokeStyle = 'rgba(167, 139, 250, 0.8)';
            ctx.lineWidth = 1.6;
          } else {
            ctx.fillStyle = '#bae6fd';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 14;
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 1.2;
          }
          ctx.beginPath();
          ctx.arc(bx, by, bodyR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else {
        const remR = (mode === 'black-holes' ? 17 : 11) + Math.sin(time * 0.6) * st.ringdown * 3;
        ctx.save();
        ctx.fillStyle = mode === 'black-holes' ? '#020204' : '#e0f2fe';
        ctx.strokeStyle = mode === 'black-holes' ? '#c4b5fd' : '#7dd3fc';
        ctx.shadowColor = mode === 'black-holes' ? '#a78bfa' : '#38bdf8';
        ctx.shadowBlur = 22 * st.ringdown;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, remR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 3. Ring of Test Particles stretching & squeezing with passing wave
      const tx = rp.nx * w;
      const ty = rp.ny * h;
      const dRing = Math.max(40, Math.hypot(tx - cx, ty - cy));
      const localPhase = st.angle - dRing * 0.028;
      const localStrain = Math.cos(2 * localPhase) * 0.34 * waveAmp;
      const rx = 24 * (1 + localStrain);
      const ry = 24 * (1 - localStrain);

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(Math.atan2(ty - cy, tx - cx));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      const status = st.merged
        ? 'Merger & Ringdown · Chirp peak!'
        : `Inspiral · Frequency ${(waveFreq * 900).toFixed(0)} Hz · Move cursor to test strain`;
      ctx.fillText(status, 16, h - 16);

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
        ringPosRef.current.targetNx = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
        ringPosRef.current.targetNy = Math.max(0.14, Math.min(0.86, (e.clientY - rect.top) / rect.height));
      }}
      onPointerDown={() => soundEngine.playClick()}
      className="block h-[420px] sm:h-[500px] w-full cursor-crosshair touch-none"
    />
  );
}
