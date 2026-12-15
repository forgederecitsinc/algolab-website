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
import {
  PlanetaryRingsCanvas,
  type RingsMode,
} from '../simulations/planetary-rings/PlanetaryRingsCanvas';
import {
  ProtoplanetaryCanvas,
  type ProtoMode,
} from '../simulations/protoplanetary-disk/ProtoplanetaryCanvas';
import { AurorasCanvas, type AuroraMode } from '../simulations/auroras/AurorasCanvas';
import {
  ExoplanetsCanvas,
  type ExoplanetMode,
} from '../simulations/exoplanets/ExoplanetsCanvas';
import { SolarSailsCanvas, type SailMode } from '../simulations/solar-sails/SolarSailsCanvas';
import {
  SupernovaeCanvas,
  type SupernovaMode,
} from '../simulations/supernovae/SupernovaeCanvas';
import { WormholesCanvas, type WormholeMode } from '../simulations/wormholes/WormholesCanvas';
import {
  LightDelayCanvas,
  type LightDelayMode,
} from '../simulations/light-delay/LightDelayCanvas';

export type SpaceSimId =
  | 'gravitational-waves'
  | 'orbits'
  | 'gravity-assist'
  | 'tides'
  | 'lagrange-points'
  | 'pulsars'
  | 'rockets'
  | 'planetary-rings'
  | 'protoplanetary-disk'
  | 'auroras'
  | 'exoplanets'
  | 'solar-sails'
  | 'supernovae'
  | 'wormholes'
  | 'light-delay';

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
  'planetary-rings': {
    title: 'How Planetary Rings Form',
    subtitle:
      'Drag a moon inside the Roche limit to watch tidal gravity pull it apart into thousands of shimmering ring particles.',
    hint: 'Drag moon inward past Roche limit',
    modeALabel: 'Intact Moon',
    modeBLabel: 'Tidal Breakup',
    cards: [
      {
        title: 'The Roche Limit',
        body: 'Inside a critical orbital radius, the planet’s tidal pull across a moon exceeds the moon’s own self-gravity holding it together.',
      },
      {
        title: 'Tidal Shredding',
        body: 'The moon stretches along the radial line and breaks apart into fragments that collide and grind into fine ice and dust.',
      },
      {
        title: 'Keplerian Shear',
        body: 'Inner grains orbit faster than outer grains, smearing the debris into a razor-thin, shimmering equatorial ring.',
      },
    ],
  },
  'protoplanetary-disk': {
    title: 'How Stars & Planets Form',
    subtitle:
      'Watch a cold cloud of gas and dust collapse into a spinning disk, ignite a central star, and sweep out planetary lanes.',
    hint: 'Click to re-seed cloud collapse',
    modeALabel: 'Collapse',
    modeBLabel: 'Planet Clearing',
    cards: [
      {
        title: 'Gravitational Collapse',
        body: 'A dense pocket in a molecular cloud contracts under its own gravity, heating at the center until nuclear fusion ignites.',
      },
      {
        title: 'Spinning Disk',
        body: 'Conservation of angular momentum forces the infalling gas and dust to flatten into a rotating protoplanetary disk.',
      },
      {
        title: 'Clearing Orbital Lanes',
        body: 'Dust grains stick together into planetesimals and protoplanets that sweep clear gaps through the surrounding disk.',
      },
    ],
  },
  auroras: {
    title: 'How Solar Wind & Auroras Work',
    subtitle:
      'Watch charged solar particles deflect around Earth’s magnetosphere while funneling into the poles as glowing aurora ribbons.',
    hint: 'Drag horizontally to intensify storm',
    modeALabel: 'Calm Wind',
    modeBLabel: 'Solar Storm',
    cards: [
      {
        title: 'The Magnetosphere Shield',
        body: 'Earth’s dipolar magnetic field deflects most high-speed solar wind plasma around the planet like water around a bow.',
      },
      {
        title: 'Polar Funnels',
        body: 'Near the north and south magnetic poles, field lines curve downward, guiding charged particles into the upper atmosphere.',
      },
      {
        title: 'Glowing Oxygen & Nitrogen',
        body: 'Colliding solar electrons excite atmospheric atoms, releasing emerald-green and violet-pink aurora light.',
      },
    ],
  },
  exoplanets: {
    title: 'How Exoplanets Are Found',
    subtitle:
      'Tilt a planet’s orbit to see how astronomers detect distant worlds via transit brightness dips and Doppler star wobble.',
    hint: 'Drag vertically to tilt orbit',
    modeALabel: 'Transit Dip',
    modeBLabel: 'Doppler Wobble',
    cards: [
      {
        title: 'The Transit Method',
        body: 'When a planet passes directly between its star and Earth, it blocks a tiny fraction of starlight in a repeatable dip.',
      },
      {
        title: 'Radial Velocity Wobble',
        body: 'A planet’s gravity tugs its host star in a small circle, shifting the star’s light slightly bluer and redder as it wobbles.',
      },
      {
        title: 'Geometry Matters',
        body: 'Transits only occur when an orbit is viewed nearly edge-on, which is why space telescopes monitor hundreds of thousands of stars.',
      },
    ],
  },
  'solar-sails': {
    title: 'How Solar Sails Work',
    subtitle:
      'Reflect continuous sunlight off a gossamer sail to climb outward or spiral inward through the solar system with zero fuel.',
    hint: 'Click to relaunch sail',
    modeALabel: 'Climb Outward',
    modeBLabel: 'Spiral Inward',
    cards: [
      {
        title: 'Momentum of Light',
        body: 'Even though photons have zero rest mass, they carry momentum—bouncing them off a mirror transfers a gentle, steady push.',
      },
      {
        title: 'Tacking Like a Boat',
        body: 'By angling the sail forward or backward relative to sunlight, a spacecraft changes its orbital velocity to spiral out or in.',
      },
      {
        title: 'Unlimited Propellant',
        body: 'Because the Sun shines continuously, a solar sail never runs out of fuel and can accelerate indefinitely.',
      },
    ],
  },
  supernovae: {
    title: 'How Supernovae Work',
    subtitle:
      'Trigger the core collapse of a massive star and watch the rebounding shockwave blast heavy elements into space.',
    hint: 'Click to trigger core collapse',
    modeALabel: 'Core Collapse',
    modeBLabel: 'Nebula Remnant',
    cards: [
      {
        title: 'Iron Core Failure',
        body: 'Once a massive star fuses silicon into iron, fusion no longer produces energy—and gravity crushes the core in a fraction of a second.',
      },
      {
        title: 'Shockwave Rebound',
        body: 'Outer layers plunge inward and rebound off the ultra-dense neutron core, launching a titanic shockwave.',
      },
      {
        title: 'Cosmic Forging',
        body: 'The explosion synthesizes and scatters gold, oxygen, and iron across space—seeding future stars and planets.',
      },
    ],
  },
  wormholes: {
    title: 'How Wormholes Work',
    subtitle:
      'Compare a photon taking the long route across flat spacetime against a shortcut through a curved wormhole throat.',
    hint: 'Click to send light pulse',
    modeALabel: 'Flat Path',
    modeBLabel: 'Wormhole Throat',
    cards: [
      {
        title: 'Folding Spacetime',
        body: 'In General Relativity, spacetime is flexible. A wormhole is a theoretical tunnel connecting two distant points on the manifold.',
      },
      {
        title: 'Never Faster Than Light',
        body: 'A traveler through a wormhole never locally exceeds c—they simply take a shorter path through curved geometry.',
      },
      {
        title: 'Exotic Matter Challenge',
        body: 'Keeping a traversable throat open would require negative energy density to counteract gravity’s urge to pinch it shut.',
      },
    ],
  },
  'light-delay': {
    title: 'How Cosmic Light Delay Works',
    subtitle:
      'Send a radio pulse at the speed of light from Earth to the Moon or Mars to feel why real-time deep-space chat is impossible.',
    hint: 'Click to send radio pulse',
    modeALabel: 'Moon (1.3s)',
    modeBLabel: 'Mars (12m)',
    cards: [
      {
        title: 'Universal Speed Limit',
        body: 'Radio waves and light travel at 299,792 km/s—fast enough to circle Earth seven times a second, yet slow on cosmic scales.',
      },
      {
        title: 'Earth–Moon Lag',
        body: 'A signal to the Moon takes 1.28 seconds each way, creating a noticeable ~2.6-second pause in Apollo voice transcripts.',
      },
      {
        title: 'Mars & Autonomous Rovers',
        body: 'At ~225 million km, a one-way message to Mars takes ~12.5 minutes—forcing rovers to navigate hazards on their own.',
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
      case 'planetary-rings':
        return (
          <PlanetaryRingsCanvas
            mode={(isModeB ? 'breakup' : 'intact') as RingsMode}
            resetSignal={resetSignal}
          />
        );
      case 'protoplanetary-disk':
        return (
          <ProtoplanetaryCanvas
            mode={(isModeB ? 'clearing' : 'collapse') as ProtoMode}
            resetSignal={resetSignal}
          />
        );
      case 'auroras':
        return (
          <AurorasCanvas
            mode={(isModeB ? 'storm' : 'calm') as AuroraMode}
            resetSignal={resetSignal}
          />
        );
      case 'exoplanets':
        return (
          <ExoplanetsCanvas
            mode={(isModeB ? 'doppler' : 'transit') as ExoplanetMode}
            resetSignal={resetSignal}
          />
        );
      case 'solar-sails':
        return (
          <SolarSailsCanvas
            mode={(isModeB ? 'inward' : 'outward') as SailMode}
            resetSignal={resetSignal}
          />
        );
      case 'supernovae':
        return (
          <SupernovaeCanvas
            mode={(isModeB ? 'remnant' : 'collapse') as SupernovaMode}
            resetSignal={resetSignal}
          />
        );
      case 'wormholes':
        return (
          <WormholesCanvas
            mode={(isModeB ? 'throat' : 'flat') as WormholeMode}
            resetSignal={resetSignal}
          />
        );
      case 'light-delay':
        return (
          <LightDelayCanvas
            mode={(isModeB ? 'mars' : 'moon') as LightDelayMode}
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
