import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

type SandboxTab = 'gravity' | 'waves' | 'sort';

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export function HeroSandbox() {
  const [tab, setTab] = useState<SandboxTab>('gravity');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bodiesRef = useRef<Body[]>([
    { x: 0, y: -62, vx: 1.8, vy: 0, color: '#7dd3fc' },
    { x: 84, y: 12, vx: -0.2, vy: 1.5, color: '#c4b5fd' },
    { x: -72, y: 38, vx: 0.7, vy: -1.35, color: '#34d399' },
  ]);
  const ripplesRef = useRef<Ripple[]>([
    { x: 0.35, y: 0.5, r: 10, alpha: 0.7 },
    { x: 0.65, y: 0.5, r: 28, alpha: 0.6 },
  ]);
  const sortBarsRef = useRef<number[]>([64, 28, 92, 42, 78, 18, 86, 52, 34, 70, 48, 84]);
  const sortStateRef = useRef<{ i: number; j: number; timer: number }>({ i: 0, j: 0, timer: 0 });

  useEffect(() => {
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
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (tab === 'gravity') {
        const gm = 210;
        for (const b of bodiesRef.current) {
          const r2 = Math.max(220, b.x * b.x + b.y * b.y);
          const r = Math.sqrt(r2);
          b.vx += ((-gm * b.x) / (r2 * r)) * dt;
          b.vy += ((-gm * b.y) / (r2 * r)) * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (r > Math.max(w, h) * 0.7) {
            b.x = 0;
            b.y = -68;
            b.vx = 1.75;
            b.vy = 0;
          }

          ctx.fillStyle = b.color;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(cx + b.x, cy + b.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Central gravity well
        const sunGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 36);
        sunGlow.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
        sunGlow.addColorStop(0.45, 'rgba(251, 191, 36, 0.28)');
        sunGlow.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 36, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (tab === 'waves') {
        const nextRipples: Ripple[] = [];
        for (const rp of ripplesRef.current) {
          rp.r += 1.65 * dt;
          rp.alpha -= 0.0045 * dt;
          if (rp.alpha <= 0) continue;
          nextRipples.push(rp);

          ctx.strokeStyle = `rgba(125, 211, 252, ${rp.alpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(rp.x * w, rp.y * h, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (nextRipples.length < 3) {
          nextRipples.push({ x: 0.5, y: 0.5, r: 6, alpha: 0.65 });
        }
        ripplesRef.current = nextRipples;
      } else {
        // Live bubble-sort micro-visualizer
        const bars = sortBarsRef.current;
        const st = sortStateRef.current;
        st.timer += dt;
        if (st.timer > 8) {
          st.timer = 0;
          if (bars[st.j] > bars[st.j + 1]) {
            const tmp = bars[st.j];
            bars[st.j] = bars[st.j + 1];
            bars[st.j + 1] = tmp;
          }
          st.j++;
          if (st.j >= bars.length - 1 - st.i) {
            st.j = 0;
            st.i++;
            if (st.i >= bars.length - 1) {
              st.i = 0;
              sortBarsRef.current = [64, 28, 92, 42, 78, 18, 86, 52, 34, 70, 48, 84];
            }
          }
        }

        const pad = 28;
        const barW = (w - pad * 2) / bars.length - 4;
        for (let idx = 0; idx < bars.length; idx++) {
          const bh = (bars[idx] / 100) * (h - 68);
          const bx = pad + idx * (barW + 4);
          const by = h - 32 - bh;
          const isActive = idx === st.j || idx === st.j + 1;
          ctx.fillStyle = isActive ? '#7dd3fc' : 'rgba(161, 161, 170, 0.35)';
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, bh, 3);
          ctx.fill();
        }
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, [tab]);

  function handleCanvasClick(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    soundEngine.playPacketPing(0.75);

    if (tab === 'gravity') {
      const dx = (nx - 0.5) * rect.width;
      const dy = (ny - 0.5) * rect.height;
      const r = Math.max(30, Math.hypot(dx, dy));
      const vCirc = Math.sqrt(210 / r);
      bodiesRef.current = [
        ...bodiesRef.current.slice(-7),
        {
          x: dx,
          y: dy,
          vx: (-dy / r) * vCirc,
          vy: (dx / r) * vCirc,
          color: '#fbbf24',
        },
      ];
    } else if (tab === 'waves') {
      ripplesRef.current.push({ x: nx, y: ny, r: 6, alpha: 0.85 });
    } else {
      // Shuffle bars on click
      sortBarsRef.current = sortBarsRef.current
        .map((v) => ({ v, k: Math.random() }))
        .sort((a, b) => a.k - b.k)
        .map((o) => o.v);
      sortStateRef.current = { i: 0, j: 0, timer: 0 };
    }
  }

  const targetRoute =
    tab === 'gravity'
      ? '/simulations/orbits'
      : tab === 'waves'
        ? '/simulations/wifi'
        : '/simulations/sorting';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#09090d]/90 shadow-2xl shadow-black/70 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
        <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] p-0.5 text-[11px]">
          {(
            [
              { id: 'gravity', label: 'Gravity' },
              { id: 'waves', label: 'Waves' },
              { id: 'sort', label: 'Sort' },
            ] as { id: SandboxTab; label: string }[]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative rounded-md px-2.5 py-1 transition-colors ${
                  active ? 'text-zinc-950 font-medium' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-sandbox-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-zinc-100"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          to={targetRoute}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <span>Full Lab</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasClick}
          className="block h-[240px] sm:h-[270px] w-full cursor-pointer touch-none"
        />
        <span className="pointer-events-none absolute bottom-2.5 left-3.5 font-mono text-[10px] text-zinc-500">
          {tab === 'gravity'
            ? 'Click to spawn an orbiting planet'
            : tab === 'waves'
              ? 'Click anywhere to emit a wave'
              : 'Click to shuffle and re-sort'}
        </span>
      </div>
    </div>
  );
}
