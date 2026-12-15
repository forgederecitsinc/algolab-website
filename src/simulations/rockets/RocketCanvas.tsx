import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type RocketMode = 'straight' | 'gravity-turn';

interface RocketCanvasProps {
  mode: RocketMode;
  resetSignal: number;
}

export function RocketCanvas({ mode, resetSignal }: RocketCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({
    x: 0,
    y: -92,
    vx: 0,
    vy: 0,
    fuel: 1.0,
    stage: 1,
    trail: [] as { x: number; y: number }[],
    status: 'launching' as 'launching' | 'orbit' | 'falling',
  });

  useEffect(() => {
    simRef.current = {
      x: 0,
      y: -92,
      vx: 0,
      vy: 0,
      fuel: 1.0,
      stage: 1,
      trail: [],
      status: 'launching',
    };
  }, [mode, resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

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
      const cy = h * 0.56;
      const earthR = 90;
      const gm = 215;

      const s = simRef.current;
      const r = Math.hypot(s.x, s.y);
      const alt = r - earthR;

      // Step rocket physics
      if (s.fuel > 0) {
        s.fuel = Math.max(0, s.fuel - 0.0028 * dt);
        if (s.fuel < 0.45 && s.stage === 1) {
          s.stage = 2;
          soundEngine.playRocketLaunch(true);
        }

        const thrust = s.stage === 1 ? 0.056 : 0.068;
        let tx = 0;
        let ty = -1;

        if (mode === 'gravity-turn') {
          // Smoothly pitch sideways as altitude rises toward 75px orbital band
          const turn = Math.min(1, Math.max(0, alt / 55));
          const radX = s.x / Math.max(1, r);
          const radY = s.y / Math.max(1, r);
          const tanX = -radY;
          const tanY = radX;
          tx = radX * (1 - turn * 0.92) + tanX * (turn * 0.92);
          ty = radY * (1 - turn * 0.92) + tanY * (turn * 0.92);
          const norm = Math.hypot(tx, ty) || 1;
          tx /= norm;
          ty /= norm;
        } else {
          // Straight up radially
          tx = s.x / Math.max(1, r);
          ty = s.y / Math.max(1, r);
        }

        s.vx += tx * thrust * dt;
        s.vy += ty * thrust * dt;
      } else if (alt > 45 && Math.hypot(s.vx, s.vy) > 1.05) {
        s.status = 'orbit';
      } else if (s.vy > 0 && r < earthR + 30) {
        s.status = 'falling';
      }

      // Gravity toward Earth center
      const gx = (-gm * s.x) / Math.pow(Math.max(earthR, r), 3);
      const gy = (-gm * s.y) / Math.pow(Math.max(earthR, r), 3);
      s.vx += gx * dt;
      s.vy += gy * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Reset if it hits Earth surface or flies off far
      if (Math.hypot(s.x, s.y) < earthR - 1 || Math.hypot(s.x, s.y) > Math.max(w, h)) {
        s.x = 0;
        s.y = -92;
        s.vx = 0;
        s.vy = 0;
        s.fuel = 1.0;
        s.stage = 1;
        s.trail = [];
        s.status = 'launching';
      } else {
        const last = s.trail[s.trail.length - 1];
        if (!last || Math.hypot(s.x - last.x, s.y - last.y) > 3) {
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 180) s.trail.shift();
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Target orbital altitude ring
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, earthR + 65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Earth & Atmosphere
      const atmo = ctx.createRadialGradient(cx, cy, earthR * 0.9, cx, cy, earthR + 24);
      atmo.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      atmo.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR + 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 3. Rocket trajectory trail
      if (s.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < s.trail.length; i++) {
          ctx.strokeStyle = mode === 'gravity-turn' ? '#34d399' : '#fb7185';
          ctx.globalAlpha = (i / s.trail.length) * 0.8;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + s.trail[i - 1].x, cy + s.trail[i - 1].y);
          ctx.lineTo(cx + s.trail[i].x, cy + s.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Rocket dot + exhaust plume
      const rx = cx + s.x;
      const ry = cy + s.y;
      ctx.fillStyle = s.fuel > 0 ? '#fbbf24' : '#f4f4f5';
      ctx.shadowColor = s.fuel > 0 ? '#fbbf24' : '#34d399';
      ctx.shadowBlur = s.fuel > 0 ? 14 : 8;
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 5. Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      const statusText =
        mode === 'straight'
          ? `Stage ${s.stage} · Fuel ${Math.round(s.fuel * 100)}% · Going straight up falls back down`
          : s.status === 'orbit'
            ? `Stage ${s.stage} · Stable Orbit! Sideways speed keeps it falling around Earth`
            : `Stage ${s.stage} · Fuel ${Math.round(s.fuel * 100)}% · Pitching sideways for orbital velocity`;
      ctx.fillText(statusText, 16, h - 16);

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
        soundEngine.playRocketLaunch(false);
        simRef.current = {
          x: 0,
          y: -92,
          vx: 0,
          vy: 0,
          fuel: 1.0,
          stage: 1,
          trail: [],
          status: 'launching',
        };
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
