import { useEffect, useRef, useState } from 'react';
import {
  allocParticleId,
  C_SPEED,
  computeRedshift,
  computeTimeDilation,
  createAccretionDisk,
  generatePresetParticles,
  massToRadiusPx,
  stepParticle,
} from './physics';
import type { AccretionGrain, ParticleKind, SimParticle } from './types';
import { soundEngine } from '../../audio/soundEngine';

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

interface CursorDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  kind: ParticleKind;
  frozenAtHorizon: boolean;
}

const SOLAR_MASSES = 20;

const STARS: Star[] = Array.from({ length: 130 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.4 + Math.random() * 0.9,
  alpha: 0.14 + Math.random() * 0.42,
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
  if (trail.length < 3) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const count = trail.length;
  for (let i = 1; i < count - 1; i++) {
    const t = i / count;
    const p0 = trail[i - 1];
    const p1 = trail[i];
    const p2 = trail[i + 1];
    const mx0 = (p0.x + p1.x) * 0.5;
    const my0 = (p0.y + p1.y) * 0.5;
    const mx1 = (p1.x + p2.x) * 0.5;
    const my1 = (p1.y + p2.y) * 0.5;

    ctx.strokeStyle = color;
    ctx.globalAlpha = Math.pow(t, 2.0) * (captured ? 0.3 : 0.85);
    ctx.lineWidth = Math.max(0.5, baseWidth * (0.3 + 0.7 * t));
    ctx.beginPath();
    ctx.moveTo(cx + mx0, cy + my0);
    ctx.quadraticCurveTo(cx + p1.x, cy + p1.y, cx + mx1, cy + my1);
    ctx.stroke();
  }
  ctx.restore();
}

export function BlackHoleCanvas({ launchKind, resetSignal }: BlackHoleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SimParticle[]>(
    generatePresetParticles('lensing-wave', massToRadiusPx(SOLAR_MASSES)),
  );
  const accretionRef = useRef<AccretionGrain[]>(createAccretionDisk(780));
  const cursorDustRef = useRef<CursorDust[]>([]);
  const starsRef = useRef<Star[]>(STARS);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const cursorPosRef = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const smoothDilationRef = useRef<number | null>(null);
  const lastCaptureSoundRef = useRef<number>(0);

  useEffect(() => {
    particlesRef.current = generatePresetParticles('lensing-wave', massToRadiusPx(SOLAR_MASSES));
    cursorDustRef.current = [];
  }, [resetSignal]);

  useEffect(() => {
    dragRef.current = drag;
  }, [drag]);

  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();
    let ambientTimer = 0;

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastTime);
      lastTime = now;
      const dt = elapsed / 16.667;
      ambientTimer += dt;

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

      // Gently spawn ambient lensed rays so motion stays alive
      if (ambientTimer > 34 && particlesRef.current.filter((p) => p.status === 'active').length < 8) {
        ambientTimer = 0;
        const yOffset = (Math.random() > 0.5 ? 1 : -1) * (1.35 + Math.random() * 2.4) * rs;
        const fromLeft = Math.random() > 0.35;
        const startX = fromLeft ? -cx - 20 : cx + 20;
        particlesRef.current = [
          ...particlesRef.current.slice(-20),
          {
            id: allocParticleId(),
            kind: 'photon',
            x: startX,
            y: yOffset,
            vx: fromLeft ? C_SPEED : -C_SPEED,
            vy: 0,
            trail: [{ x: startX, y: yOffset }],
            status: 'active',
            stretch: 1,
            color: Math.abs(yOffset) < 1.8 * rs ? '#fde68a' : '#7dd3fc',
          },
        ];
      }

      // Step launched rays & probes
      const current = particlesRef.current;
      if (current.some((p) => p.status === 'active')) {
        const updated = current.map((p) => stepParticle(p, rs, dt, boundsRadius));
        for (let i = 0; i < updated.length; i++) {
          if (current[i].status === 'active' && updated[i].status === 'captured') {
            if (now - lastCaptureSoundRef.current > 240) {
              lastCaptureSoundRef.current = now;
              soundEngine.playHorizonCapture();
            }
            break;
          }
        }
        particlesRef.current = updated;
      }

      // Step cursor-emitted dust/photons under real Schwarzschild gravity
      if (cursorDustRef.current.length > 0) {
        const nextDust: CursorDust[] = [];
        for (const d of cursorDustRef.current) {
          d.life -= 0.0085 * dt;
          if (d.life <= 0) continue;

          const r = Math.hypot(d.x, d.y);
          if (r <= rs * 1.03) {
            // Matter freezes and redshifts at the event horizon to an outside observer
            d.frozenAtHorizon = true;
            d.vx *= 0.65;
            d.vy *= 0.65;
            d.life -= 0.015 * dt;
            nextDust.push(d);
            continue;
          }
          if (r > boundsRadius) continue;

          // Gravitational time dilation slows apparent motion near the horizon
          const dilation = Math.max(0.12, computeTimeDilation(r, rs));
          const stepDt = dt * dilation;

          if (d.kind === 'photon') {
            const cross = d.x * d.vy - d.y * d.vx;
            const factor = (-1.5 * rs * cross * cross) / Math.pow(r, 5);
            d.vx += factor * d.x * stepDt;
            d.vy += factor * d.y * stepDt;
            const spd = Math.hypot(d.vx, d.vy);
            if (spd > 0) {
              d.vx = (d.vx / spd) * C_SPEED;
              d.vy = (d.vy / spd) * C_SPEED;
            }
          } else {
            const gm = 0.5 * rs * C_SPEED * C_SPEED;
            const cross = d.x * d.vy - d.y * d.vx;
            const grCorr = 1 + (3 * cross * cross) / (C_SPEED * C_SPEED * r * r);
            const mag = (-gm * grCorr) / (r * r * r);
            d.vx += mag * d.x * stepDt;
            d.vy += mag * d.y * stepDt;
          }

          d.x += d.vx * stepDt;
          d.y += d.vy * stepDt;
          nextDust.push(d);
        }
        cursorDustRef.current = nextDust;
      }

      // Rotate accretion dust smoothly
      for (const grain of accretionRef.current) {
        grain.angle += grain.speed * dt;
      }

      // Smoothly interpolate cursor time dilation
      const cursor = cursorPosRef.current;
      if (cursor) {
        const targetDil = computeTimeDilation(Math.hypot(cursor.x, cursor.y), rs);
        smoothDilationRef.current =
          smoothDilationRef.current === null
            ? targetDil
            : smoothDilationRef.current + (targetDil - smoothDilationRef.current) * Math.min(1, 0.18 * dt);
      } else {
        smoothDilationRef.current = null;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Deep space starfield (with subtle gravitational lensing deflection near the hole)
      for (const star of starsRef.current) {
        const sx = star.x * w;
        const sy = star.y * h;
        const dx = sx - cx;
        const dy = sy - cy;
        const r = Math.hypot(dx, dy);
        if (r < rs * 1.02) continue; // occluded by the black hole shadow
        const lensPush = (rs * rs * 0.9) / Math.max(r, rs * 1.1);
        const lx = sx + (dx / r) * lensPush;
        const ly = sy + (dy / r) * lensPush;

        ctx.fillStyle = `rgba(228, 228, 231, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc(lx, ly, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Soft gravitational glow & natural photon ring (no harsh wireframe circle)
      const outerHalo = ctx.createRadialGradient(cx, cy, rs * 0.95, cx, cy, rs * 5.2);
      outerHalo.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      outerHalo.addColorStop(0.28, 'rgba(217, 119, 6, 0.08)');
      outerHalo.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 5.2, 0, Math.PI * 2);
      ctx.fill();

      // 3. Soft continuous dust-disk glow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.29);
      const diskGlow = ctx.createRadialGradient(0, 0, rs * 1.3, 0, 0, rs * 5.4);
      diskGlow.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
      diskGlow.addColorStop(0.3, 'rgba(251, 146, 60, 0.14)');
      diskGlow.addColorStop(0.68, 'rgba(180, 83, 9, 0.04)');
      diskGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = diskGlow;
      ctx.beginPath();
      ctx.arc(0, 0, rs * 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Fine Accretion Dust Particles (Back half + Gravitationally Lensed upper/lower dust halo)
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) >= 0) continue;
        const gr = grain.radius * rs;
        const gx = cx + Math.cos(grain.angle) * gr;
        const gyFlat = Math.sin(grain.angle) * gr * 0.29;

        // Gravitational lensing bends far-side dust light over the top/bottom of the shadow
        const radialFlat = Math.hypot(gx - cx, gyFlat);
        let gy = cy + gyFlat;
        if (radialFlat < rs * 1.85) {
          const bend = (rs * 1.85 - radialFlat) * 0.65;
          gy -= bend; // bends upward over the shadow
        }

        // Relativistic Doppler beaming: left side approaching (-cos > 0) is brighter & hotter
        const doppler = 0.65 + 0.55 * -Math.cos(grain.angle);
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.55) / 4.2));
        const gCol = Math.round(125 + heat * 115 + doppler * 15);
        const bCol = Math.round(50 + heat * 175 + doppler * 25);
        const alpha = Math.min(0.92, grain.alpha * doppler * 0.78);

        ctx.fillStyle = `rgba(255, ${Math.min(255, gCol)}, ${Math.min(255, bCol)}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(gx, gy, grain.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Event Horizon shadow + subtle blurred photon ring edge
      const photonEdge = ctx.createRadialGradient(cx, cy, rs * 0.92, cx, cy, rs * 1.25);
      photonEdge.addColorStop(0, 'rgba(0, 0, 0, 1)');
      photonEdge.addColorStop(0.65, 'rgba(253, 224, 171, 0.35)');
      photonEdge.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = photonEdge;
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#020204';
      ctx.beginPath();
      ctx.arc(cx, cy, rs, 0, Math.PI * 2);
      ctx.fill();

      // 6. Fine Accretion Dust Particles (Front half passing in front of the shadow)
      for (const grain of accretionRef.current) {
        if (Math.sin(grain.angle) < 0) continue;
        const gr = grain.radius * rs;
        const gx = cx + Math.cos(grain.angle) * gr;
        const gy = cy + Math.sin(grain.angle) * gr * 0.29;

        const doppler = 0.65 + 0.55 * -Math.cos(grain.angle);
        const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.55) / 4.2));
        const gCol = Math.round(135 + heat * 110 + doppler * 15);
        const bCol = Math.round(60 + heat * 175 + doppler * 25);
        const alpha = Math.min(0.95, grain.alpha * doppler);

        ctx.fillStyle = `rgba(255, ${Math.min(255, gCol)}, ${Math.min(255, bCol)}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(gx, gy, grain.size * 1.05, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Cursor-emitted dust & photons (with gravitational redshift & spaghettification)
      for (const d of cursorDustRef.current) {
        const r = Math.hypot(d.x, d.y);
        const proximity = Math.max(0, Math.min(1, (r - rs) / (2.5 * rs)));
        // Redshift: hot cyan/gold far out -> deep crimson right at the event horizon
        const red = 255;
        const green = d.frozenAtHorizon ? 55 : Math.round(85 + proximity * 145);
        const blue = d.frozenAtHorizon ? 55 : Math.round(50 + proximity * (d.kind === 'photon' ? 205 : 130));
        const stretch = d.kind === 'matter' ? Math.min(3.5, 1 + (rs * 2.0) / Math.max(rs, r)) : 1;

        ctx.save();
        ctx.translate(cx + d.x, cy + d.y);
        ctx.rotate(Math.atan2(d.y, d.x));
        ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${Math.min(0.95, d.life)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, d.size * stretch, d.size / Math.sqrt(stretch), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Launched rays & probes with smooth comet trails
      for (const p of particlesRef.current) {
        drawSmoothCometTrail(
          ctx,
          cx,
          cy,
          p.trail,
          p.color,
          p.kind === 'photon' ? 1.8 : 2.2,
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
            ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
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

      // 9. Aiming vector on drag
      const activeDrag = dragRef.current;
      if (activeDrag) {
        const sx = cx + activeDrag.startX;
        const sy = cy + activeDrag.startY;
        const ex = cx + activeDrag.currX;
        const ey = cy + activeDrag.currY;
        const color = launchKind === 'photon' ? '#7dd3fc' : '#34d399';

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Quiet GR telemetry whisper at cursor
      if (cursor && smoothDilationRef.current !== null) {
        const r = Math.hypot(cursor.x, cursor.y);
        const rInRs = r / rs;
        const z = computeRedshift(r, rs);
        const zone =
          rInRs <= 1.02
            ? 'Event Horizon · Escape > c'
            : rInRs <= 1.55
              ? 'Inside Photon Sphere (< 1.5 Rs)'
              : rInRs <= 3.0
                ? 'Inside ISCO (< 3 Rs · Unstable)'
                : 'Stable Orbit Zone';

        const zText = !Number.isFinite(z) || z > 99 ? '∞' : z.toFixed(2);
        const label = `${rInRs.toFixed(1)} Rs · ${zone} · Clock: ${smoothDilationRef.current.toFixed(2)}x · Redshift z: ${zText}`;

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(212, 212, 216, 0.78)';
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
    const prev = cursorPosRef.current;
    const vx = prev ? (pt.x - prev.x) * 0.25 : 0;
    const vy = prev ? (pt.y - prev.y) * 0.25 : 0;
    cursorPosRef.current = { x: pt.x, y: pt.y, vx, vy };

    // Moving cursor gently sheds real-physics dust/photons into the gravity well
    const rs = massToRadiusPx(SOLAR_MASSES);
    const r = Math.hypot(pt.x, pt.y);
    if (!drag && r > rs * 1.06 && Math.hypot(vx, vy) > 0.3) {
      let dvx = vx;
      let dvy = vy;
      if (launchKind === 'photon') {
        const spd = Math.hypot(vx, vy) || 1;
        dvx = (vx / spd) * C_SPEED;
        dvy = (vy / spd) * C_SPEED;
      } else if (Math.hypot(vx, vy) < 1.2) {
        // Blend with tangential orbital velocity for smooth spiraling dust
        const vOrb = Math.sqrt((0.5 * rs * C_SPEED * C_SPEED) / r) * 0.78;
        dvx = (-pt.y / r) * vOrb + vx * 0.4;
        dvy = (pt.x / r) * vOrb + vy * 0.4;
      }

      cursorDustRef.current.push({
        x: pt.x + (Math.random() - 0.5) * 6,
        y: pt.y + (Math.random() - 0.5) * 6,
        vx: dvx,
        vy: dvy,
        life: 0.95,
        size: 1.0 + Math.random() * 1.2,
        kind: launchKind,
        frozenAtHorizon: false,
      });
      if (cursorDustRef.current.length > 140) {
        cursorDustRef.current.shift();
      }
    }

    if (drag) {
      setDrag((p) => (p ? { ...p, currX: pt.x, currY: pt.y } : null));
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
      color: launchKind === 'photon' ? '#7dd3fc' : '#34d399',
    };

    particlesRef.current = [...particlesRef.current.slice(-24), newParticle];
    soundEngine.playSpaceLaunch(launchKind === 'photon');
    setDrag(null);
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        cursorPosRef.current = null;
      }}
      className="block h-[440px] sm:h-[540px] w-full cursor-crosshair touch-none"
    />
  );
}
