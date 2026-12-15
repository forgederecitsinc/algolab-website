import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type WifiBand = '2.4' | '5';

interface WifiCanvasProps {
  band: WifiBand;
  resetSignal: number;
}

interface DraggableNode {
  id: 'laptop' | 'phone' | 'wall';
  label: string;
  targetNx: number;
  targetNy: number;
  nx: number;
  ny: number;
}

interface Packet {
  targetId: 'laptop' | 'phone';
  progress: number;
}

const INITIAL_NODES: DraggableNode[] = [
  { id: 'wall', label: 'Wall', targetNx: 0.5, targetNy: 0.5, nx: 0.5, ny: 0.5 },
  { id: 'laptop', label: 'Laptop', targetNx: 0.78, targetNy: 0.34, nx: 0.78, ny: 0.34 },
  { id: 'phone', label: 'Phone', targetNx: 0.72, targetNy: 0.68, nx: 0.72, ny: 0.68 },
];

const WALL_HALF_HEIGHT = 82;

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
): { dbm: number; mbps: number; quality: number } {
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

  const baseLoss =
    band === '2.4' ? 28 + 15 * Math.log10(dist / 30) : 32 + 21 * Math.log10(dist / 30);
  const wallLoss = blocked ? (band === '2.4' ? 12 : 26) : 0;
  const dbm = Math.max(-95, Math.min(-28, Math.round(-(baseLoss + wallLoss))));

  const quality = Math.max(0, Math.min(1, (dbm + 92) / 56));
  const maxMbps = band === '2.4' ? 300 : 1200;
  const mbps = Math.round(maxMbps * Math.pow(quality, 1.35));

  return { dbm, mbps, quality };
}

export function WifiCanvas({ band, resetSignal }: WifiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodesRef = useRef<DraggableNode[]>(INITIAL_NODES.map((n) => ({ ...n })));
  const draggingIdRef = useRef<DraggableNode['id'] | null>(null);
  const smoothMetricsRef = useRef<Record<'laptop' | 'phone', { dbm: number; mbps: number }>>({
    laptop: { dbm: -55, mbps: 600 },
    phone: { dbm: -55, mbps: 600 },
  });
  const packetsRef = useRef<Packet[]>([
    { targetId: 'laptop', progress: 0.1 },
    { targetId: 'laptop', progress: 0.55 },
    { targetId: 'phone', progress: 0.3 },
    { targetId: 'phone', progress: 0.78 },
  ]);
  const lastPingRef = useRef<number>(0);

  useEffect(() => {
    for (const init of INITIAL_NODES) {
      const node = nodesRef.current.find((n) => n.id === init.id);
      if (node) {
        node.targetNx = init.targetNx;
        node.targetNy = init.targetNy;
      }
    }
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

      // Smoothly interpolate node positions
      const lerpAlpha = Math.min(1, 0.22 * dt);
      for (const node of nodesRef.current) {
        node.nx += (node.targetNx - node.nx) * lerpAlpha;
        node.ny += (node.targetNy - node.ny) * lerpAlpha;
      }

      const wall = nodesRef.current.find((n) => n.id === 'wall')!;
      const wx = wall.nx * w;
      const wy = wall.ny * h;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Soft water-ripple radio waves
      const waveCount = band === '2.4' ? 6 : 9;
      const waveSpeed = band === '2.4' ? 1.15 : 1.55;
      const maxRadius = Math.max(w, h) * 0.88;
      const waveColor = band === '2.4' ? '52, 211, 153' : '125, 211, 252';

      // Soft ambient router aura
      const aura = ctx.createRadialGradient(rx, ry, 8, rx, ry, maxRadius * 0.48);
      aura.addColorStop(0, `rgba(${waveColor}, 0.11)`);
      aura.addColorStop(0.5, `rgba(${waveColor}, 0.03)`);
      aura.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(rx, ry, maxRadius * 0.48, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < waveCount; i++) {
        const radius = ((time * waveSpeed + (i * maxRadius) / waveCount) % maxRadius) + 14;
        const fade = Math.pow(Math.max(0, 1 - radius / maxRadius), 1.45);
        const alpha = fade * 0.30;
        if (alpha < 0.008) continue;

        // Soft glowing band + crisp inner crest
        ctx.strokeStyle = `rgba(${waveColor}, ${alpha * 0.35})`;
        ctx.lineWidth = band === '2.4' ? 8 : 5;
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${waveColor}, ${alpha})`;
        ctx.lineWidth = band === '2.4' ? 1.4 : 1.05;
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Smooth acoustic/RF shadow cone cast behind the wall
      const topY = wy - WALL_HALF_HEIGHT;
      const botY = wy + WALL_HALF_HEIGHT;
      const topAngle = Math.atan2(topY - ry, wx - rx);
      const botAngle = Math.atan2(botY - ry, wx - rx);
      const farDist = Math.max(w, h) * 1.5;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wx, topY);
      ctx.lineTo(rx + Math.cos(topAngle) * farDist, ry + Math.sin(topAngle) * farDist);
      ctx.lineTo(rx + Math.cos(botAngle) * farDist, ry + Math.sin(botAngle) * farDist);
      ctx.lineTo(wx, botY);
      ctx.closePath();
      ctx.fillStyle = band === '2.4' ? 'rgba(9, 9, 11, 0.56)' : 'rgba(9, 9, 11, 0.84)';
      ctx.fill();
      ctx.restore();

      // Subtle reflected wave ripples bouncing gently off the front face of the wall
      const wallDist = Math.hypot(wx - rx, wy - ry);
      const mirrorX = rx + 2 * (wx - rx);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, wx, h);
      ctx.clip();
      for (let i = 0; i < 4; i++) {
        const refRadius = ((time * waveSpeed + (i * maxRadius) / 4) % maxRadius) + 14;
        if (refRadius <= wallDist) continue;
        const fade = Math.pow(Math.max(0, 1 - refRadius / maxRadius), 1.6);
        const alpha = fade * 0.14;
        if (alpha < 0.008) continue;
        ctx.strokeStyle = `rgba(${waveColor}, ${alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(mirrorX, ry, refRadius, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Links & smooth comet-tail data packets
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

        const sm = smoothMetricsRef.current[dev.id];
        sm.dbm += (m.dbm - sm.dbm) * Math.min(1, 0.2 * dt);
        sm.mbps += (m.mbps - sm.mbps) * Math.min(1, 0.2 * dt);

        ctx.save();
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle =
          m.quality > 0.25 ? 'rgba(161, 161, 170, 0.20)' : 'rgba(244, 63, 94, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.restore();
      }

      const pktColor = band === '2.4' ? '#34d399' : '#7dd3fc';
      for (const pkt of packetsRef.current) {
        const dev = devices.find((d) => d.id === pkt.targetId)!;
        const m = metricsById[pkt.targetId];
        const stepSpeed = (0.004 + m.quality * 0.013) * dt;
        const prevProgress = pkt.progress;
        pkt.progress = (pkt.progress + stepSpeed) % 1;

        if (pkt.progress < prevProgress && m.quality > 0.12 && now - lastPingRef.current > 420) {
          lastPingRef.current = now;
          soundEngine.playPacketPing(m.quality);
        }

        if (m.quality > 0.06) {
          const dx = dev.nx * w;
          const dy = dev.ny * h;
          const tHead = pkt.progress;
          const tTail = Math.max(0, tHead - 0.08);
          const hx = rx + (dx - rx) * tHead;
          const hy = ry + (dy - ry) * tHead;
          const tx = rx + (dx - rx) * tTail;
          const ty = ry + (dy - ry) * tTail;

          const grad = ctx.createLinearGradient(tx, ty, hx, hy);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, pktColor);

          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          ctx.fillStyle = pktColor;
          ctx.shadowColor = pktColor;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. Draggable Wall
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

      // 5. Router node
      ctx.save();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = band === '2.4' ? 'rgba(52, 211, 153, 0.7)' : 'rgba(125, 211, 252, 0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(rx, ry, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pktColor;
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Router', rx, ry + 32);
      ctx.restore();

      // 6. Draggable Devices
      for (const dev of devices) {
        const dx = dev.nx * w;
        const dy = dev.ny * h;
        const m = metricsById[dev.id];
        const sm = smoothMetricsRef.current[dev.id];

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
        ctx.fillText(`${Math.round(sm.dbm)} dBm · ${Math.round(sm.mbps)} Mbps`, dx, dy + 43);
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
    node.targetNx = Math.max(0.28, Math.min(0.92, pt.x / pt.w));
    node.targetNy = Math.max(0.14, Math.min(0.86, pt.y / pt.h));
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
