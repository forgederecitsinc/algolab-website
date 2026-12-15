import { useState } from 'react';
import { SimulationLayout, type GuideCard } from '../components/SimulationLayout';
import { EscapementCanvas, type EscapementMode } from '../simulations/escapement/EscapementCanvas';
import { EngineCanvas, type EngineMode } from '../simulations/engine/EngineCanvas';
import { GearsCanvas, type GearMode } from '../simulations/gears/GearsCanvas';
import { AirfoilCanvas, type AirfoilMode } from '../simulations/airfoil/AirfoilCanvas';
import {
  SuspensionCanvas,
  type SuspensionMode,
} from '../simulations/suspension/SuspensionCanvas';
import {
  DifferentialCanvas,
  type DifferentialMode,
} from '../simulations/differential/DifferentialCanvas';
import { JetEngineCanvas, type JetMode } from '../simulations/jet-engine/JetEngineCanvas';

export type MechanicalSimId =
  | 'escapement'
  | 'engine'
  | 'gears'
  | 'airfoil'
  | 'suspension'
  | 'differential'
  | 'jet-engine';

interface MechSimSpec {
  title: string;
  subtitle: string;
  hint: string;
  modeALabel: string;
  modeBLabel: string;
  cards: [GuideCard, GuideCard, GuideCard];
}

const SPECS: Record<MechanicalSimId, MechSimSpec> = {
  escapement: {
    title: 'How Watch Escapements Work',
    subtitle:
      'Watch a Swiss lever escapement, balance wheel, and hairspring meter out mainspring tension one rhythmic beat at a time.',
    hint: 'Click anywhere to wind spring',
    modeALabel: 'Normal Speed',
    modeBLabel: 'Slow Motion',
    cards: [
      {
        title: 'Isochronous Balance',
        body: 'The balance wheel and hairspring oscillate at a steady natural frequency, acting as the mechanical watch’s timekeeper.',
      },
      {
        title: 'Lock & Release',
        body: 'Two ruby pallet jewels alternately lock and release the 15-tooth escape wheel—preventing the mainspring from unwinding all at once.',
      },
      {
        title: 'The Impulse Tick',
        body: 'Each time a tooth slips past a jewel, it gives the balance wheel a tiny push to keep it swinging, producing the classic tick-tock.',
      },
    ],
  },
  engine: {
    title: 'How a 4-Stroke Engine Works',
    subtitle:
      'Move your cursor vertically to rev the RPM and watch Intake, Compression, Power, and Exhaust turn linear motion into rotation.',
    hint: 'Move cursor up/down to rev RPM',
    modeALabel: 'Single Cylinder',
    modeBLabel: '4-Cylinder',
    cards: [
      {
        title: 'Intake & Compression',
        body: 'The intake valve opens as the piston drops to draw in air and fuel, then closes as the piston rises to squeeze the mixture.',
      },
      {
        title: 'Spark & Power',
        body: 'At top dead center, the spark plug ignites the compressed charge, driving the piston down to spin the crankshaft.',
      },
      {
        title: '4-Cylinder Balance',
        body: 'Staggering four cylinders in a 1-3-4-2 firing order ensures one piston is always delivering power for smooth torque.',
      },
    ],
  },
  gears: {
    title: 'How Gears & Torque Work',
    subtitle:
      'Drag horizontally to resize the output gear and feel the mechanical trade-off between rotational speed and multiplying torque.',
    hint: 'Drag horizontally to resize gear',
    modeALabel: 'Speed Ratio',
    modeBLabel: 'Torque Multiplier',
    cards: [
      {
        title: 'Tooth-by-Tooth Mesh',
        body: 'Meshed gear teeth travel at the same rim speed, so a gear with half as many teeth must spin twice as fast.',
      },
      {
        title: 'Conservation of Power',
        body: 'Power equals torque times rotational speed—gears never create energy, they trade speed for turning force (or vice versa).',
      },
      {
        title: 'Low vs. High Gear',
        body: 'Driving a large gear with a small one multiplies torque for climbing hills; driving a small gear with a large one boosts top speed.',
      },
    ],
  },
  airfoil: {
    title: 'How Airfoils & Lift Work',
    subtitle:
      'Drag vertically to tilt the wing’s angle of attack—watching smooth lift rise until steep angles trigger swirling stall vortices.',
    hint: 'Drag vertically to tilt wing',
    modeALabel: 'Streamlines',
    modeBLabel: 'Pressure Field',
    cards: [
      {
        title: 'Curved Flow & Pressure',
        body: 'Air accelerates over the curved upper surface, creating lower pressure above the wing and higher pressure below.',
      },
      {
        title: 'Angle of Attack',
        body: 'Tilting the wing deflects more air downward (Newton’s third law), increasing lift up to a critical angle.',
      },
      {
        title: 'Aerodynamic Stall',
        body: 'Past ~16°, airflow can no longer hug the upper surface—it separates into turbulent vortices and lift drops sharply.',
      },
    ],
  },
  suspension: {
    title: 'How Suspension & Dampers Work',
    subtitle:
      'Compare a pure coil spring bouncing endlessly after a bump against a tuned fluid shock absorber that settles in one stroke.',
    hint: 'Click to drop chassis',
    modeALabel: 'Tuned Damper',
    modeBLabel: 'Undamped',
    cards: [
      {
        title: 'Springs Store Energy',
        body: 'A coil spring compresses to absorb road bumps smoothly, but without damping it simply rebounds and oscillates endlessly.',
      },
      {
        title: 'Fluid Shock Absorbers',
        body: 'A damper forces oil through tiny valves inside a piston, converting kinetic bounce energy into gentle heat.',
      },
      {
        title: 'Critical Damping',
        body: 'Engineers tune the damper so the wheel tracks the road while the cabin settles back to level in a single smooth motion.',
      },
    ],
  },
  differential: {
    title: 'How a Differential Works',
    subtitle:
      'Drag left or right to steer into a corner and watch the center spider gears wake up so the outer wheel can spin faster.',
    hint: 'Drag left/right to steer',
    modeALabel: 'Straight',
    modeBLabel: 'Cornering',
    cards: [
      {
        title: 'The Cornering Problem',
        body: 'In a turn, the outer wheel travels a longer arc than the inner wheel—locking both wheels together forces one tire to skid.',
      },
      {
        title: 'Spider Gears',
        body: 'Bevel spider gears inside the carrier stay still on straight roads, but spin on their own axes whenever one wheel slows down.',
      },
      {
        title: 'Equal Torque Split',
        body: 'An open differential splits engine torque evenly while automatically allowing left and right axles to rotate at different speeds.',
      },
    ],
  },
  'jet-engine': {
    title: 'How Jet Engines Work',
    subtitle:
      'Move your cursor left or right to throttle thrust—watching air compress, ignite in the core, and accelerate past the bypass fan.',
    hint: 'Move cursor left/right to throttle',
    modeALabel: 'Bypass Air',
    modeBLabel: 'Core Combustion',
    cards: [
      {
        title: 'Suck, Squeeze, Bang, Blow',
        body: 'Air enters the front fan, is squeezed through narrowing compressor blades, mixed with fuel and ignited, then expands through a turbine.',
      },
      {
        title: 'High-Bypass Efficiency',
        body: 'In modern turbofans, most air bypasses the hot core—pushed directly by the massive front fan for quieter, fuel-efficient thrust.',
      },
      {
        title: 'Newton’s Third Law',
        body: 'Accelerating a huge mass of air backward out the nozzle pushes the aircraft forward with equal and opposite force.',
      },
    ],
  },
};

export function MechanicalSimulationPage({ id }: { id: MechanicalSimId }) {
  const [isModeB, setIsModeB] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const spec = SPECS[id];

  function renderCanvas() {
    switch (id) {
      case 'escapement':
        return (
          <EscapementCanvas
            mode={(isModeB ? 'slow' : 'normal') as EscapementMode}
            resetSignal={resetSignal}
          />
        );
      case 'engine':
        return (
          <EngineCanvas
            mode={(isModeB ? 'four' : 'single') as EngineMode}
            resetSignal={resetSignal}
          />
        );
      case 'gears':
        return (
          <GearsCanvas mode={(isModeB ? 'torque' : 'speed') as GearMode} resetSignal={resetSignal} />
        );
      case 'airfoil':
        return (
          <AirfoilCanvas
            mode={(isModeB ? 'pressure' : 'streamlines') as AirfoilMode}
            resetSignal={resetSignal}
          />
        );
      case 'suspension':
        return (
          <SuspensionCanvas
            mode={(isModeB ? 'undamped' : 'damped') as SuspensionMode}
            resetSignal={resetSignal}
          />
        );
      case 'differential':
        return (
          <DifferentialCanvas
            mode={(isModeB ? 'cornering' : 'straight') as DifferentialMode}
            resetSignal={resetSignal}
          />
        );
      case 'jet-engine':
        return (
          <JetEngineCanvas
            mode={(isModeB ? 'core' : 'bypass') as JetMode}
            resetSignal={resetSignal}
          />
        );
    }
  }

  return (
    <SimulationLayout
      backTo="/mechanical"
      backLabel="Back to Mechanical"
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
