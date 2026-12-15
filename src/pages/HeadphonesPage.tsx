import { useState } from 'react';
import { SimulationLayout } from '../components/SimulationLayout';
import { HeadphonesCanvas, type HeadphoneMode } from '../simulations/headphones/HeadphonesCanvas';

export function HeadphonesPage() {
  const [mode, setMode] = useState<HeadphoneMode>('music');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <SimulationLayout
      backTo="/tech"
      backLabel="Back to Tech"
      title="How Headphones Work"
      subtitle="Move your cursor up or down to change pitch, or click to hear the driver vibrate air molecules into sound waves."
      hint="Move cursor for pitch · Click to pulse"
      modeA={{
        label: 'Audio',
        active: mode === 'music',
        onClick: () => setMode('music'),
      }}
      modeB={{
        label: 'Noise Cancel',
        active: mode === 'anc',
        onClick: () => setMode('anc'),
      }}
      onReset={() => setResetSignal((n) => n + 1)}
      resetLabel="Reset frequency"
      cards={[
        {
          title: 'Electromagnetism',
          body: 'Alternating audio current flows through a copper voice coil, pushing and pulling it rapidly against a permanent magnet.',
        },
        {
          title: 'Air Pressure Waves',
          body: 'The attached diaphragm flexes back and forth, compressing air molecules into longitudinal waves your eardrum decodes as sound.',
        },
        {
          title: 'Active Noise Cancellation',
          body: 'Outer microphones sample ambient noise and play an inverted wave 180° out of phase so the pressure waves cancel before reaching your ear.',
        },
      ]}
    >
      <HeadphonesCanvas mode={mode} resetSignal={resetSignal} />
    </SimulationLayout>
  );
}
