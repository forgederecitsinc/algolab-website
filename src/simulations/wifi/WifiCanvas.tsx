import { useEffect, useRef } from 'react';

export type WifiBand = '2.4' | '5';

interface WifiCanvasProps {
  band: WifiBand;
  resetSignal: number;
}

interface DraggableNode {
  id: 'laptop' | 'phone' | 'wall';
  label: string;
  nx: number;
  ny: number;
}

interface Packet {
  targetId: 'laptop' | 'phone';
  progress: number;
  speed: number;
}

const INITIAL_NODES: DraggableNode[] = [
  { id: 'wall', label: 'Wall', nx: 0.5, ny: 0.5 },
  { id: 'laptop', label: 'Laptop', nx: 0.78, ny: 0.34 },
  { id: 'phone', label: 'Phone', nx: 0.72, ny: 0.68 },
];

const WALL_HALF_HEIGHT = 82;

/** Returns true if segment AB intersects segment CD */
function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const ccw = (p1x: number, p1y: number, p2x: number, p2y: number, p3x: number, p3y: number) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

function computeLinkMetrics(
  rx: number,
  ry: number,
  dx: number,
  dy: number,
  wx: number,
  wy: number,
  band: WifiBand,
): { dbm: number; mbps: number; quality: number; blocked: boolean } {
  const dist = Math.max(24, Math.hypot(dx - rx, dy - ry));
  const blocked = segmentsIntersect(
    rx,
    ry,
    dx,
    dy,
    wx,
    wy - WALL_HALF_HEIGHT,
    wx,
    wy + WALL_HALF_HEIGHT,
  );

  // Free-space path loss approximation + wall attenuation
  const baseLoss = band === '2.4' ? 28 + 15 * Math.log10(dist / 30) : 32 + 21 * Math.log10(dist / 30);
  const wallLoss = blocked ? (band === '2.4' ? 12 : 26) : 0;
  const dbm = Math.max(-95, Math.min(-28, Math.round(-(baseLoss + wallLoss))));

  // Map dBm (-95..-30) -> quality (0..1)
  const quality = Math.max(0, Math.min(1, (dbm + 92) / 56));
  const maxMbps = band === '2.4' ? 300 : 1200;
  const mbps = Math.round(maxMbps * Math.pow(quality, 1.35));

  return { dbm, mbps, quality, blocked };
}

export function WifiCanvas({ band, resetSignal }: WifiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodesRef = useRef<DraggableNode[]>(INITIAL_NODES.map((n) => ({ ...n })));
  const draggingIdRef = useRef<DraggableNode['id'] | null>(null);
  const packetsRef = useRef<Packet[]>([
    { targetId: 'laptop', progress: 0.1, speed: 0.012 },
    { targetId: 'laptop', progress: 0.55, speed: 0.012 },
    { targetId: 'phone', progress: 0.3, speed: 0.012 },
    { targetId: 'phone', progress: 0.78, speed: 0.012 },
  ]);

  useEffect(() => {
    nodesRef.current = INITIAL_NODES.map((n) => ({ ...n }));
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let time = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;
      time += dt;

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
      const rx = w * 0.2;
      const ry = h * 0.5;

      const wall = nodesRef.current.find((n) => n.id === 'wall')!;
      const wx = wall.nx * w;
      const wy = wall.ny * h;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Concentric radio wave rings with real-time wall shadow
      const waveCount = band === '2.4' ? 6 : 9;
      const waveSpeed = band === '2.4' ? 1.35 : 1.75;
      const maxRadius = Math.max(w, h) * 0.85;
      const waveColor = band === '2.4' ? '52, 211, 153' : '56, 189, 248';
      const arcSegments = 96;

      for (let i = 0; i < waveCount; i++) {
        const radius = ((time * waveSpeed + (i * maxRadius) / waveCount) % maxRadius) + 12;
        const fade = Math.max(0, 1 - radius / maxRadius);
        const baseAlpha = fade * 0.26;

        ctx.lineWidth = band === '2.4' ? 1.5 : 1.15;

        for (let s = 0; s < arcSegments; s++) {
          const a0 = (s / arcSegments) * Math.PI * 2;
          const a1 = ((s + 1) / arcSegments) * Math.PI * 2;
          const midA = (a0 + a1) * 0.5;
          const px = rx + Math.cos(midA) * radius;
          const py = ry + Math.sin(midA) * radius;

          const hitsWall = segmentsIntersect(
            rx,
            ry,
            px,
            py,
            wx,
            wy - WALL_HALF_HEIGHT,
            wx,
            wy + WALL_HALF_HEIGHT,
          );

          const alpha = hitsWall
            ? baseAlpha * (band === '2.4' ? 0.38 : 0.14)
            : baseAlpha;

          if (alpha < 0.01) continue;
          ctx.strokeStyle = `rgba(${waveColor}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(rx, ry, radius, a0, a1);
          ctx.stroke();
        }
      }

      // 2. Links & data packets to each device
      const devices = nodesRef.current.filter((n) => n.id !== 'wall') as (DraggableNode & {
        id: 'laptop' | 'phone';
      })[];

      const metricsById: Record<'laptop' | 'phone', ReturnType<typeof computeLinkMetrics>> = {
        laptop: computeLinkMetrics(rx, ry, devices[0].nx * w, devices[0].ny * h, wx, wy, band),
        phone: computeLinkMetrics(rx, ry, devices[1].nx * w, devices[1].ny * h, wx, wy, band),
      };

      for (const dev of devices) {
        const dx = dev.nx * w;
        const dy = dev.ny * h;
        const m = metricsById[dev.id];

        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle =
          m.quality > 0.25 ? 'rgba(161, 161, 170, 0.24)' : 'rgba(244, 63, 94, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.restore();
      }

      // Advance & draw packets
      for (const pkt of packetsRef.current) {
        const dev = devices.find((d) => d.id === pkt.targetId)!;
        const m = metricsById[pkt.targetId];
        const stepSpeed = (0.004 + m.quality * 0.014) * dt;
        pkt.progress = (pkt.progress + stepSpeed) % 1;

        if (m.quality > 0.06) {
          const dx = dev.nx * w;
          const dy = dev.ny * h;
          const px = rx + (dx - rx) * pkt.progress;
          const py = ry + (dy - ry) * pkt.progress;

          ctx.fillStyle = band === '2.4' ? '#34d399' : '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Draggable Wall
      ctx.save();
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(wx - 5, wy - WALL_HALF_HEIGHT, 10, WALL_HALF_HEIGHT * 2, 5);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(161, 161, 170, 0.75)';
      ctx.textAlign = 'center';
      ctx.fillText('Wall (drag)', wx, wy - WALL_HALF_HEIGHT - 10);
      ctx.restore();

      // 4. Router node
      ctx.save();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = band === '2.4' ? 'rgba(52, 211, 153, 0.7)' : 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(rx, ry, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = band === '2.4' ? '#34d399' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Router', rx, ry + 32);
      ctx.restore();

      // 5. Draggable Devices
      for (const dev of devices) {
        const dx = dev.nx * w;
        const dy = dev.ny * h;
        const m = metricsById[dev.id];

        ctx.save();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = m.quality > 0.25 ? '#71717a' : '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(dx, dy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = m.quality > 0.25 ? '#e4e4e7' : '#fda4af';
        ctx.beginPath();
        ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#e4e4e7';
        ctx.textAlign = 'center';
        ctx.fillText(dev.label, dx, dy + 28);

        ctx.fillStyle = m.quality > 0.25 ? '#a1a1aa' : '#fda4af';
        ctx.fillText(`${m.dbm} dBm · ${m.mbps} Mbps`, dx, dy + 43);
        ctx.restore();
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [band]);

  function getPointerNormalized(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      w: rect.width,
      h: rect.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = getPointerNormalized(e);
    for (const node of nodesRef.current) {
      const nx = node.nx * pt.w;
      const ny = node.ny * pt.h;
      const hitRadius = node.id === 'wall' ? 26 : 24;
      const dist =
        node.id === 'wall'
          ? Math.max(Math.abs(pt.x - nx), Math.max(0, Math.abs(pt.y - ny) - WALL_HALF_HEIGHT))
          : Math.hypot(pt.x - nx, pt.y - ny);
      if (dist <= hitRadius) {
        draggingIdRef.current = node.id;
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const id = draggingIdRef.current;
    if (!id) return;
    const pt = getPointerNormalized(e);
    const node = nodesRef.current.find((n) => n.id === id);
    if (!node) return;
    node.nx = Math.max(0.28, Math.min(0.92, pt.x / pt.w));
    node.ny = Math.max(0.14, Math.min(0.86, pt.y / pt.h));
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (draggingIdRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      draggingIdRef.current = null;
    }
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="block h-[420px] sm:h-[500px] w-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
