import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type SupernovaMode = 'collapse' | 'remnant';

interface SupernovaeCanvasProps {
  mode: SupernovaMode;
  resetSignal: number;
}

interface Ejecta {
  angle: number;
  r: number;
  vr: number;
  size: number;
  hue: 'amber' | 'sky' | 'rose';
}

const INITIAL_EJECTA: Ejecta[] = Array.from({ length: 320 }, (_, i) => ({
  angle: (i * 2.39996) % (Math.PI * 2),
  r: 45 + (i % 12) * 8,
  vr: 0,
  size: 0.9 + (i % 4) * 0.45,
  hue: i % 3 === 0 ? 'amber' : i % 3 === 1 ? 'sky' : 'rose',
}));

export function SupernovaeCanvas({ mode, resetSignal }: SupernovaeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({
    phase: (mode === 'collapse' ? 'imploding' : 'expanding') as 'imploding' | 'expanding',
    shockR: mode === 'collapse' ? 0 : 90,
    ejecta: INITIAL_EJECTA.map((e) => ({
      ...e,
      r: mode === 'collapse' ? 45 + (e.r % 75) : 70 + (e.r % 120),
      vr: mode === 'collapse' ? -1.4 : 1.5,
    })),
  });

  useEffect(() => {
    simRef.current = {
      phase: mode === 'collapse' ? 'imploding' : 'expanding',
      shockR: mode === 'collapse' ? 0 : 90,
      ejecta: INITIAL_EJECTA.map((e, i) => ({
        ...e,
        r: mode === 'collapse' ? 50 + (i % 10) * 9 : 70 + (i % 14) * 10,
        vr: mode === 'collapse' ? -1.6 : 1.4 + (i % 5) * 0.25,
      })),
    };
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      const s = simRef.current;

      if (s.phase === 'imploding') {
        let allAtCore = true;
        for (const p of s.ejecta) {
          p.vr -= 0.08 * dt;
          p.r += p.vr * dt;
          if (p.r > 18) allAtCore = false;
          if (p.r < 12) p.r = 12;
        }
        if (allAtCore) {
          s.phase = 'expanding';
          s.shockR = 14;
          soundEngine.playHorizonCapture();
          for (let i = 0; i < s.ejecta.length; i++) {
            s.ejecta[i].vr = 1.6 + (i % 6) * 0.35;
          }
        }
      } else {
        s.shockR += 2.1 * dt;
        for (const p of s.ejecta) {
          p.r += p.vr * dt;
          p.vr *= 0.996;
        }
        if (s.shockR > 360) {
          s.phase = 'imploding';
          s.shockR = 0;
          for (let i = 0; i < s.ejecta.length; i++) {
            s.ejecta[i].r = 55 + (i % 11) * 9;
            s.ejecta[i].vr = -1.4;
          }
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

      // 1. Expanding Shockwave Shell
      if (s.phase === 'expanding') {
        const fade = Math.max(0, 1 - s.shockR / 360);
        const shockGlow = ctx.createRadialGradient(
          cx,
          cy,
          Math.max(1, s.shockR - 22),
          cx,
          cy,
          s.shockR + 12,
        );
        shockGlow.addColorStop(0, 'rgba(56, 189, 248, 0)');
        shockGlow.addColorStop(0.55, `rgba(125, 211, 252, ${0.35 * fade})`);
        shockGlow.addColorStop(1, 'rgba(251, 113, 133, 0)');
        ctx.fillStyle = shockGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, s.shockR + 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Stellar Ejecta & Heavy-Element Dust
      for (const p of s.ejecta) {
        const px = cx + Math.cos(p.angle) * p.r;
        const py = cy + Math.sin(p.angle) * p.r;
        const alpha = s.phase === 'expanding' ? Math.max(0.1, 1 - p.r / 360) : 0.75;
        ctx.fillStyle =
          p.hue === 'amber'
            ? `rgba(253, 186, 116, ${alpha})`
            : p.hue === 'sky'
              ? `rgba(125, 211, 252, ${alpha})`
              : `rgba(251, 113, 133, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Dense Neutron Core Remnant
      ctx.fillStyle = '#e0f2fe';
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = s.phase === 'imploding' ? 14 : 24;
      ctx.beginPath();
      ctx.arc(cx, cy, s.phase === 'imploding' ? 10 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 4. Quiet corner readout
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.fillText(
        s.phase === 'imploding'
          ? 'Core Collapse · Outer layers plunge inward toward the iron core · Click to trigger'
          : 'Shockwave Rebound · Heavy elements blasted outward into a nebula remnant',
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
      onPointerDown={() => {
        simRef.current.phase = 'imploding';
        simRef.current.shockR = 0;
        for (let i = 0; i < simRef.current.ejecta.length; i++) {
          simRef.current.ejecta[i].r = 50 + (i % 10) * 9;
          simRef.current.ejecta[i].vr = -2.0;
        }
        soundEngine.playSpaceLaunch(false);
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
