import { useEffect, useRef } from 'react';
import { soundEngine } from '../../audio/soundEngine';

export type EngineMode = 'single' | 'four';

interface EngineCanvasProps {
  mode: EngineMode;
  resetSignal: number;
}

const FIRING_OFFSETS = [0, Math.PI, Math.PI * 3, Math.PI * 2]; // 1-3-4-2 phase offsets

export function EngineCanvas({ mode, resetSignal }: EngineCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rpmTargetRef = useRef<number>(1800);
  const rpmRef = useRef<number>(1800);
  const lastPulseRef = useRef<number>(0);

  useEffect(() => {
    rpmTargetRef.current = 1800;
  }, [resetSignal]);

  useEffect(() => {
    let frameId = 0;
    let crankAngle = 0;
    let lastNow = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = Math.min(32, now - lastNow);
      lastNow = now;
      const dt = elapsed / 16.667;

      rpmRef.current += (rpmTargetRef.current - rpmRef.current) * Math.min(1, 0.14 * dt);
      const omega = 0.025 + (rpmRef.current / 6000) * 0.14;
      crankAngle = (crankAngle + omega * dt) % (Math.PI * 4);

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

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cylCount = mode === 'single' ? 1 : 4;
      const spacing = mode === 'single' ? 0 : Math.min(135, w * 0.19);
      const startX = w * 0.5 - ((cylCount - 1) * spacing) / 2;

      const drawCylinder = (cx: number, phaseOffset: number, label?: string) => {
        const theta = (crankAngle + phaseOffset) % (Math.PI * 4);
        // 0..PI = Intake, PI..2PI = Compression, 2PI..3PI = Power, 3PI..4PI = Exhaust
        const strokeIdx = Math.floor(theta / Math.PI);
        const strokeProgress = (theta % Math.PI) / Math.PI;

        const crankY = h * 0.72;
        const crankR = 36;
        const rodLen = 96;
        const cylW = mode === 'single' ? 92 : 68;
        const topDeadCenter = crankY - crankR - rodLen;

        const pinX = cx + Math.sin(theta) * crankR;
        const pinY = crankY - Math.cos(theta) * crankR;
        const pistonY = pinY - Math.sqrt(Math.max(100, rodLen * rodLen - (pinX - cx) ** 2));

        // Chamber fill color by stroke
        const chamberTop = topDeadCenter - 36;
        const chamberH = Math.max(8, pistonY - chamberTop);
        let chamberColor = 'rgba(125, 211, 252, 0.14)'; // Intake (cool blue air-fuel)
        if (strokeIdx === 1) {
          chamberColor = `rgba(251, 191, 36, ${0.12 + strokeProgress * 0.25})`; // Compression
        } else if (strokeIdx === 2) {
          const flash = Math.max(0, 1 - strokeProgress * 1.4);
          chamberColor = `rgba(251, 113, 133, ${0.18 + flash * 0.55})`; // Power combustion
        } else if (strokeIdx === 3) {
          chamberColor = 'rgba(161, 161, 170, 0.16)'; // Exhaust
        }

        // Chamber background
        ctx.fillStyle = chamberColor;
        ctx.fillRect(cx - cylW / 2, chamberTop, cylW, chamberH);

        // Cylinder walls
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - cylW / 2, chamberTop);
        ctx.lineTo(cx - cylW / 2, crankY - 12);
        ctx.moveTo(cx + cylW / 2, chamberTop);
        ctx.lineTo(cx + cylW / 2, crankY - 12);
        ctx.moveTo(cx - cylW / 2, chamberTop);
        ctx.lineTo(cx + cylW / 2, chamberTop);
        ctx.stroke();

        // Intake (left) & Exhaust (right) valves
        const intakeOpen = strokeIdx === 0 ? Math.sin(strokeProgress * Math.PI) * 9 : 0;
        const exhaustOpen = strokeIdx === 3 ? Math.sin(strokeProgress * Math.PI) * 9 : 0;

        ctx.strokeStyle = intakeOpen > 1 ? '#7dd3fc' : '#71717a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - cylW * 0.26, chamberTop - 10 + intakeOpen);
        ctx.lineTo(cx - cylW * 0.26, chamberTop + 2 + intakeOpen);
        ctx.moveTo(cx - cylW * 0.26 - 8, chamberTop + 2 + intakeOpen);
        ctx.lineTo(cx - cylW * 0.26 + 8, chamberTop + 2 + intakeOpen);
        ctx.stroke();

        ctx.strokeStyle = exhaustOpen > 1 ? '#fb7185' : '#71717a';
        ctx.beginPath();
        ctx.moveTo(cx + cylW * 0.26, chamberTop - 10 + exhaustOpen);
        ctx.lineTo(cx + cylW * 0.26, chamberTop + 2 + exhaustOpen);
        ctx.moveTo(cx + cylW * 0.26 - 8, chamberTop + 2 + exhaustOpen);
        ctx.lineTo(cx + cylW * 0.26 + 8, chamberTop + 2 + exhaustOpen);
        ctx.stroke();

        // Spark Plug flash at TDC of Power stroke
        if (strokeIdx === 2 && strokeProgress < 0.25) {
          if (now - lastPulseRef.current > 95) {
            lastPulseRef.current = now;
            soundEngine.playEnginePulse(rpmRef.current, true);
          }
          ctx.fillStyle = '#fef3c7';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(cx, chamberTop + 6, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Connecting Rod & Crank
        ctx.strokeStyle = '#a1a1aa';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx, pistonY + 14);
        ctx.lineTo(pinX, pinY);
        ctx.lineTo(cx, crankY);
        ctx.stroke();

        // Piston Head
        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = '#71717a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(cx - cylW / 2 + 4, pistonY, cylW - 8, 28, 4);
        ctx.fill();
        ctx.stroke();

        // Crankshaft center & pin
        ctx.fillStyle = '#e4e4e7';
        ctx.beginPath();
        ctx.arc(cx, crankY, 5, 0, Math.PI * 2);
        ctx.arc(pinX, pinY, 4, 0, Math.PI * 2);
        ctx.fill();

        const strokeNames = ['Intake', 'Compression', 'Power', 'Exhaust'];
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#a1a1aa';
        ctx.textAlign = 'center';
        ctx.fillText(label ? `${label} · ${strokeNames[strokeIdx]}` : strokeNames[strokeIdx], cx, crankY + 56);
      };

      for (let i = 0; i < cylCount; i++) {
        drawCylinder(startX + i * spacing, FIRING_OFFSETS[i], cylCount > 1 ? `C${i + 1}` : undefined);
      }

      // Quiet corner status
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(212, 212, 216, 0.76)';
      ctx.textAlign = 'left';
      ctx.fillText(
        `Engine Speed: ${Math.round(rpmRef.current)} RPM · Move cursor vertically to rev`,
        16,
        h - 16,
      );

      ctx.restore();
      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = 1 - Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        rpmTargetRef.current = 700 + ny * 5300;
      }}
      onPointerDown={() => soundEngine.playClick()}
      className="block h-[420px] sm:h-[500px] w-full cursor-ns-resize touch-none"
    />
  );
}
