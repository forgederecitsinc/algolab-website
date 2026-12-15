import { useState } from 'react';
import { SimulationLayout, type GuideCard } from '../components/SimulationLayout';
import {
  GravitationalWavesCanvas,
  type BinaryMode,
} from '../simulations/gravitational-waves/GravitationalWavesCanvas';
import { OrbitsCanvas, type OrbitMode } from '../simulations/orbits/OrbitsCanvas';
import {
  GravityAssistCanvas,
  type SlingshotMode,
} from '../simulations/gravity-assist/GravityAssistCanvas';
import { TidesCanvas, type TidesMode } from '../simulations/tides/TidesCanvas';
import { LagrangeCanvas, type LagrangeMode } from '../simulations/lagrange-points/LagrangeCanvas';
import { PulsarCanvas, type PulsarMode } from '../simulations/pulsars/PulsarCanvas';
import { RocketCanvas, type RocketMode } from '../simulations/rockets/RocketCanvas';

export type SpaceSimId =
  | 'gravitational-waves'
  | 'orbits'
  | 'gravity-assist'
  | 'tides'
  | 'lagrange-points'
  | 'pulsars'
  | 'rockets';

interface SpaceSimSpec {
  title: string;
  subtitle: string;
  hint: string;
  modeALabel: string;
  modeBLabel: string;
  cards: [GuideCard, GuideCard, GuideCard];
}

const SPECS: Record<SpaceSimId, SpaceSimSpec> = {
  'gravitational-waves': {
    title: 'How Gravitational Waves Work',
    subtitle:
      'Watch two orbiting compact objects spiral inward, stretching and squeezing space itself until they merge in a final chirp.',
    hint: 'Move cursor to test strain ring',
    modeALabel: 'Black Hole Pair',
    modeBLabel: 'Neutron Star Pair',
    cards: [
      {
        title: 'Ripples in Spacetime',
        body: 'Accelerating massive pairs radiate quadrupole waves that alternately stretch one axis of space while squeezing the perpendicular axis.',
      },
      {
        title: 'Binary Inspiral',
        body: 'As gravitational waves carry orbital energy away, the two objects spiral closer and orbit faster and faster.',
      },
      {
        title: 'The Merger Chirp',
        body: 'In the final milliseconds, frequency and amplitude spike into a characteristic chirp before settling into a quiet ringdown.',
      },
    ],
  },
  orbits: {
    title: 'How Orbits Work',
    subtitle:
      'Click and drag to launch planets around a star and see Kepler’s laws sweep out equal areas in equal time.',
    hint: 'Click & drag to launch a planet',
    modeALabel: 'Single Star',
    modeBLabel: 'Binary Stars',
    cards: [
      {
        title: 'Elliptical Paths',
        body: 'Bound orbits are ellipses with the star at one focus—only a perfectly tuned sideways speed yields a pure circle.',
      },
      {
        title: 'Equal Areas, Equal Time',
        body: 'A planet accelerates as it falls closer to the star and slows down far away, sweeping the shaded wedge at a constant rate.',
      },
      {
        title: 'Perpetual Freefall',
        body: 'Orbiting means falling continuously toward the star while moving sideways fast enough to keep missing it.',
      },
    ],
  },
  'gravity-assist': {
    title: 'How Gravity Assists Work',
    subtitle:
      'Watch a spacecraft pass behind or ahead of a moving planet to steal or shed orbital momentum without burning fuel.',
    hint: 'Click to relaunch probe',
    modeALabel: 'Trailing (Speed Up)',
    modeBLabel: 'Leading (Slow Down)',
    cards: [
      {
        title: 'Stealing Momentum',
        body: 'Passing behind a moving planet lets the planet’s gravity pull the probe forward along its orbital path—accelerating the probe.',
      },
      {
        title: 'Zero Fuel Required',
        body: 'Relative to the planet, the probe leaves at the same speed it arrived; relative to the Sun, it gains up to twice the planet’s speed.',
      },
      {
        title: 'Braking Passes',
        body: 'Crossing ahead of a planet pulls the probe backward, slowing it down to enter orbit around inner worlds like Mercury.',
      },
    ],
  },
  tides: {
    title: 'How Tides Work',
    subtitle:
      'Drag the Moon around Earth to watch the fluid ocean shell bulge on both sides and shift between Spring and Neap tides.',
    hint: 'Drag the Moon closer or around',
    modeALabel: 'Earth + Moon',
    modeBLabel: '+ Sun Alignment',
    cards: [
      {
        title: 'Why Two Bulges?',
        body: 'Gravity pulls the near ocean harder than Earth’s center, while Earth’s center is pulled harder than the far ocean—leaving two opposite bulges.',
      },
      {
        title: 'Spring Tides',
        body: 'When the Sun and Moon align (new or full moon), their tidal forces reinforce each other for the highest high tides.',
      },
      {
        title: 'Neap Tides',
        body: 'When the Sun and Moon sit at 90°, their gravitational pulls partially cancel out, producing gentler tides.',
      },
    ],
  },
  'lagrange-points': {
    title: 'How Lagrange Points Work',
    subtitle:
      'Drop a space telescope anywhere in the Sun–Earth rotating gravity field to test balance points and stable L4/L5 pockets.',
    hint: 'Click anywhere to drop telescope',
    modeALabel: 'Rotating Frame',
    modeBLabel: 'Gravity Contours',
    cards: [
      {
        title: 'Five Balance Points',
        body: 'In a rotating two-body system, gravity and centrifugal force cancel at five special locations called L1 through L5.',
      },
      {
        title: 'Saddle Points (L1–L3)',
        body: 'Telescopes like JWST orbit L2, where gentle station-keeping burns keep them balanced like a marble on a saddle.',
      },
      {
        title: 'Stable Pockets (L4 & L5)',
        body: 'Coriolis forces deflect drifting objects into looping tadpole orbits around L4 and L5, trapping Trojan asteroids for billions of years.',
      },
    ],
  },
  pulsars: {
    title: 'How Pulsars Work',
    subtitle:
      'A magnetized neutron star sweeps twin lighthouse beams across space—drag vertically to tilt its magnetic axis.',
    hint: 'Drag vertically to tilt axis',
    modeALabel: 'Isolated Pulsar',
    modeBLabel: 'Millisecond (Accreting)',
    cards: [
      {
        title: 'Conservation of Spin',
        body: 'When a massive star’s core collapses to a city-sized sphere, its rotation speeds up dramatically—like an ice skater pulling in their arms.',
      },
      {
        title: 'Lighthouse Beams',
        body: 'A tilted magnetic field accelerates charged particles along the poles, emitting twin radio beams that sweep past Earth like a cosmic clock.',
      },
      {
        title: 'Millisecond Spin-Up',
        body: 'By pulling gas off a companion star, an aging pulsar gains angular momentum and spins hundreds of times per second.',
      },
    ],
  },
  rockets: {
    title: 'How Rockets Reach Orbit',
    subtitle:
      'Compare launching straight up against pitching into a gravity turn—showing why orbit is about sideways speed, not height.',
    hint: 'Click to relaunch rocket',
    modeALabel: 'Gravity Turn',
    modeBLabel: 'Straight Up',
    cards: [
      {
        title: 'Height Alone Isn’t Orbit',
        body: 'Space is only ~100 km up, but a rocket launched straight up simply stalls when fuel runs out and falls straight back down.',
      },
      {
        title: 'Sideways Velocity',
        body: 'To stay in orbit, a spacecraft must travel ~7.8 km/s sideways so the curve of its fall matches the curvature of Earth.',
      },
      {
        title: 'Gravity Turn & Staging',
        body: 'Pitching smoothly sideways lets gravity bend the trajectory into orbit while shedding empty stages drops dead weight.',
      },
    ],
  },
};

export function SpaceSimulationPage({ id }: { id: SpaceSimId }) {
  const [isModeB, setIsModeB] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const spec = SPECS[id];

  function renderCanvas() {
    switch (id) {
      case 'gravitational-waves':
        return (
          <GravitationalWavesCanvas
            mode={(isModeB ? 'neutron-stars' : 'black-holes') as BinaryMode}
            resetSignal={resetSignal}
          />
        );
      case 'orbits':
        return (
          <OrbitsCanvas mode={(isModeB ? 'binary' : 'single') as OrbitMode} resetSignal={resetSignal} />
        );
      case 'gravity-assist':
        return (
          <GravityAssistCanvas
            mode={(isModeB ? 'leading' : 'trailing') as SlingshotMode}
            resetSignal={resetSignal}
          />
        );
      case 'tides':
        return (
          <TidesCanvas mode={(isModeB ? 'sun' : 'moon') as TidesMode} resetSignal={resetSignal} />
        );
      case 'lagrange-points':
        return (
          <LagrangeCanvas
            mode={(isModeB ? 'contours' : 'rotating') as LagrangeMode}
            resetSignal={resetSignal}
          />
        );
      case 'pulsars':
        return (
          <PulsarCanvas
            mode={(isModeB ? 'millisecond' : 'isolated') as PulsarMode}
            resetSignal={resetSignal}
          />
        );
      case 'rockets':
        return (
          <RocketCanvas
            mode={(isModeB ? 'straight' : 'gravity-turn') as RocketMode}
            resetSignal={resetSignal}
          />
        );
    }
  }

  return (
    <SimulationLayout
      backTo="/space"
      backLabel="Back to Space"
      title={spec.title}
      subtitle={spec.subtitle}
      hint={spec.hint}
      modeA={{
        label: spec.modeALabel,
        active: !isModeB,
        onClick: () => setIsModeB(false),
      }}
      modeB={{
        label: spec.modeBLabel,
        active: isModeB,
        onClick: () => setIsModeB(true),
      }}
      onReset={() => setResetSignal((n) => n + 1)}
      cards={spec.cards}
    >
      {renderCanvas()}
    </SimulationLayout>
  );
}
