export interface SimulationOverview {
  whatItIs: string;
  whatItDoes: string;
}

export const SIMULATION_OVERVIEWS: Record<string, SimulationOverview> = {
  sorting: {
    whatItIs:
      'Sorting algorithms are step-by-step procedures that rearrange disordered lists into ascending or descending order.',
    whatItDoes:
      'They power fast binary search, database indexing, and data compression—trading off comparisons, swaps, and memory.',
  },
  'black-holes': {
    whatItIs:
      'A black hole is a region of spacetime where matter is compressed so densely that gravity prevents even light from escaping.',
    whatItDoes:
      'It curves passing starlight into gravitational lenses, slows local clocks via time dilation, and shreds infalling matter.',
  },
  'gravitational-waves': {
    whatItIs:
      'Gravitational waves are invisible ripples in the fabric of spacetime produced by accelerating massive objects like orbiting black holes.',
    whatItDoes:
      'As they travel outward at light speed, they alternately stretch and squeeze distances in space until the pair merges in a chirp.',
  },
  orbits: {
    whatItIs:
      'An orbit is the curved gravitational trajectory of one object continuously falling around another.',
    whatItDoes:
      'It keeps planets, moons, and satellites bound to stars while sweeping out equal areas in equal intervals of time.',
  },
  'gravity-assist': {
    whatItIs:
      'A gravity assist (planetary slingshot) uses a planet’s gravity and orbital motion to alter a spacecraft’s path.',
    whatItDoes:
      'It lets probes like Voyager steal a tiny fraction of a planet’s momentum to speed up or slow down without burning fuel.',
  },
  tides: {
    whatItIs:
      'Tides are the periodic rise and fall of planetary oceans caused by differences in gravitational pull across a planet.',
    whatItDoes:
      'The Moon and Sun pull water into two opposite bulges, creating daily high/low tides and stronger Spring or gentler Neap cycles.',
  },
  'lagrange-points': {
    whatItIs:
      'Lagrange points are five equilibrium positions in a two-body orbital system where gravity and centrifugal force balance.',
    whatItDoes:
      'They allow space telescopes like JWST to hover near Earth (L1/L2) or trap asteroids in stable triangular pockets (L4/L5).',
  },
  pulsars: {
    whatItIs:
      'A pulsar is a rapidly spinning, highly magnetized neutron star left behind after a massive star’s supernova.',
    whatItDoes:
      'It accelerates particles along its tilted magnetic poles, sweeping twin radio beams across space like a cosmic lighthouse.',
  },
  rockets: {
    whatItIs:
      'An orbital rocket is a multi-stage launch vehicle that converts chemical propellant into high-speed exhaust thrust.',
    whatItDoes:
      'It pitches into a sideways gravity turn—not just going up—to reach ~7.8 km/s so it continuously falls around Earth.',
  },
  'planetary-rings': {
    whatItIs:
      'Planetary rings are vast, razor-thin disks of ice, rock, and dust orbiting a giant planet.',
    whatItDoes:
      'They form when a moon or comet crosses the Roche limit and is torn apart by tidal gravity faster than it can re-accrete.',
  },
  'protoplanetary-disk': {
    whatItIs:
      'A protoplanetary disk is a rotating pancake of cold gas and dust surrounding a newly forming young star.',
    whatItDoes:
      'Gravity collapses the cloud to ignite the star while dust grains clump into planets that carve clear orbital lanes.',
  },
  auroras: {
    whatItIs:
      'Auroras are glowing curtains of green and violet light in polar skies triggered by charged solar wind hitting Earth’s upper atmosphere.',
    whatItDoes:
      'Earth’s magnetic field deflects most solar plasma around the planet while funneling energetic particles down into the poles.',
  },
  exoplanets: {
    whatItIs:
      'Exoplanets are worlds orbiting stars beyond our Sun—almost always too dim and distant to photograph directly.',
    whatItDoes:
      'Astronomers detect them indirectly by measuring tiny dips in starlight (transits) and subtle red/blue starlight shifts (wobble).',
  },
  'solar-sails': {
    whatItIs:
      'A solar sail is an ultra-thin reflective spacecraft mirror propelled solely by sunlight.',
    whatItDoes:
      'Bouncing photons transfer their momentum to the sail, gently accelerating or braking a spacecraft’s orbit with zero fuel.',
  },
  supernovae: {
    whatItIs:
      'A supernova is the catastrophic explosion of a massive star when its core runs out of nuclear fuel and collapses under gravity.',
    whatItDoes:
      'The rebounding shockwave outshines an entire galaxy, leaves a dense neutron star or black hole, and scatters heavy elements like iron and gold into space.',
  },
  wormholes: {
    whatItIs:
      'A wormhole is a theoretical tunnel predicted by General Relativity that connects two distant regions of spacetime.',
    whatItDoes:
      'Rather than traveling faster than light, it shortens the journey itself by bridging folded spacetime geometry.',
  },
  'light-delay': {
    whatItIs:
      'Cosmic light delay is the travel time required for light or radio signals to cross vast distances at the universal speed limit c.',
    whatItDoes:
      'It creates multi-second pauses to the Moon and 12+ minute delays to Mars, making real-time remote driving impossible.',
  },
  wifi: {
    whatItIs:
      'Wi-Fi is a wireless local networking technology that transmits digital data using high-frequency radio waves.',
    whatItDoes:
      'A router encodes 1s and 0s into 2.4 GHz or 5 GHz waves, trading maximum speed against wall penetration and range.',
  },
  playstation: {
    whatItIs:
      'A modern PlayStation console is a specialized real-time computer built around an ultra-fast SSD and a unified CPU/GPU chip.',
    whatItDoes:
      'It reads controller inputs, streams 3D textures straight to shared GDDR6 memory, and renders 4K frames every 8–16 milliseconds.',
  },
  headphones: {
    whatItIs:
      'Headphones are miniature electro-acoustic transducers that convert electrical audio signals into audible air pressure.',
    whatItDoes:
      'A copper voice coil pushes against a magnet to vibrate a diaphragm—and in ANC mode, emits inverted waves to cancel noise.',
  },
  touchscreen: {
    whatItIs:
      'A capacitive touchscreen is a transparent grid of microscopic electrodes layered beneath your phone’s glass.',
    whatItDoes:
      'Your conductive finger distorts the local electric field at X/Y intersections, pinpointing touch without moving parts.',
  },
  oled: {
    whatItIs:
      'An OLED display is a screen made of millions of microscopic organic light-emitting diodes.',
    whatItDoes:
      'Each red, green, and blue sub-pixel lights up independently—allowing true blacks to turn completely off at 0 nits.',
  },
  battery: {
    whatItIs:
      'A lithium-ion battery is a rechargeable electrochemical cell that stores energy by moving lithium ions between two electrodes.',
    whatItDoes:
      'Ions shuttle through the liquid electrolyte while electrons are forced through your device’s outer circuit to deliver power.',
  },
  gps: {
    whatItIs:
      'GPS (Global Positioning System) is a constellation of satellites broadcasting synchronized atomic-clock timestamps.',
    whatItDoes:
      'Your receiver measures signal travel time from 4 satellites to trilaterate your exact 3D position anywhere on Earth.',
  },
  'fiber-optics': {
    whatItIs:
      'Fiber optics are hair-thin strands of ultra-pure glass engineered to carry pulses of laser light.',
    whatItDoes:
      'Total Internal Reflection traps light inside the core so internet data travels across oceans at ~200,000 km/s.',
  },
  'wireless-charging': {
    whatItIs:
      'Wireless charging transfers electrical energy across empty air using two aligned copper coils.',
    whatItDoes:
      'An oscillating magnetic field from the pad induces alternating current inside your phone’s receiver coil.',
  },
  camera: {
    whatItIs:
      'A camera combines a curved glass lens, an adjustable aperture, and a digital CMOS light sensor.',
    whatItDoes:
      'The lens bends diverging light rays from a scene so they converge sharply onto pixels—or blur into soft bokeh.',
  },
  'explore-3d': {
    whatItIs:
      '3D visualization projects three-dimensional coordinates (x, y, z) onto a flat screen using perspective geometry.',
    whatItDoes:
      'It lets you rotate, zoom, and inspect spatial structures like DNA helices, crystal lattices, and torus knots.',
  },
  escapement: {
    whatItIs:
      'A watch escapement is the mechanical heart of a timepiece that links the mainspring gear train to the balance wheel.',
    whatItDoes:
      'It locks and releases one gear tooth per beat, metering out stored spring energy into steady, accurate ticks.',
  },
  engine: {
    whatItIs:
      'A 4-stroke internal combustion engine converts chemical fuel energy into rotational mechanical work.',
    whatItDoes:
      'Each piston cycles through Intake, Compression, Power, and Exhaust to spin the crankshaft smoothly.',
  },
  gears: {
    whatItIs:
      'Gears are toothed mechanical wheels that mesh together to transmit rotation and force between shafts.',
    whatItDoes:
      'Changing the tooth ratio trades rotational speed for torque—multiplying turning force or boosting output RPM.',
  },
  airfoil: {
    whatItIs:
      'An airfoil is the curved cross-sectional shape of an airplane wing or turbine blade.',
    whatItDoes:
      'It deflects airflow downward and lowers pressure above the wing to generate lift—until steep angles trigger stall.',
  },
  suspension: {
    whatItIs:
      'A vehicle suspension pairs a flexible coil spring with a fluid-filled hydraulic shock absorber (damper).',
    whatItDoes:
      'The spring absorbs sudden road bumps while the damper converts oscillatory bounce energy into heat so the ride settles.',
  },
  differential: {
    whatItIs:
      'A differential is a planetary bevel-gear assembly mounted between a vehicle’s left and right drive wheels.',
    whatItDoes:
      'It splits engine torque while letting the outer wheel spin faster than the inner wheel around corners without skidding.',
  },
  'jet-engine': {
    whatItIs:
      'A turbofan jet engine is a continuous-flow air-breathing propulsion system used on modern aircraft.',
    whatItDoes:
      'It accelerates a massive bypass air stream with a front fan while compressing, igniting, and expanding core air.',
  },
};
