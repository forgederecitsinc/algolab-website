import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type SuspensionMode = 'damped' | 'undamped';

interface SuspensionCanvasProps {
  mode: SuspensionMode;
  resetSignal: number;
}

export function SuspensionCanvas({ mode, resetSignal }: SuspensionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({
    chassisY: -70,
    chassisVy: 0,
    roadPhase: 0,
    history: [] as number[],
  });

  useEffect(() => {
    simRef.current = { chassisY: -70, chassisVy: 0, roadPhase: 0, history: [] };
  }, [resetSignal, mode]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const s = simRef.current;
      s.roadPhase += 0.045 * dt;

      // Periodic smooth speed bump under wheel
      const bump = Math.max(0, Math.sin(s.roadPhase) ** 12) * -36;
      const restLen = 95;
      const wheelY = bump;
      const targetChassisY = wheelY - restLen;

      const kSpring = 0.045;
      const cDamper = mode === 'damped' ? 0.34 : 0.008;
      const force = -kSpring * (s.chassisY - targetChassisY) - cDamper * s.chassisVy;
      s.chassisVy += force * dt;
      s.chassisY += s.chassisVy * dt;

      s.history.push(s.chassisY + restLen);
      if (s.history.length > 160) s.history.shift();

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
      const cx = w * 0.35;
      const groundY = h * 0.72;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Moving Road Surface with Bump
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const localPhase = s.roadPhase + (cx - x) * 0.015;
        const b = Math.max(0, Math.sin(localPhase) ** 12) * -36;
        const y = groundY + b;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const wY = groundY + wheelY - 26;
      const cY = groundY + s.chassisY - 26;

      // 2. Coil Spring (left strut) & Fluid Damper (right strut)
      const springX = cx - 22;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(springX, cY + 18);
      const coils = 8;
      for (let i = 1; i < coils; i++) {
        const frac = i / coils;
        const sy = cY + 18 + frac * (wY - 18 - (cY + 18));
        const sx = springX + (i % 2 === 0 ? -10 : 10);
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(springX, wY - 18);
      ctx.stroke();

      // Fluid Damper cylinder
      const dampX = cx + 22;
      ctx.strokeStyle = mode === 'damped' ? '#34d399' : '#52525b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(dampX, cY + 18);
      ctx.lineTo(dampX, (cY + wY) * 0.5 + 10);
      ctx.stroke();

      ctx.fillStyle = mode === 'damped' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(82, 82, 91, 0.15)';
      ctx.strokeStyle = mode === 'damped' ? '#34d399' : '#52525b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(dampX - 7, (cY + wY) * 0.5 - 6, 14, wY - 16 - ((cY + wY) * 0.5 - 6), 3);
      ctx.fill();
      ctx.stroke();

      // 3. Chassis Block (Top) & Wheel (Bottom)
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(cx - 56, cY - 12, 112, 30, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, wY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4. Live Chassis Motion Waveform on the right
      const graphX = w * 0.55;
      const graphW = w * 0.36;
      const graphMidY = h * 0.45;
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.14)';
      ctx.beginPath();
      ctx.moveTo(graphX, graphMidY);
      ctx.lineTo(graphX + graphW, graphMidY);
      ctx.stroke();

      if (s.history.length > 1) {
        ctx.strokeStyle = mode === 'damped' ? '#34d399' : '#fb7185';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < s.history.length; i++) {
          const gx = graphX + (i / 160) * graphW;
          const gy = graphMidY + s.history[i] * 1.4;
          if (i === 0) ctx.moveTo(gx, gy);
          else ctx.lineTo(gx, gy);
        }
        ctx.stroke();
      }

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText('Chassis Ride Smoothness', graphX, graphMidY - 56);

      // 5. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        mode === 'damped'
          ? 'Tuned Damper · Fluid shock absorber settles bump in one stroke · Click to drop chassis'
          : 'Undamped Spring · No shock absorber—car bounces endlessly · Click to drop chassis',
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
        simRef.current.chassisVy = -9.5;
        soundEngine.playSuspensionBounce(mode === 'damped');
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
