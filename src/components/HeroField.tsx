import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: 'sky' | 'violet' | 'emerald';
}

const INITIAL_NODES: Node[] = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 0.173) % 1,
  y: (i * 0.291) % 1,
  vx: ((i % 2 === 0 ? 1 : -1) * (0.00018 + (i % 5) * 0.00005)),
  vy: ((i % 3 === 0 ? 1 : -1) * (0.00015 + (i % 4) * 0.00004)),
  r: 1.1 + (i % 3) * 0.55,
  hue: i % 3 === 0 ? 'sky' : i % 3 === 1 ? 'violet' : 'emerald',
}));

export function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = INITIAL_NODES.map((n) => ({ ...n }));
    let frameId = 0;
    let lastNow = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(32, now - lastNow) / 16.667;
      lastNow = now;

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

      if (!prefersReduced) {
        for (const n of nodes) {
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          if (n.x < 0 || n.x > 1) n.vx *= -1;
          if (n.y < 0 || n.y > 1) n.vy *= -1;

          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - n.x;
            const dy = pointerRef.current.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.02 && dist < 0.28) {
              n.x += dx * 0.004 * dt;
              n.y += dy * 0.004 * dt;
            }
          }
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle hairline connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x * w;
        const ay = a.y * h;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * w;
          const by = b.y * h;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.14;
            ctx.strokeStyle = `rgba(161, 161, 170, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }

      // Nodes
      for (const n of nodes) {
        const nx = n.x * w;
        const ny = n.y * h;
        ctx.fillStyle =
          n.hue === 'sky'
            ? 'rgba(125, 211, 252, 0.55)'
            : n.hue === 'violet'
              ? 'rgba(196, 181, 253, 0.5)'
              : 'rgba(110, 231, 183, 0.45)';
        ctx.beginPath();
        ctx.arc(nx, ny, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReduced) {
        frameId = window.requestAnimationFrame(draw);
      }
    };

    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="absolute inset-0 h-full w-full opacity-80"
    />
  );
}
