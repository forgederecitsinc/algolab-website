import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type HeadphoneMode = 'music' | 'anc';

interface HeadphonesCanvasProps {
  mode: HeadphoneMode;
  resetSignal: number;
}

interface AirMolecule {
  nx: number;
  ny: number;
  size: number;
  alpha: number;
}

const AIR_MOLECULES: AirMolecule[] = Array.from({ length: 340 }, () => ({
  nx: 0.28 + Math.random() * 0.56,
  ny: 0.16 + Math.random() * 0.68,
  size: 0.8 + Math.random() * 1.1,
  alpha: 0.25 + Math.random() * 0.5,
}));

export function HeadphonesCanvas({ mode, resetSignal }: HeadphonesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetFreqRef = useRef<number>(180);
  const freqRef = useRef<number>(180);
  const targetAmpRef = useRef<number>(1.0);
  const ampRef = useRef<number>(1.0);
  const hoverZoneRef = useRef<string | null>(null);

  useEffect(() => {
    targetFreqRef.current = 180;
    targetAmpRef.current = 1.0;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let phase = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      // Smoothly interpolate frequency & amplitude
      freqRef.current += (targetFreqRef.current - freqRef.current) * Math.min(1, 0.14 * dt);
      ampRef.current += (targetAmpRef.current - ampRef.current) * Math.min(1, 0.14 * dt);

      const visualSpeed = 0.045 + ((freqRef.current - 60) / 420) * 0.095;
      phase += visualSpeed * dt;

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
      const cy = h * 0.5;
      const driverX = w * 0.22;
      const earX = w * 0.88;
      const excursion = 11 * ampRef.current * Math.sin(phase);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle longitudinal pressure wave bands
      const waveStart = driverX + 26;
      const waveSpan = earX - 36 - waveStart;
      const k = 0.025 + ((freqRef.current - 60) / 420) * 0.032;

      if (mode === 'music') {
        const bandCount = 5;
        for (let b = 0; b < bandCount; b++) {
          const progress = ((phase / (Math.PI * 2) + b / bandCount) % 1 + 1) % 1;
          const bx = waveStart + progress * waveSpan;
          const fade = Math.sin(progress * Math.PI) * 0.16 * ampRef.current;
          const grad = ctx.createLinearGradient(bx - 26, 0, bx + 26, 0);
          grad.addColorStop(0, 'rgba(125, 211, 252, 0)');
          grad.addColorStop(0.5, `rgba(125, 211, 252, ${fade})`);
          grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(bx - 26, h * 0.14, 52, h * 0.72);
        }
      } else {
        // ANC: Outside noise (rose) + Inverted anti-noise (sky) canceling toward the ear
        const bandCount = 4;
        for (let b = 0; b < bandCount; b++) {
          const progress = ((phase / (Math.PI * 2) + b / bandCount) % 1 + 1) % 1;
          const bx = waveStart + progress * waveSpan;
          const cancelFade = Math.max(0, 1 - progress * 1.15);
          const grad = ctx.createLinearGradient(bx - 22, 0, bx + 22, 0);
          grad.addColorStop(0, 'rgba(251, 113, 133, 0)');
          grad.addColorStop(0.5, `rgba(251, 113, 133, ${0.14 * cancelFade})`);
          grad.addColorStop(1, 'rgba(251, 113, 133, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(bx - 22, h * 0.14, 44, h * 0.72);
        }
      }

      // 2. Air molecules oscillating longitudinally
      for (const m of AIR_MOLECULES) {
        const baseX = m.nx * w;
        const baseY = m.ny * h;
        const distFromDriver = Math.max(0, baseX - driverX);
        const progress = Math.min(1, distFromDriver / Math.max(1, waveSpan));

        let displacement = 0;
        let compression = 0;

        if (mode === 'music') {
          const localPhase = phase - distFromDriver * k;
          displacement = Math.sin(localPhase) * 9 * ampRef.current;
          compression = Math.cos(localPhase);
        } else {
          // Outside noise wave + 180-deg inverted anti-noise wave canceling out
          const noisePhase = phase - distFromDriver * k;
          const antiPhase = noisePhase + Math.PI;
          const cancelFactor = Math.min(1, progress * 1.35);
          const netWave = Math.sin(noisePhase) + Math.sin(antiPhase) * cancelFactor;
          displacement = netWave * 8 * ampRef.current;
          compression = netWave;
        }

        const px = baseX + displacement;
        const isCompressed = compression > 0.25;
        ctx.fillStyle =
          mode === 'anc' && progress > 0.65
            ? `rgba(161, 161, 170, ${m.alpha * 0.65})`
            : isCompressed
              ? mode === 'music'
                ? `rgba(125, 211, 252, ${m.alpha})`
                : `rgba(251, 113, 133, ${m.alpha})`
              : `rgba(161, 161, 170, ${m.alpha * 0.55})`;

        ctx.beginPath();
        ctx.arc(px, baseY, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Permanent Magnet (back housing)
      ctx.save();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(driverX - 66, cy - 42, 40, 84, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#71717a';
      ctx.textAlign = 'center';
      ctx.fillText('Magnet', driverX - 46, cy + 58);
      ctx.restore();

      // 4. Voice Coil (oscillating copper/amber cylinder)
      const coilX = driverX - 30 + excursion;
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(coilX, cy - 22, 24, 44, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5. Flexible Diaphragm / Cone
      const coneTipX = driverX - 6 + excursion;
      const coneRimX = driverX + 18;
      ctx.save();
      ctx.strokeStyle = mode === 'music' ? '#7dd3fc' : '#fda4af';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(coneRimX, cy - 88);
      ctx.quadraticCurveTo(coneTipX, cy, coneRimX, cy + 88);
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.textAlign = 'center';
      ctx.fillText('Diaphragm', driverX + 12, cy + 108);
      ctx.restore();

      // 6. Listener / Eardrum on the right
      const earVibration = mode === 'music' ? Math.sin(phase - waveSpan * k) * 4 * ampRef.current : 0;
      ctx.save();
      ctx.strokeStyle = mode === 'anc' ? 'rgba(52, 211, 153, 0.7)' : 'rgba(125, 211, 252, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(earX + earVibration, cy, 24, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e4e4e7';
      ctx.textAlign = 'center';
      ctx.fillText('Eardrum', earX, cy + 44);
      ctx.fillStyle = mode === 'anc' ? '#34d399' : '#71717a';
      ctx.fillText(mode === 'anc' ? 'Quiet (Canceled)' : `${Math.round(freqRef.current)} Hz`, earX, cy + 60);
      ctx.restore();

      // 7. Quiet corner whisper
      const info =
        hoverZoneRef.current ??
        (mode === 'music'
          ? `Audio Signal: ${Math.round(freqRef.current)} Hz · Amplitude ${Math.round(ampRef.current * 100)}%`
          : 'Active Noise Cancellation · Inverted anti-wave flattens ambient noise');
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.74)';
      ctx.fillText(info, 16, h - 16);

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    // Map vertical cursor position to frequency (60..480 Hz) and horizontal to amplitude
    targetFreqRef.current = Math.round(60 + (1 - Math.max(0, Math.min(1, ny))) * 420);
    targetAmpRef.current = 0.45 + Math.max(0, Math.min(1, nx)) * 0.75;

    if (nx < 0.3) {
      hoverZoneRef.current = 'Voice Coil & Magnet · Lorentz force oscillates the diaphragm';
    } else if (nx > 0.78) {
      hoverZoneRef.current = 'Eardrum · Senses tiny air-pressure oscillations as sound';
    } else {
      hoverZoneRef.current = null;
    }
  }

  function handlePointerDown() {
    soundEngine.playHeadphoneTone(freqRef.current);
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={() => {
        hoverZoneRef.current = null;
      }}
      className="block h-[420px] sm:h-[500px] w-full cursor-pointer touch-none"
    />
  );
}
