import { useState } from 'react';
import { SimulationLayout, type GuideCard } from '../components/SimulationLayout';
import { TouchscreenCanvas, type TouchMode } from '../simulations/touchscreen/TouchscreenCanvas';
import { OledCanvas, type OledMode } from '../simulations/oled/OledCanvas';
import { BatteryCanvas, type BatteryMode } from '../simulations/battery/BatteryCanvas';
import { GpsCanvas, type GpsMode } from '../simulations/gps/GpsCanvas';
import { FiberOpticsCanvas, type FiberMode } from '../simulations/fiber-optics/FiberOpticsCanvas';
import {
  WirelessChargingCanvas,
  type ChargingMode,
} from '../simulations/wireless-charging/WirelessChargingCanvas';
import { CameraCanvas, type CameraMode } from '../simulations/camera/CameraCanvas';

export type TechSimId =
  | 'touchscreen'
  | 'oled'
  | 'battery'
  | 'gps'
  | 'fiber-optics'
  | 'wireless-charging'
  | 'camera';

interface TechSimSpec {
  title: string;
  subtitle: string;
  hint: string;
  modeALabel: string;
  modeBLabel: string;
  cards: [GuideCard, GuideCard, GuideCard];
}

const SPECS: Record<TechSimId, TechSimSpec> = {
  touchscreen: {
    title: 'How Touchscreens Work',
    subtitle:
      'Move your cursor across the glass grid to distort local electric field lines and see how X/Y electrodes locate your finger.',
    hint: 'Move or press across the glass',
    modeALabel: 'Dry Finger',
    modeBLabel: 'Glove',
    cards: [
      {
        title: 'Capacitive Grid',
        body: 'Transparent ITO electrodes form an invisible X/Y grid beneath the glass, holding a tiny electric field at each intersection.',
      },
      {
        title: 'Field Distortion',
        body: 'Because your finger conducts electricity, touching the glass draws away part of the local charge and lowers mutual capacitance.',
      },
      {
        title: 'Why Gloves Fail',
        body: 'Insulating fabric blocks your body’s conductivity, leaving the electric field undisturbed unless conductive thread is woven in.',
      },
    ],
  },
  oled: {
    title: 'How OLED Screens Work',
    subtitle:
      'Brush across the sub-pixel matrix to light individual organic diodes while true blacks remain completely powered off.',
    hint: 'Hover or drag to light pixels',
    modeALabel: 'Zoomed Pixels',
    modeBLabel: 'Full Image',
    cards: [
      {
        title: 'Self-Emissive Diodes',
        body: 'Unlike LCDs with a constant backlight, every OLED sub-pixel (Red, Green, Blue) emits its own light when current flows through it.',
      },
      {
        title: 'True Black (0 Nits)',
        body: 'To display black, an OLED pixel simply turns off completely—producing infinite contrast and saving battery on dark themes.',
      },
      {
        title: 'Sub-Pixel Blending',
        body: 'From normal viewing distance, your eyes blend the microscopic red, green, and blue diodes into millions of seamless colors.',
      },
    ],
  },
  battery: {
    title: 'How Lithium-Ion Batteries Work',
    subtitle:
      'Switch between charging and discharging to watch lithium ions drift through the electrolyte while electrons power the outer circuit.',
    hint: 'Toggle Charge or Use',
    modeALabel: 'Charge',
    modeBLabel: 'Use',
    cards: [
      {
        title: 'Ion Shuttling',
        body: 'During charging, lithium ions (Li⁺) leave the metal-oxide cathode, cross the porous separator, and nestle inside the graphite anode.',
      },
      {
        title: 'Outer Electron Flow',
        body: 'The separator blocks electrons, forcing them through your device’s outer circuit to do useful work before reuniting at the cathode.',
      },
      {
        title: 'Reversible Chemistry',
        body: 'When you plug in a charger, external voltage pushes both ions and electrons back to their high-energy resting state.',
      },
    ],
  },
  gps: {
    title: 'How GPS Works',
    subtitle:
      'Drag your device across the Earth plane as orbiting satellites broadcast timing pulses to lock onto your exact position.',
    hint: 'Drag your device anywhere',
    modeALabel: '3 Satellites',
    modeBLabel: '4 Satellites',
    cards: [
      {
        title: 'Time-of-Flight Distance',
        body: 'Each satellite broadcasts its position and atomic-clock timestamp; multiplying signal travel time by the speed of light gives your radius.',
      },
      {
        title: 'Trilateration',
        body: 'Knowing your distance from three satellites narrows your location to the single point where all three spheres intersect.',
      },
      {
        title: 'The 4th Satellite',
        body: 'Phones lack atomic clocks, so a fourth satellite solves for both 3D altitude and your receiver’s microsecond clock offset.',
      },
    ],
  },
  'fiber-optics': {
    title: 'How Fiber Optics Work',
    subtitle:
      'Drag the laser entry angle to bounce light down the glass core—or push past the critical angle to watch light leak out.',
    hint: 'Drag to change laser angle',
    modeALabel: 'Single Ray',
    modeBLabel: 'Data Stream',
    cards: [
      {
        title: 'Core & Cladding',
        body: 'A hair-thin glass core with a higher refractive index sits inside lower-index cladding that traps light inside.',
      },
      {
        title: 'Total Internal Reflection',
        body: 'At shallow angles, light reflects cleanly off the core boundary with near-zero loss, carrying data across oceans.',
      },
      {
        title: 'Critical Angle Limit',
        body: 'If you bend a fiber too sharply, light hits the wall steeper than the critical angle and escapes into the cladding.',
      },
    ],
  },
  'wireless-charging': {
    title: 'How Wireless Charging Works',
    subtitle:
      'Drag the phone closer or off-center from the pad to see alternating magnetic flux induce current in the receiver coil.',
    hint: 'Drag phone over the pad',
    modeALabel: 'Aligned',
    modeBLabel: 'Efficiency View',
    cards: [
      {
        title: 'Inductive Coupling',
        body: 'Alternating current in the pad’s copper coil creates an oscillating magnetic field that passes through the back of your phone.',
      },
      {
        title: 'Induced Current',
        body: 'A matching coil inside the phone captures that changing magnetic flux and converts it back into DC power for the battery.',
      },
      {
        title: 'Alignment Matters',
        body: 'Because magnetic fields fall off rapidly with distance and offset, coils must sit close and centered for high efficiency.',
      },
    ],
  },
  camera: {
    title: 'How Camera Sensors & Lenses Work',
    subtitle:
      'Slide the glass lens back and forth to converge incoming light rays onto the CMOS sensor—from soft bokeh to crisp focus.',
    hint: 'Drag the glass lens left/right',
    modeALabel: 'Wide Aperture',
    modeBLabel: 'Narrow Aperture',
    cards: [
      {
        title: 'Refraction & Focus',
        body: 'A convex glass lens bends diverging light rays from a scene point so they converge back to a single sharp point on the sensor.',
      },
      {
        title: 'Circle of Confusion',
        body: 'When the sensor sits in front of or behind the focal plane, rays spread into a soft disc—creating out-of-focus bokeh blur.',
      },
      {
        title: 'Aperture & Depth',
        body: 'A wide aperture (f/1.4) gathers more light and blurs backgrounds dramatically; a narrow aperture (f/11) keeps more of the scene sharp.',
      },
    ],
  },
};

export function TechSimulationPage({ id }: { id: TechSimId }) {
  const [isModeB, setIsModeB] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const spec = SPECS[id];

  function renderCanvas() {
    switch (id) {
      case 'touchscreen':
        return (
          <TouchscreenCanvas
            mode={(isModeB ? 'glove' : 'finger') as TouchMode}
            resetSignal={resetSignal}
          />
        );
      case 'oled':
        return (
          <OledCanvas mode={(isModeB ? 'full' : 'zoomed') as OledMode} resetSignal={resetSignal} />
        );
      case 'battery':
        return (
          <BatteryCanvas
            mode={(isModeB ? 'use' : 'charge') as BatteryMode}
            resetSignal={resetSignal}
          />
        );
      case 'gps':
        return <GpsCanvas mode={(isModeB ? '4sat' : '3sat') as GpsMode} resetSignal={resetSignal} />;
      case 'fiber-optics':
        return (
          <FiberOpticsCanvas
            mode={(isModeB ? 'stream' : 'single') as FiberMode}
            resetSignal={resetSignal}
          />
        );
      case 'wireless-charging':
        return (
          <WirelessChargingCanvas
            mode={(isModeB ? 'efficiency' : 'aligned') as ChargingMode}
            resetSignal={resetSignal}
          />
        );
      case 'camera':
        return (
          <CameraCanvas
            mode={(isModeB ? 'narrow' : 'wide') as CameraMode}
            resetSignal={resetSignal}
          />
        );
    }
  }

  return (
    <SimulationLayout
      backTo="/tech"
      backLabel="Back to Tech"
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
