import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type ExoplanetMode = 'transit' | 'doppler';

interface ExoplanetsCanvasProps {
  mode: ExoplanetMode;
  resetSignal: number;
}

export function ExoplanetsCanvas({ mode, resetSignal }: ExoplanetsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltRef = useRef<{ target: number; current: number }>({ target: 0.12, current: 0.12 });
  const historyRef = useRef<number[]>([]);

  useEffect(() => {
    tiltRef.current.target = 0.12;
    historyRef.current = [];
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let angle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      angle += 0.032 * dt;

      const tl = tiltRef.current;
      tl.current += (tl.target - tl.current) * Math.min(1, 0.2 * dt);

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
      const sx = w * 0.5;
      const sy = h * 0.38;
      const starR = 36;
      const orbitRx = 145;
      const orbitRy = orbitRx * tl.current;

      // Star wobbles slightly opposite the planet
      const wobbleAmp = mode === 'doppler' ? 12 : 4;
      const starX = sx - Math.cos(angle) * wobbleAmp;
      const starY = sy - Math.sin(angle) * wobbleAmp * tl.current;

      const px = sx + Math.cos(angle) * orbitRx;
      const py = sy + Math.sin(angle) * orbitRy;
      const inFront = Math.sin(angle) > 0;

      // Transit brightness dip when planet crosses directly in front of star disc
      const distFromStarCenter = Math.hypot(px - starX, py - starY);
      const isTransiting = inFront && distFromStarCenter < starR + 4;
      const transitDip = isTransiting ? Math.max(0, 1 - distFromStarCenter / (starR + 4)) * 0.85 : 0;

      // Radial velocity (Doppler shift): star moving toward viewer = blue, away = red
      const radialVel = Math.cos(angle); // >0 approaching, <0 receding
      const signalVal = mode === 'transit' ? 1 - transitDip : radialVel;
      historyRef.current.push(signalVal);
      if (historyRef.current.length > 180) historyRef.current.shift();

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Orbit ellipse
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(sx, sy, orbitRx, Math.max(2, orbitRy), 0, 0, Math.PI * 2);
      ctx.stroke();

      const drawPlanet = () => {
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };

      if (!inFront) drawPlanet();

      // 2. Host Star (shifts blue/red in Doppler mode)
      const starColor =
        mode === 'doppler'
          ? radialVel > 0.15
            ? 'rgba(125, 211, 252, 0.92)'
            : radialVel < -0.15
              ? 'rgba(251, 113, 133, 0.92)'
              : 'rgba(254, 243, 199, 0.95)'
          : 'rgba(254, 243, 199, 0.95)';

      const starGlow = ctx.createRadialGradient(starX, starY, 6, starX, starY, 68);
      starGlow.addColorStop(0, starColor);
      starGlow.addColorStop(0.45, 'rgba(251, 191, 36, 0.25)');
      starGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(starX, starY, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = starColor;
      ctx.beginPath();
      ctx.arc(starX, starY, starR, 0, Math.PI * 2);
      ctx.fill();

      if (inFront) drawPlanet();

      // 3. Live Light Curve / Radial Velocity Graph below
      const gx0 = w * 0.18;
      const gx1 = w * 0.82;
      const gyBase = h * 0.76;

      ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
      ctx.beginPath();
      ctx.moveTo(gx0, gyBase);
      ctx.lineTo(gx1, gyBase);
      ctx.stroke();

      if (historyRef.current.length > 1) {
        ctx.strokeStyle = mode === 'transit' ? '#fbbf24' : '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < historyRef.current.length; i++) {
          const x = gx0 + (i / 180) * (gx1 - gx0);
          const v = historyRef.current[i];
          const y = mode === 'transit' ? gyBase - (v - 0.5) * 44 : gyBase - v * 28;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText(
        mode === 'transit' ? 'Measured Starlight Brightness' : 'Star Doppler Radial Velocity (Blue ↔ Red)',
        gx0,
        gyBase - 38,
      );

      // 4. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        'Drag vertically to tilt orbit plane · Edge-on orbits produce clear transit dips',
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
        if (e.buttons === 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / rect.height;
        tiltRef.current.target = Math.max(0.02, Math.min(0.65, ny * 0.75));
      }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / rect.height;
        tiltRef.current.target = Math.max(0.02, Math.min(0.65, ny * 0.75));
        soundEngine.playClick();
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ns-resize touch-none"
    />
  );
}
