import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type RenderMode = 'standard' | 'ray-tracing';

interface PlayStationCanvasProps {
  mode: RenderMode;
  resetSignal: number;
}

interface PipelinePacket {
  lane: 'input' | 'ssd' | 'render' | 'display';
  progress: number;
  speed: number;
  color: string;
  boosted?: boolean;
}

interface StageInfo {
  id: 'dualsense' | 'ssd' | 'apu' | 'display';
  label: string;
  sublabel: string;
  nx: number;
  ny: number;
  detail: string;
}

const STAGES: StageInfo[] = [
  {
    id: 'dualsense',
    label: 'DualSense',
    sublabel: 'Input · Haptics',
    nx: 0.14,
    ny: 0.34,
    detail: 'DualSense · Polls sticks & triggers up to 250 Hz and sends haptics back',
  },
  {
    id: 'ssd',
    label: 'Custom SSD',
    sublabel: '5.5 GB/s · Kraken',
    nx: 0.14,
    ny: 0.68,
    detail: 'Custom NVMe SSD · Hardware decompression streams assets straight to RAM',
  },
  {
    id: 'apu',
    label: 'Zen 2 + RDNA 2',
    sublabel: 'CPU · GPU · GDDR6',
    nx: 0.50,
    ny: 0.50,
    detail: 'Unified 16 GB GDDR6 APU · Runs physics on Zen 2 & shades frames on RDNA 2',
  },
  {
    id: 'display',
    label: '4K Display',
    sublabel: 'HDMI 2.1 Output',
    nx: 0.84,
    ny: 0.50,
    detail: 'HDMI 2.1 Output · Presents completed frames at 60–120 FPS',
  },
];

// Simple 3D octahedron vertices & edges for the live rendered frame preview
const VERTICES_3D: [number, number, number][] = [
  [0, 1.15, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.15, 0],
];

const EDGES_3D: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

function drawBezierPoint(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  t: number,
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * p0x + 2 * mt * t * cx + t * t * p1x,
    mt * mt * p0y + 2 * mt * t * cy + t * t * p1y,
  ];
}

export function PlayStationCanvas({ mode, resetSignal }: PlayStationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const packetsRef = useRef<PipelinePacket[]>([
    { lane: 'input', progress: 0.15, speed: 0.012, color: '#7dd3fc' },
    { lane: 'ssd', progress: 0.25, speed: 0.015, color: '#34d399' },
    { lane: 'ssd', progress: 0.72, speed: 0.015, color: '#34d399' },
    { lane: 'render', progress: 0.12, speed: 0.014, color: '#a78bfa' },
    { lane: 'render', progress: 0.58, speed: 0.014, color: '#a78bfa' },
    { lane: 'display', progress: 0.35, speed: 0.016, color: '#fbbf24' },
  ]);
  const spinBoostRef = useRef<number>(0);
  const apuPulseRef = useRef<number>(0);
  const hoveredStageRef = useRef<StageInfo | null>(null);
  const lastSoundRef = useRef<number>(0);

  useEffect(() => {
    spinBoostRef.current = 0;
    apuPulseRef.current = 0;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let angle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      spinBoostRef.current = Math.max(0, spinBoostRef.current - 0.04 * dt);
      apuPulseRef.current = Math.max(0, apuPulseRef.current - 0.03 * dt);
      const speedScale = mode === 'ray-tracing' ? 0.82 : 1.05;
      angle += (0.018 + spinBoostRef.current * 0.05) * speedScale * dt;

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

      const pos = (s: StageInfo): [number, number] => [s.nx * w, s.ny * h];
      const [dsX, dsY] = pos(STAGES[0]);
      const [ssdX, ssdY] = pos(STAGES[1]);
      const [apuX, apuY] = pos(STAGES[2]);
      const [dispX, dispY] = pos(STAGES[3]);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Curved data conduits
      const conduits: {
        p0: [number, number];
        cp: [number, number];
        p1: [number, number];
      }[] = [
        { p0: [dsX, dsY], cp: [(dsX + apuX) * 0.5, dsY], p1: [apuX, apuY] },
        { p0: [ssdX, ssdY], cp: [(ssdX + apuX) * 0.5, ssdY], p1: [apuX, apuY] },
        { p0: [apuX, apuY], cp: [(apuX + dispX) * 0.5, apuY], p1: [dispX, dispY] },
      ];

      ctx.save();
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
      ctx.lineWidth = 1.4;
      for (const c of conduits) {
        ctx.beginPath();
        ctx.moveTo(c.p0[0], c.p0[1]);
        ctx.quadraticCurveTo(c.cp[0], c.cp[1], c.p1[0], c.p1[1]);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Flowing pipeline packets with smooth fading tails
      const nextPackets: PipelinePacket[] = [];
      for (const pkt of packetsRef.current) {
        const rate = pkt.speed * (mode === 'ray-tracing' && pkt.lane === 'render' ? 0.78 : 1.0) * dt;
        const prev = pkt.progress;
        pkt.progress += rate;

        if (pkt.progress >= 1) {
          if (pkt.boosted) {
            if (pkt.lane === 'input') {
              nextPackets.push({
                lane: 'render',
                progress: 0,
                speed: 0.018,
                color: mode === 'ray-tracing' ? '#c4b5fd' : '#7dd3fc',
                boosted: true,
              });
              apuPulseRef.current = 1;
            } else if (pkt.lane === 'render') {
              spinBoostRef.current = Math.min(1.5, spinBoostRef.current + 0.7);
              if (now - lastSoundRef.current > 180) {
                lastSoundRef.current = now;
                soundEngine.playPacketPing(mode === 'ray-tracing' ? 0.85 : 0.6);
              }
            }
            continue;
          }
          pkt.progress = pkt.progress % 1;
        }
        if (prev < 1) {
          nextPackets.push(pkt);
        }

        const c =
          pkt.lane === 'input'
            ? conduits[0]
            : pkt.lane === 'ssd'
              ? conduits[1]
              : conduits[2];

        const tHead = Math.min(1, pkt.progress);
        const tTail = Math.max(0, tHead - 0.11);
        const [hx, hy] = drawBezierPoint(c.p0[0], c.p0[1], c.cp[0], c.cp[1], c.p1[0], c.p1[1], tHead);
        const [tx, ty] = drawBezierPoint(c.p0[0], c.p0[1], c.cp[0], c.cp[1], c.p1[0], c.p1[1], tTail);

        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, pkt.color);

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = pkt.boosted ? 3 : 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.fillStyle = pkt.color;
        ctx.shadowColor = pkt.color;
        ctx.shadowBlur = pkt.boosted ? 12 : 6;
        ctx.beginPath();
        ctx.arc(hx, hy, pkt.boosted ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      packetsRef.current = nextPackets;

      // 3. Draw hardware stages
      for (const stage of STAGES) {
        const [sx, sy] = pos(stage);
        const isHovered = hoveredStageRef.current?.id === stage.id;

        if (stage.id === 'display') {
          // Live 3D rendered viewport inside the Display stage
          const boxW = Math.min(126, w * 0.22);
          const boxH = 92;
          ctx.save();
          ctx.fillStyle = '#09090b';
          ctx.strokeStyle = isHovered ? '#e4e4e7' : '#3f3f46';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH, 10);
          ctx.fill();
          ctx.stroke();

          // Project & draw rotating 3D octahedron
          const scale = 24;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const tilt = 0.42;
          const cosT = Math.cos(tilt);
          const sinT = Math.sin(tilt);

          const projected = VERTICES_3D.map(([vx, vy, vz]) => {
            const x1 = vx * cosA - vz * sinA;
            const z1 = vx * sinA + vz * cosA;
            const y2 = vy * cosT - z1 * sinT;
            const z2 = vy * sinT + z1 * cosT;
            const persp = 3.2 / (3.2 - z2);
            return [sx + x1 * scale * persp, sy + y2 * scale * persp];
          });

          if (mode === 'ray-tracing') {
            // Subtle ray-traced reflection glow under the 3D object
            const rtGlow = ctx.createRadialGradient(sx, sy + 10, 4, sx, sy + 10, 38);
            rtGlow.addColorStop(0, 'rgba(167, 139, 250, 0.25)');
            rtGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
            ctx.fillStyle = rtGlow;
            ctx.beginPath();
            ctx.arc(sx, sy + 10, 38, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.strokeStyle = mode === 'ray-tracing' ? '#c4b5fd' : '#7dd3fc';
          ctx.lineWidth = 1.3;
          ctx.lineJoin = 'round';
          for (const [a, b] of EDGES_3D) {
            ctx.beginPath();
            ctx.moveTo(projected[a][0], projected[a][1]);
            ctx.lineTo(projected[b][0], projected[b][1]);
            ctx.stroke();
          }

          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillStyle = '#e4e4e7';
          ctx.textAlign = 'center';
          ctx.fillText(stage.label, sx, sy + boxH / 2 + 18);
          ctx.fillStyle = '#71717a';
          ctx.fillText(mode === 'ray-tracing' ? '4K · Ray Traced' : '4K · 60–120 FPS', sx, sy + boxH / 2 + 33);
          ctx.restore();
          continue;
        }

        // Standard chip/controller node
        const radius = stage.id === 'apu' ? 24 : 18;
        const pulse = stage.id === 'apu' ? apuPulseRef.current : 0;

        if (pulse > 0.02) {
          ctx.save();
          ctx.strokeStyle = `rgba(125, 211, 252, ${pulse * 0.45})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, radius + 8 + (1 - pulse) * 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = isHovered ? '#e4e4e7' : '#52525b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const dotColor =
          stage.id === 'dualsense'
            ? '#7dd3fc'
            : stage.id === 'ssd'
              ? '#34d399'
              : '#a78bfa';
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#e4e4e7';
        ctx.textAlign = 'center';
        ctx.fillText(stage.label, sx, sy + radius + 18);
        ctx.fillStyle = '#71717a';
        ctx.fillText(stage.sublabel, sx, sy + radius + 33);
        ctx.restore();
      }

      // 4. Quiet corner detail whisper on hover
      if (hoveredStageRef.current) {
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(212, 212, 216, 0.78)';
        ctx.fillText(hoveredStageRef.current.detail, 16, h - 16);
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    let found: StageInfo | null = null;
    for (const s of STAGES) {
      const sx = s.nx * rect.width;
      const sy = s.ny * rect.height;
      const hit = s.id === 'display' ? 68 : 34;
      if (Math.hypot(px - sx, py - sy) <= hit) {
        found = s;
        break;
      }
    }
    hoveredStageRef.current = found;
  }

  function handlePointerDown() {
    // Send a player input impulse from DualSense -> APU -> Display
    soundEngine.playClick();
    packetsRef.current = [
      ...packetsRef.current.slice(-18),
      {
        lane: 'input',
        progress: 0,
        speed: 0.024,
        color: '#38bdf8',
        boosted: true,
      },
    ];
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={() => {
        hoveredStageRef.current = null;
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
