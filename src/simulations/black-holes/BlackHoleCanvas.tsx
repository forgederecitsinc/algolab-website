import { useEffect, useRef, useState } from 'react';
import {
  allocParticleId,
  C_SPEED,
  computeTimeDilation,
  createAccretionDisk,
  generatePresetParticles,
  massToRadiusPx,
  stepParticle,
} from './physics';
import type { AccretionGrain, ParticleKind, SimParticle } from './types';

interface BlackHoleCanvasProps {
  launchKind: ParticleKind;
  resetSignal: number;
}

interface DragState {
  startX: number;
  startY: number;
  currX: number;
  currY: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

const SOLAR_MASSES = 20;

const STARS: Star[] = Array.from({ length: 110 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.5 + Math.random() * 1.0,
  alpha: 0.18 + Math.random() * 0.45,
}));

function drawSmoothCometTrail(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  trail: { x: number; y: number }[],
  color: string,
  baseWidth: number,
  captured: boolean,
) {
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const count = trail.length;
  // Draw tapered segments with quadratic midpoint smoothing
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const p0 = trail[i - 1];
    const p1 = trail[i];
    const alpha = Math.pow(t, 1.8) * (captured ? 0.35 : 0.85);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(0.5, baseWidth * (0.35 + 0.65 * t));
    ctx.beginPath();
    ctx.moveTo(cx + p0.x, cy + p0.y);
    ctx.lineTo(cx + p1.x, cy + p1.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function BlackHoleCanvas({ launchKind, resetSignal }: BlackHoleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SimParticle[]>(
    generatePresetParticles('lensing-wave', massToRadiusPx(SOLAR_MASSES)),
  );
  const accretionRef = useRef<AccretionGrain[]>(createAccretionDisk(260));
  const starsRef = useRef<Star[]>(STARS);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const hoverDilationRef = useRef<number | null>(null);
  const smoothDilationRef = useRef<number | null>(null);

  useEffect(() => {
    particlesRef.current = generatePresetParticles('lensing-wave', massToRadiusPx(SOLAR_MASSES));
  }, [resetSignal]);

  useEffect(() => {
    dragRef.current = drag;
  }, [drag]);

  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastTime);
      lastTime = now;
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
      const cx = w / 2;
      const cy = h / 2;
      const rs = massToRadiusPx(SOLAR_MASSES);
      const boundsRadius = Math.hypot(cx, cy) + 80;

      // Step particles
      const current = particlesRef.current;
      if (current.some((p) => p.status === 'active')) {
        particlesRef.current = current.map((p) => stepParticle(p, rs, dt, boundsRadius));
      }

      // Rotate accretion disk smoothly
      for (const grain of accretionRef.current) {
        grain.angle += grain.speed * dt;
      }

      // Smoothly interpolate clock-rate readout
      if (hoverDilationRef.current !== null) {
        if (smoothDilationRef.current === null) {
          smoothDilationRef.current = hoverDilationRef.current;
        } else {
          smoothDilationRef.current +=
            (hoverDilationRef.current - smoothDilationRef.current) * Math.min(1, 0.18 * dt);
        }
      } else {
        smoothDilationRef.current = null;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle deep space starfield
      for (const star of starsRef.current) {
        ctx.fillStyle = `rgba(228, 228, 231, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth warm gravitational halo + soft continuous accretion glow
      const outerHalo = ctx.createRadialGradient(cx, cy, rs * 0.95, cx, cy, rs * 4.6);
      outerHalo.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
      outerHalo.addColorStop(0.35, 'rgba(217, 119, 6, 0.08)');
      outerHalo.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 4.6, 0, Math.PI * 2);
      ctx.fill();

      // Continuous soft elliptical plasma ribbon behind horizon
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.32);
      const diskGlow = ctx.createRadialGradient(0, 0, rs * 1.35, 0, 0, rs * 4.8);
      diskGlow.addColorStop(0, 'rgba(254, 243, 199, 0.28)');
      diskGlow.addColorStop(0.28, 'rgba(251, 146, 60, 0.20)');
      diskGlow.addColorStop(0.65, 'rgba(180, 83, 9, 0.06)');
      diskGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = diskGlow;
      ctx.beginPath();
      ctx.arc(0, 0, rs * 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Thin photon ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 1.48, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 224, 171, 0.3)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // 3. Accretion disk streaks (back half)
      ctx.lineCap = 'round';
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) >= 0) continue;
        const gr = grain.radius * rs;
        const a0 = grain.angle;
        const a1 = grain.angle - 0.14;
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.65) / 3.8));
        const gCol = Math.round(125 + heat * 115);
        const bCol = Math.round(50 + heat * 180);
        ctx.strokeStyle = `rgba(255, ${gCol}, ${bCol}, ${grain.alpha * 0.55})`;
        ctx.lineWidth = grain.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * gr, cy + Math.sin(a0) * gr * 0.32);
        ctx.lineTo(cx + Math.cos(a1) * gr, cy + Math.sin(a1) * gr * 0.32);
        ctx.stroke();
      }

      // 4. Event Horizon shadow
      ctx.fillStyle = '#020204';
      ctx.beginPath();
      ctx.arc(cx, cy, rs, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 5. Accretion disk streaks (front half)
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) < 0) continue;
        const gr = grain.radius * rs;
        const a0 = grain.angle;
        const a1 = grain.angle - 0.14;
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.65) / 3.8));
        const gCol = Math.round(135 + heat * 110);
        const bCol = Math.round(60 + heat * 180);
        ctx.strokeStyle = `rgba(255, ${gCol}, ${bCol}, ${grain.alpha * 0.72})`;
        ctx.lineWidth = grain.size;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * gr, cy + Math.sin(a0) * gr * 0.32);
        ctx.lineTo(cx + Math.cos(a1) * gr, cy + Math.sin(a1) * gr * 0.32);
        ctx.stroke();
      }

      // 6. Smooth fading comet trails & particles
      for (const p of particlesRef.current) {
        drawSmoothCometTrail(
          ctx,
          cx,
          cy,
          p.trail,
          p.color,
          p.kind === 'photon' ? 2 : 2.4,
          p.status === 'captured',
        );

        if (p.status === 'active') {
          ctx.save();
          ctx.translate(cx + p.x, cy + p.y);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;

          if (p.kind === 'photon') {
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rotate(Math.atan2(p.y, p.x));
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.2 * p.stretch, 4.2 / Math.sqrt(p.stretch), 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 7. Aiming vector
      const activeDrag = dragRef.current;
      if (activeDrag) {
        const sx = cx + activeDrag.startX;
        const sy = cy + activeDrag.startY;
        const ex = cx + activeDrag.currX;
        const ey = cy + activeDrag.currY;
        const color = launchKind === 'photon' ? '#38bdf8' : '#34d399';

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Quiet corner clock-rate whisper on hover
      if (smoothDilationRef.current !== null) {
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(212, 212, 216, 0.72)';
        const label =
          smoothDilationRef.current < 0.01
            ? 'Inside Event Horizon · Time frozen (0.00x)'
            : `Local Clock Rate: ${smoothDilationRef.current.toFixed(2)}x`;
        ctx.fillText(label, 16, h - 16);
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [launchKind]);

  function toSimCoords(e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = toSimCoords(e);
    const rs = massToRadiusPx(SOLAR_MASSES);
    if (Math.hypot(pt.x, pt.y) <= rs * 1.05) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ startX: pt.x, startY: pt.y, currX: pt.x, currY: pt.y });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = toSimCoords(e);
    const rs = massToRadiusPx(SOLAR_MASSES);
    hoverDilationRef.current = computeTimeDilation(Math.hypot(pt.x, pt.y), rs);
    if (drag) {
      setDrag((prev) => (prev ? { ...prev, currX: pt.x, currY: pt.y } : null));
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drag) return;
    e.currentTarget.releasePointerCapture(e.pointerId);

    const dx = drag.currX - drag.startX;
    const dy = drag.currY - drag.startY;
    const dist = Math.hypot(dx, dy);

    let vx = C_SPEED;
    let vy = 0;

    if (dist > 6) {
      if (launchKind === 'photon') {
        vx = (dx / dist) * C_SPEED;
        vy = (dy / dist) * C_SPEED;
      } else {
        const speed = Math.min(C_SPEED * 0.85, dist * 0.035);
        vx = (dx / dist) * speed;
        vy = (dy / dist) * speed;
      }
    } else if (launchKind === 'matter') {
      const r = Math.max(1, Math.hypot(drag.startX, drag.startY));
      const rs = massToRadiusPx(SOLAR_MASSES);
      const vOrb = Math.sqrt((0.5 * rs * C_SPEED * C_SPEED) / r);
      vx = (-drag.startY / r) * vOrb;
      vy = (drag.startX / r) * vOrb;
    }

    const newParticle: SimParticle = {
      id: allocParticleId(),
      kind: launchKind,
      x: drag.startX,
      y: drag.startY,
      vx,
      vy,
      trail: [{ x: drag.startX, y: drag.startY }],
      status: 'active',
      stretch: 1,
      color: launchKind === 'photon' ? '#38bdf8' : '#34d399',
    };

    particlesRef.current = [...particlesRef.current.slice(-28), newParticle];
    setDrag(null);
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        hoverDilationRef.current = null;
      }}
      className="block h-[440px] sm:h-[540px] w-full cursor-crosshair touch-none"
    />
  );
}
