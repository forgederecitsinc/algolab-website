import { useState } from 'react';
import { SimulationLayout } from '../components/SimulationLayout';
import { BlackHoleCanvas } from '../simulations/black-holes/BlackHoleCanvas';
import type { ParticleKind } from '../simulations/black-holes/types';

export function BlackHolesPage() {
  const [launchKind, setLaunchKind] = useState<ParticleKind>('photon');
  const [resetSignal, setResetSignal] = useState<number>(0);

  return (
    <SimulationLayout
      backTo="/space"
      backLabel="Back to Space"
      title="How Black Holes Work"
      subtitle="Move your cursor or click and drag anywhere in space to launch light rays or matter around the event horizon."
      hint={`Drag to launch ${launchKind === 'photon' ? 'light' : 'matter'}`}
      modeA={{
        label: 'Light',
        active: launchKind === 'photon',
        onClick: () => setLaunchKind('photon'),
      }}
      modeB={{
        label: 'Matter',
        active: launchKind === 'matter',
        onClick: () => setLaunchKind('matter'),
      }}
      onReset={() => setResetSignal((n) => n + 1)}
      resetLabel="Replay light wave"
      cards={[
        {
          title: 'Event Horizon',
          body: 'The dark boundary where gravity is so strong that escape velocity equals the speed of light. Anything crossing it cannot return.',
        },
        {
          title: 'Gravitational Lensing',
          body: 'Mass curves spacetime itself. Passing light rays bend around the shadow, creating the glowing ring around the black hole.',
        },
        {
          title: 'Accretion & Time Dilation',
          body: 'Superheated dust orbits in a glowing disk while clocks tick slower the closer you get to the horizon.',
        },
      ]}
    >
      <BlackHoleCanvas launchKind={launchKind} resetSignal={resetSignal} />
    </SimulationLayout>
  );
}
