import { useState } from 'react';
import { SimulationLayout } from '../components/SimulationLayout';
import { PlayStationCanvas, type RenderMode } from '../simulations/playstation/PlayStationCanvas';

export function PlayStationPage() {
  const [mode, setMode] = useState<RenderMode>('standard');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <SimulationLayout
      backTo="/tech"
      backLabel="Back to Tech"
      title="How PlayStation Works"
      subtitle="Click anywhere to send a controller input through the SSD, unified APU, and GPU to render a live 3D frame on screen."
      hint="Click to send input · Hover chips"
      modeA={{
        label: '60–120 FPS',
        active: mode === 'standard',
        onClick: () => setMode('standard'),
      }}
      modeB={{
        label: 'Ray Tracing',
        active: mode === 'ray-tracing',
        onClick: () => setMode('ray-tracing'),
      }}
      onReset={() => setResetSignal((n) => n + 1)}
      resetLabel="Reset pipeline"
      cards={[
        {
          title: 'Custom SSD & Decompression',
          body: 'Instead of loading levels slowly into memory, a custom NVMe SSD and hardware decompressor stream textures straight into unified RAM.',
        },
        {
          title: 'Unified APU (CPU + GPU)',
          body: 'Both the Zen 2 CPU and RDNA 2 GPU share one pool of high-bandwidth GDDR6 memory, so physics and graphics never wait to copy data.',
        },
        {
          title: 'Frame Rendering & Haptics',
          body: 'Every 8–16 milliseconds, the GPU shades millions of triangles or traces light rays to draw the next 4K frame while sending tactile feedback.',
        },
      ]}
    >
      <PlayStationCanvas mode={mode} resetSignal={resetSignal} />
    </SimulationLayout>
  );
}
