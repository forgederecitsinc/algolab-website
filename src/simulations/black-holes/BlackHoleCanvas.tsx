import { useEffect, useRef, useState } from 'react';
import {
  allocParticleId,
  C_SPEED,
  computeEscapeFractionC,
  computeTimeDilation,
  createAccretionDisk,
  massToRadiusKm,
  massToRadiusPx,
  stepParticle,
} from './physics';
import type {
  AccretionGrain,
  ParticleKind,
  SimParticle,
  TelemetrySnapshot,
} from './types';

interface BlackHoleCanvasProps {
  solarMasses: number;
  launchKind: ParticleKind;
  isPlaying: boolean;
  speedMultiplier: number;
  showAccretion: boolean;
  showGrid: boolean;
  showZones: boolean;
  particles: SimParticle[];
  onParticlesChange: React.Dispatch<React.SetStateAction<SimParticle[]>>;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
}

interface DragState {
  startX: number;
  startY: number;
  currX: number;
  currY: number;
}

export function BlackHoleCanvas({
  solarMasses,
  launchKind,
  isPlaying,
  speedMultiplier,
  showAccretion,
  showGrid,
  showZones,
  particles,
  onParticlesChange,
  onTelemetry,
}: BlackHoleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SimParticle[]>(particles);
  const accretionRef = useRef<AccretionGrain[]>(createAccretionDisk(190));
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const hoverRadiusRef = useRef<number | null>(null);

  useEffect(() => {
    particlesRef.current = particles;
  }, [particles]);

  useEffect(() => {
    dragRef.current = drag;
  }, [drag]);

  // Animation & physics loop
  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastTime);
      lastTime = now;
      const dt = (elapsed / 16.667) * speedMultiplier;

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
      const rs = massToRadiusPx(solarMasses);
      const boundsRadius = Math.hypot(cx, cy) + 80;

      // Step physics if playing
      if (isPlaying) {
        const current = particlesRef.current;
        const hasActive = current.some((p) => p.status === 'active');
        if (hasActive) {
          const updated = current.map((p) => stepParticle(p, rs, dt, boundsRadius));
          particlesRef.current = updated;
          onParticlesChange(updated);
        }

        // Rotate accretion disk
        if (showAccretion) {
          for (const grain of accretionRef.current) {
            grain.angle += grain.speed * dt;
          }
        }
      }

      // Compute telemetry for nearest active particle or hovered cursor
      const activeParticles = particlesRef.current.filter((p) => p.status === 'active');
      let refRadius = hoverRadiusRef.current;
      if (activeParticles.length > 0) {
        const lastActive = activeParticles[activeParticles.length - 1];
        refRadius = Math.hypot(lastActive.x, lastActive.y);
      }

      onTelemetry({
        schwarzschildRadiusPx: rs,
        schwarzschildRadiusKm: massToRadiusKm(solarMasses),
        photonSpherePx: rs * 1.5,
        iscoPx: rs * 3,
        trackedTimeDilation: refRadius !== null ? computeTimeDilation(refRadius, rs) : null,
        trackedEscapeFractionC: refRadius !== null ? computeEscapeFractionC(refRadius, rs) : null,
        activeCount: activeParticles.length,
        capturedCount: particlesRef.current.filter((p) => p.status === 'captured').length,
        escapedCount: particlesRef.current.filter((p) => p.status === 'escaped').length,
      });

      // --- DRAWING ---
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle radial backdrop glow
      const bgGlow = ctx.createRadialGradient(cx, cy, rs * 0.8, cx, cy, Math.max(w, h) * 0.55);
      bgGlow.addColorStop(0, 'rgba(139, 92, 246, 0.14)');
      bgGlow.addColorStop(0.35, 'rgba(56, 189, 248, 0.04)');
      bgGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // 1. Warped spacetime grid
      if (showGrid) {
        const spacing = 34;
        ctx.strokeStyle = 'rgba(161, 161, 170, 0.11)';
        ctx.lineWidth = 1;

        const warpPoint = (gx: number, gy: number): [number, number] => {
          const dx = gx - cx;
          const dy = gy - cy;
          const r = Math.hypot(dx, dy);
          if (r < 1) return [cx, cy];
          const pull = Math.min(r * 0.85, (rs * rs * 1.35) / Math.max(r, rs * 0.9));
          return [gx - (dx / r) * pull, gy - (dy / r) * pull];
        };

        for (let x = (w % spacing) / 2; x <= w; x += spacing) {
          ctx.beginPath();
          for (let y = 0; y <= h; y += 12) {
            const [wx, wy] = warpPoint(x, y);
            if (y === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }

        for (let y = (h % spacing) / 2; y <= h; y += spacing) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            const [wx, wy] = warpPoint(x, y);
            if (x === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }
      }

      // 2. Orbital zones (ISCO, Photon Sphere)
      if (showZones) {
        ctx.save();
        ctx.setLineDash([5, 5]);

        // ISCO (3 * Rs)
        ctx.beginPath();
        ctx.arc(cx, cy, rs * 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Photon sphere (1.5 * Rs)
        ctx.beginPath();
        ctx.arc(cx, cy, rs * 1.5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.fillText('3 Rs · ISCO', cx + rs * 3 + 6, cy - 4);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.fillText('1.5 Rs · Photon Sphere', cx + rs * 1.5 + 6, cy + 12);
        ctx.restore();
      }

      // 3. Accretion disk
      if (showAccretion) {
        for (const grain of accretionRef.current) {
          const gr = grain.radius * rs;
          const gx = cx + Math.cos(grain.angle) * gr;
          const gy = cy + Math.sin(grain.angle) * gr * 0.72; // slight tilt perspective
          const heat = Math.max(0, Math.min(1, 1 - (grain.radius - 1.65) / 3.8));
          const rCol = Math.round(251 - heat * 60);
          const gCol = Math.round(115 + heat * 120);
          const bCol = Math.round(60 + heat * 195);
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${grain.alpha})`;
          ctx.beginPath();
          ctx.arc(gx, gy, grain.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Particle trails & bodies
      for (const p of particlesRef.current) {
        if (p.trail.length > 1) {
          ctx.beginPath();
          for (let i = 0; i < p.trail.length; i++) {
            const pt = p.trail[i];
            if (i === 0) ctx.moveTo(cx + pt.x, cy + pt.y);
            else ctx.lineTo(cx + pt.x, cy + pt.y);
          }
          ctx.strokeStyle = p.status === 'captured' ? `${p.color}66` : `${p.color}cc`;
          ctx.lineWidth = p.kind === 'photon' ? 1.8 : 2;
          ctx.stroke();
        }

        if (p.status === 'active') {
          const px = cx + p.x;
          const py = cy + p.y;
          ctx.save();
          ctx.translate(px, py);

          if (p.kind === 'photon') {
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Stretch radially toward the black hole to illustrate tidal spaghettification
            const radialAngle = Math.atan2(p.y, p.x);
            ctx.rotate(radialAngle);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.5 * p.stretch, 4.5 / Math.sqrt(p.stretch), 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 5. Event Horizon (drawn on top of inner accretion disk)
      const horizonGlow = ctx.createRadialGradient(cx, cy, rs * 0.85, cx, cy, rs * 1.45);
      horizonGlow.addColorStop(0, 'rgba(0, 0, 0, 1)');
      horizonGlow.addColorStop(0.72, 'rgba(139, 92, 246, 0.55)');
      horizonGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, rs * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#030305';
      ctx.beginPath();
      ctx.arc(cx, cy, rs, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 6. Drag-to-launch aim arrow
      const activeDrag = dragRef.current;
      if (activeDrag) {
        const sx = cx + activeDrag.startX;
        const sy = cy + activeDrag.startY;
        const ex = cx + activeDrag.currX;
        const ey = cy + activeDrag.currY;

        ctx.save();
        ctx.strokeStyle = launchKind === 'photon' ? '#38bdf8' : '#34d399';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = launchKind === 'photon' ? '#38bdf8' : '#34d399';
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [
    solarMasses,
    isPlaying,
    speedMultiplier,
    showAccretion,
    showGrid,
    showZones,
    launchKind,
    onParticlesChange,
    onTelemetry,
  ]);

  function toSimCoords(e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = toSimCoords(e);
    const rs = massToRadiusPx(solarMasses);
    if (Math.hypot(pt.x, pt.y) <= rs * 1.05) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ startX: pt.x, startY: pt.y, currX: pt.x, currY: pt.y });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = toSimCoords(e);
    hoverRadiusRef.current = Math.hypot(pt.x, pt.y);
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

    // Default tangential/inward aim if user just clicks without dragging far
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
      // Auto-suggest near-circular orbital velocity
      const r = Math.max(1, Math.hypot(drag.startX, drag.startY));
      const rs = massToRadiusPx(solarMasses);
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

    onParticlesChange((prev) => [...prev.slice(-28), newParticle]);
    setDrag(null);
  }

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          hoverRadiusRef.current = null;
        }}
        className="block h-[380px] sm:h-[460px] w-full cursor-crosshair touch-none"
      />
      <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-zinc-800/90 bg-zinc-950/80 px-2.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
        Click &amp; drag anywhere to launch {launchKind === 'photon' ? 'a light ray' : 'a probe'}
      </div>
    </div>
  );
}
