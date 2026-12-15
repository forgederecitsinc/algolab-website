import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type AuroraMode = 'calm' | 'storm';

interface AurorasCanvasProps {
  mode: AuroraMode;
  resetSignal: number;
}

interface SolarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const INITIAL_SOLAR: SolarParticle[] = Array.from({ length: 130 }, (_, i) => ({
  x: ((i * 0.083) % 1) * 900,
  y: ((i * 0.173) % 1) * 500,
  vx: 2.8 + (i % 4) * 0.4,
  vy: 0,
}));

export function AurorasCanvas({ mode, resetSignal }: AurorasCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stormRef = useRef<{ target: number; current: number }>({
    target: mode === 'calm' ? 0.35 : 1.0,
    current: 0.35,
  });
  const particlesRef = useRef<SolarParticle[]>(INITIAL_SOLAR.map((p) => ({ ...p })));

  useEffect(() => {
    stormRef.current.target = mode === 'calm' ? 0.35 : 1.0;
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt * 0.05;

      const st = stormRef.current;
      st.current += (st.target - st.current) * Math.min(1, 0.15 * dt);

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
      const ex = w * 0.62;
      const ey = h * 0.5;
      const earthR = 34;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Earth's Magnetosphere Dipole Field Lines
      for (let r = 56; r <= 128; r += 24) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(ex - r * 0.45, ey, r * 0.65, r * 0.95, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(ex + r * 0.65, ey, r * 0.9, r * 0.95, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Solar Wind Particles deflecting around Bow Shock & funneling to Poles
      const speedMult = 0.8 + st.current * 1.4;
      for (const p of particlesRef.current) {
        p.x += p.vx * speedMult * dt;
        const dx = p.x - ex;
        const dy = p.y - ey;
        const dist = Math.hypot(dx, dy);

        // Magnetic bow shock deflection around magnetosphere
        if (dist < 140 && p.x < ex + 20) {
          const push = ((140 - dist) / 140) * 1.9;
          p.vy += (dy >= 0 ? 1 : -1) * push * 0.14 * dt;
        } else {
          p.vy *= 0.96;
        }
        p.y += p.vy * dt;

        if (p.x > w + 10) {
          p.x = -10;
          p.y = Math.random() * h;
          p.vy = 0;
        }

        ctx.fillStyle =
          st.current > 0.65
            ? 'rgba(253, 224, 171, 0.7)'
            : 'rgba(125, 211, 252, 0.55)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Glowing Polar Aurora Ribbons (North & South poles)
      const auroraIntensity = 0.3 + st.current * 0.65;
      for (const poleSign of [-1, 1]) {
        const py = ey + poleSign * (earthR + 4);
        const auroraGrad = ctx.createRadialGradient(ex, py, 2, ex, py, 32 + st.current * 18);
        auroraGrad.addColorStop(0, `rgba(52, 211, 153, ${auroraIntensity})`);
        auroraGrad.addColorStop(0.5, `rgba(167, 139, 250, ${auroraIntensity * 0.55})`);
        auroraGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = auroraGrad;
        ctx.beginPath();
        ctx.ellipse(
          ex + Math.sin(time * 2 + poleSign) * 3,
          py,
          28 + st.current * 14,
          14 + st.current * 8,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      // 4. Earth
      ctx.fillStyle = '#0c192c';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Earth', ex, ey + 4);

      // 5. Quiet corner status
      ctx.textAlign = 'left';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        `Solar Wind Intensity: ${Math.round(st.current * 100)}% · Particles funnel into polar auroras · Drag horizontally`,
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
      onPointerMove={(e) => {
        if (e.buttons === 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        stormRef.current.target = Math.max(0.15, Math.min(1, (e.clientX - rect.left) / rect.width));
      }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        stormRef.current.target = Math.max(0.15, Math.min(1, (e.clientX - rect.left) / rect.width));
        soundEngine.playClick();
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-ew-resize touch-none"
    />
  );
}
