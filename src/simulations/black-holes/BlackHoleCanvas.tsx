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
  r: 0.5 + Math.random() * 1.1,
  alpha: 0.2 + Math.random() * 0.55,
}));

export function BlackHoleCanvas({ launchKind, resetSignal }: BlackHoleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SimParticle[]>(
    generatePresetParticles('lensing-wave', massToRadiusPx(SOLAR_MASSES)),
  );
  const accretionRef = useRef<AccretionGrain[]>(createAccretionDisk(320));
  const starsRef = useRef<Star[]>(STARS);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const hoverDilationRef = useRef<number | null>(null);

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

      // Rotate accretion disk
      for (const grain of accretionRef.current) {
        grain.angle += grain.speed * dt;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Deep space starfield
      for (const star of starsRef.current) {
        ctx.fillStyle = `rgba(228, 228, 231, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Subtle warped spacetime grid
      const spacing = 38;
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.08)';
      ctx.lineWidth = 1;
      const warpPoint = (gx: number, gy: number): [number, number] => {
        const dx = gx - cx;
        const dy = gy - cy;
        const r = Math.hypot(dx, dy);
        if (r < 1) return [cx, cy];
        const pull = Math.min(r * 0.85, (rs * rs * 1.45) / Math.max(r, rs * 0.9));
        return [gx - (dx / r) * pull, gy - (dy / r) * pull];
      };
      for (let x = (w % spacing) / 2; x <= w; x += spacing) {
        ctx.beginPath();
        for (let y = 0; y <= h; y += 14) {
          const [wx, wy] = warpPoint(x, y);
          if (y === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
      for (let y = (h % spacing) / 2; y <= h; y += spacing) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 14) {
          const [wx, wy] = warpPoint(x, y);
          if (x === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // 3. Ambient gravitational halo + lensed upper/lower Einstein ring
      const outerHalo = ctx.createRadialGradient(cx, cy, rs * 0.9, cx, cy, rs * 5.2);
      outerHalo.addColorStop(0, 'rgba(251, 146, 60, 0.35)');
      outerHalo.addColorStop(0.28, 'rgba(139, 92, 246, 0.16)');
      outerHalo.addColorStop(0.6, 'rgba(56, 189, 248, 0.05)');
      outerHalo.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 5.2, 0, Math.PI * 2);
      ctx.fill();

      // Lensed photon ring halo (simulates light bent over the top/bottom of the disk)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 1.48, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.35)';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(251, 146, 60, 0.8)';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.restore();

      // 4. Accretion disk (back half)
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) >= 0) continue;
        const gr = grain.radius * rs;
        const gx = cx + Math.cos(grain.angle) * gr;
        const gy = cy + Math.sin(grain.angle) * gr * 0.32;
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.65) / 3.8));
        const rCol = 255;
        const gCol = Math.round(115 + heat * 125);
        const bCol = Math.round(45 + heat * 185);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${grain.alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(gx, gy, grain.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Event Horizon shadow
      ctx.fillStyle = '#020204';
      ctx.beginPath();
      ctx.arc(cx, cy, rs, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 6. Accretion disk (front half passing in front of the shadow)
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) < 0) continue;
        const gr = grain.radius * rs;
        const gx = cx + Math.cos(grain.angle) * gr;
        const gy = cy + Math.sin(grain.angle) * gr * 0.32;
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.65) / 3.8));
        const rCol = 255;
        const gCol = Math.round(125 + heat * 120);
        const bCol = Math.round(55 + heat * 185);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${grain.alpha})`;
        ctx.beginPath();
        ctx.arc(gx, gy, grain.size * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Light rays & matter probes
      for (const p of particlesRef.current) {
        if (p.trail.length > 1) {
          ctx.beginPath();
          for (let i = 0; i < p.trail.length; i++) {
            const pt = p.trail[i];
            if (i === 0) ctx.moveTo(cx + pt.x, cy + pt.y);
            else ctx.lineTo(cx + pt.x, cy + pt.y);
          }
          ctx.strokeStyle = p.status === 'captured' ? `${p.color}55` : `${p.color}cc`;
          ctx.lineWidth = p.kind === 'photon' ? 1.8 : 2.2;
          ctx.stroke();
        }

        if (p.status === 'active') {
          ctx.save();
          ctx.translate(cx + p.x, cy + p.y);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;

          if (p.kind === 'photon') {
            ctx.beginPath();
            ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rotate(Math.atan2(p.y, p.x));
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.5 * p.stretch, 4.5 / Math.sqrt(p.stretch), 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 8. Aiming vector
      const activeDrag = dragRef.current;
      if (activeDrag) {
        const sx = cx + activeDrag.startX;
        const sy = cy + activeDrag.startY;
        const ex = cx + activeDrag.currX;
        const ey = cy + activeDrag.currY;
        const color = launchKind === 'photon' ? '#38bdf8' : '#34d399';

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 9. Quiet corner clock-rate whisper on hover
      if (hoverDilationRef.current !== null) {
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(212, 212, 216, 0.72)';
        const label =
          hoverDilationRef.current === 0
            ? 'Inside Event Horizon · Time frozen (0.00x)'
            : `Local Clock Rate: ${hoverDilationRef.current.toFixed(2)}x`;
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
