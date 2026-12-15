import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type EscapementMode = 'normal' | 'slow';

interface EscapementCanvasProps {
  mode: EscapementMode;
  resetSignal: number;
}

export function EscapementCanvas({ mode, resetSignal }: EscapementCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    balanceAngle: 0.9,
    balanceVel: 0,
    escapeAngle: 0,
    escapeTarget: 0,
    mainspringTension: 1.0,
    lastSign: 1,
  });

  useEffect(() => {
    stateRef.current = {
      balanceAngle: 0.9,
      balanceVel: 0,
      escapeAngle: 0,
      escapeTarget: 0,
      mainspringTension: 1.0,
      lastSign: 1,
    };
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const scale = mode === 'slow' ? 0.35 : 1.0;
      const dt = (elapsed / 16.667) * scale;

      const st = stateRef.current;
      // Harmonic hairspring restoring torque on the balance wheel
      const k = 0.012;
      st.balanceVel += -k * st.balanceAngle * dt;
      st.balanceAngle += st.balanceVel * dt;

      // Detect zero-crossing ("tick" / "tock") -> advance escape wheel by half a tooth
      const currSign = st.balanceAngle >= 0 ? 1 : -1;
      if (currSign !== st.lastSign && st.mainspringTension > 0.02) {
        st.lastSign = currSign;
        const teeth = 15;
        st.escapeTarget += Math.PI / teeth;
        // Impulse from mainspring keeps balance wheel oscillating
        st.balanceVel += currSign * 0.014 * st.mainspringTension;
        st.balanceVel = Math.max(-0.14, Math.min(0.14, st.balanceVel));
        st.mainspringTension = Math.max(0.05, st.mainspringTension - 0.0015);
        soundEngine.playPacketPing(currSign > 0 ? 0.85 : 0.45);
      }

      st.escapeAngle += (st.escapeTarget - st.escapeAngle) * Math.min(1, 0.32 * dt);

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
      const escX = w * 0.34;
      const escY = h * 0.5;
      const balX = w * 0.66;
      const balY = h * 0.5;
      const leverX = (escX + balX) * 0.5;
      const leverY = h * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Escape Wheel (15 club teeth)
      ctx.save();
      ctx.translate(escX, escY);
      ctx.rotate(st.escapeAngle);
      const teeth = 15;
      const escR = 72;
      ctx.strokeStyle = '#fbbf24';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = a0 + 0.14;
        const a2 = a0 + 0.28;
        if (i === 0) ctx.moveTo(Math.cos(a0) * (escR - 14), Math.sin(a0) * (escR - 14));
        else ctx.lineTo(Math.cos(a0) * (escR - 14), Math.sin(a0) * (escR - 14));
        ctx.lineTo(Math.cos(a1) * escR, Math.sin(a1) * escR);
        ctx.lineTo(Math.cos(a2) * (escR - 14), Math.sin(a2) * (escR - 14));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Spokes
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (escR - 16), Math.sin(a) * (escR - 16));
        ctx.stroke();
      }
      ctx.restore();

      // 2. Swiss Pallet Fork / Lever
      const forkAngle = Math.max(-0.22, Math.min(0.22, st.balanceAngle * 0.35));
      ctx.save();
      ctx.translate(leverX, leverY);
      ctx.rotate(forkAngle);
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-48, -14);
      ctx.lineTo(-22, 0);
      ctx.lineTo(-48, 14);
      ctx.moveTo(-22, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();

      // Ruby jewels on pallet fork
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-48, -14, 3.5, 0, Math.PI * 2);
      ctx.arc(-48, 14, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Balance Wheel + Oscillating Hairspring
      ctx.save();
      ctx.translate(balX, balY);
      ctx.rotate(st.balanceAngle);
      const balR = 84;

      // Hairspring spiral
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 8; t += 0.15) {
        const sr = 6 + (t / (Math.PI * 8)) * 34;
        const sx = Math.cos(t) * sr;
        const sy = Math.sin(t) * sr;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Balance rim & spokes
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, balR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      for (let s = 0; s < 3; s++) {
        const a = (s / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * balR, Math.sin(a) * balR);
        ctx.stroke();
      }

      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Labels
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Escape Wheel', escX, escY + 105);
      ctx.fillText('Pallet Fork', leverX, leverY + 42);
      ctx.fillText('Balance + Hairspring', balX, balY + 108);

      // Quiet corner status
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Mainspring Reserve: ${Math.round(st.mainspringTension * 100)}% · Click anywhere to wind spring`,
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
        stateRef.current.mainspringTension = 1.0;
        if (Math.abs(stateRef.current.balanceVel) < 0.04) {
          stateRef.current.balanceVel = 0.09;
        }
        soundEngine.playClick();
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
