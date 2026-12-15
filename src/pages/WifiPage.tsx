import { useState } from 'react';
import { SimulationLayout } from '../components/SimulationLayout';
import { WifiCanvas, type WifiBand } from '../simulations/wifi/WifiCanvas';

export function WifiPage() {
  const [band, setBand] = useState<WifiBand>('5');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <SimulationLayout
      backTo="/tech"
      backLabel="Back to Tech"
      title="How Wi-Fi Works"
      subtitle="Drag the laptop, phone, or wall to see how radio waves, obstacles, and frequency bands shape wireless speed."
      hint="Drag devices or wall"
      modeA={{
        label: '2.4 GHz',
        active: band === '2.4',
        onClick: () => setBand('2.4'),
      }}
      modeB={{
        label: '5 GHz',
        active: band === '5',
        onClick: () => setBand('5'),
      }}
      onReset={() => setResetSignal((n) => n + 1)}
      resetLabel="Reset positions"
      cards={[
        {
          title: 'Radio Waves',
          body: 'Your router encodes binary data into oscillating electromagnetic waves that radiate outward through the air.',
        },
        {
          title: '2.4 GHz vs. 5 GHz',
          body: '5 GHz carries more data per second, while 2.4 GHz has longer wavelengths that pass through walls more easily.',
        },
        {
          title: 'Packets & Signal Loss',
          body: 'As distance or obstacles weaken signal strength (dBm), devices automatically step down modulation speed to stay connected.',
        },
      ]}
    >
      <WifiCanvas band={band} resetSignal={resetSignal} />
    </SimulationLayout>
  );
}
