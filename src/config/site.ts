export type CategoryId = 'computer-science' | 'tech' | 'space' | 'mechanical' | 'software';

export interface CategoryEntry {
  id: CategoryId;
  label: string;
  route: string;
  description: string;
  status: 'live' | 'loading';
  accent: 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';
}

export interface SimulationEntry {
  id: string;
  categoryId: CategoryId;
  title: string;
  subtitle: string;
  category: string;
  status: 'live' | 'coming-soon';
  route?: string;
  tags: string[];
  accent: 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';
}

export const ACCENT_CLASSES: Record<SimulationEntry['accent'], string> = {
  cyan: 'border-cyan-500/30 hover:border-cyan-400/60 bg-cyan-500/5',
  emerald: 'border-zinc-800 bg-zinc-900/40',
  violet: 'border-violet-500/30 hover:border-violet-400/60 bg-violet-500/5',
  amber: 'border-zinc-800 bg-zinc-900/40',
  rose: 'border-zinc-800 bg-zinc-900/40',
};

export const BADGE_CLASSES: Record<SimulationEntry['accent'], string> = {
  cyan: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30',
  emerald: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  violet: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
  amber: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
  rose: 'text-rose-300 bg-rose-500/10 border-rose-500/20',
};

export const SITE_CONFIG = {
  name: 'AlgoLab',
  tagline: 'How things work, through interactive simulations.',
  description:
    'Explorable explanations that turn abstract algorithms, hardware, and systems into tactile, visual experiments you can pause, step through, and race.',
};

export const CATEGORIES: CategoryEntry[] = [
  {
    id: 'computer-science',
    label: 'Computer Science',
    route: '/computer-science',
    description:
      'Algorithms, graph search, cryptography, networking, and machine learning visualized step by step.',
    status: 'live',
    accent: 'cyan',
  },
  {
    id: 'tech',
    label: 'Tech',
    route: '/tech',
    description:
      'Wireless networking, semiconductors, CPUs, memory hierarchies, and modern hardware systems.',
    status: 'live',
    accent: 'emerald',
  },
  {
    id: 'space',
    label: 'Space',
    route: '/space',
    description:
      'Orbital mechanics, rocket propulsion, gravity assists, and deep-space communications.',
    status: 'live',
    accent: 'violet',
  },
  {
    id: 'mechanical',
    label: 'Mechanical',
    route: '/mechanical',
    description:
      'Watch escapements, 4-stroke engines, gear ratios, airfoils, suspension, differentials, and jet turbines.',
    status: 'live',
    accent: 'amber',
  },
  {
    id: 'software',
    label: 'Software',
    route: '/software',
    description:
      'Compilers, databases, distributed consensus, containers, and browser rendering pipelines.',
    status: 'loading',
    accent: 'rose',
  },
];

export const SIMULATIONS: SimulationEntry[] = [
  {
    id: 'sorting',
    categoryId: 'computer-science',
    title: 'Sorting Algorithms',
    subtitle:
      'Watch Bubble, Merge, Quick, and Heap Sort reorganize data step-by-step—and race them head-to-head on different input shapes.',
    category: 'Algorithms',
    status: 'live',
    route: '/simulations/sorting',
    tags: ['O(n²) vs O(n log n)', 'Code Trace', 'Race Mode'],
    accent: 'cyan',
  },
  {
    id: 'wifi',
    categoryId: 'tech',
    title: 'How Wi-Fi Works',
    subtitle:
      'Drag devices and walls around a router to see how radio waves, 2.4 GHz vs. 5 GHz bands, and signal attenuation affect wireless speed.',
    category: 'Wireless',
    status: 'live',
    route: '/simulations/wifi',
    tags: ['Radio Waves', '2.4 vs 5 GHz', 'Signal Loss'],
    accent: 'emerald',
  },
  {
    id: 'playstation',
    categoryId: 'tech',
    title: 'How PlayStation Works',
    subtitle:
      'Trace a DualSense button press through the custom SSD, unified Zen 2 + RDNA 2 APU, and 4K display pipeline in real time.',
    category: 'Consoles',
    status: 'live',
    route: '/simulations/playstation',
    tags: ['Custom SSD', 'Unified APU', 'Ray Tracing'],
    accent: 'cyan',
  },
  {
    id: 'headphones',
    categoryId: 'tech',
    title: 'How Headphones Work',
    subtitle:
      'Watch a voice coil and diaphragm push air molecules into sound waves—and see how active noise cancellation flattens outside noise.',
    category: 'Acoustics',
    status: 'live',
    route: '/simulations/headphones',
    tags: ['Voice Coil', 'Sound Waves', 'Noise Canceling'],
    accent: 'amber',
  },
  {
    id: 'touchscreen',
    categoryId: 'tech',
    title: 'How Touchscreens Work',
    subtitle:
      'Distort electric field lines across a transparent electrode grid to see how capacitive sensing locates your finger.',
    category: 'Hardware',
    status: 'live',
    route: '/simulations/touchscreen',
    tags: ['Capacitive Grid', 'Electric Field', 'ITO'],
    accent: 'cyan',
  },
  {
    id: 'oled',
    categoryId: 'tech',
    title: 'How OLED Screens Work',
    subtitle:
      'Light up individual red, green, and blue organic diodes while true blacks stay completely powered off.',
    category: 'Displays',
    status: 'live',
    route: '/simulations/oled',
    tags: ['RGB Sub-Pixels', 'True Black', 'Self-Emissive'],
    accent: 'violet',
  },
  {
    id: 'battery',
    categoryId: 'tech',
    title: 'How Lithium-Ion Batteries Work',
    subtitle:
      'Watch lithium ions drift between anode and cathode while electrons flow through your device’s outer circuit.',
    category: 'Energy',
    status: 'live',
    route: '/simulations/battery',
    tags: ['Li+ Ions', 'Anode & Cathode', 'Charge Cycle'],
    accent: 'emerald',
  },
  {
    id: 'gps',
    categoryId: 'tech',
    title: 'How GPS Works',
    subtitle:
      'Drag your device across Earth as orbiting satellites pulse timing circles to trilaterate your exact position.',
    category: 'Navigation',
    status: 'live',
    route: '/simulations/gps',
    tags: ['Trilateration', 'Atomic Clocks', 'Satellites'],
    accent: 'amber',
  },
  {
    id: 'fiber-optics',
    categoryId: 'tech',
    title: 'How Fiber Optics Work',
    subtitle:
      'Change a laser’s entry angle to bounce light down a glass core via total internal reflection—or leak past the critical angle.',
    category: 'Photonics',
    status: 'live',
    route: '/simulations/fiber-optics',
    tags: ['Total Internal Reflection', 'Laser Pulses', 'Refraction'],
    accent: 'cyan',
  },
  {
    id: 'wireless-charging',
    categoryId: 'tech',
    title: 'How Wireless Charging Works',
    subtitle:
      'Move a phone over a charging pad to see oscillating magnetic flux link two copper coils and induce current.',
    category: 'Power',
    status: 'live',
    route: '/simulations/wireless-charging',
    tags: ['Inductive Coils', 'Magnetic Flux', 'Alignment'],
    accent: 'emerald',
  },
  {
    id: 'camera',
    categoryId: 'tech',
    title: 'How Camera Sensors & Lenses Work',
    subtitle:
      'Slide a convex glass lens and switch apertures to focus light rays onto a CMOS sensor—or create soft bokeh blur.',
    category: 'Optics',
    status: 'live',
    route: '/simulations/camera',
    tags: ['Focal Length', 'Aperture', 'Bokeh'],
    accent: 'amber',
  },
  {
    id: 'black-holes',
    categoryId: 'space',
    title: 'How Black Holes Work',
    subtitle:
      'Fire photons and matter probes past an event horizon to explore gravitational lensing, the photon sphere, time dilation, and tidal capture.',
    category: 'Astrophysics',
    status: 'live',
    route: '/simulations/black-holes',
    tags: ['Event Horizon', 'Gravitational Lensing', 'Time Dilation'],
    accent: 'violet',
  },
  {
    id: 'gravitational-waves',
    categoryId: 'space',
    title: 'How Gravitational Waves Work',
    subtitle:
      'Watch two orbiting black holes spiral inward, radiating spacetime ripples that stretch and squeeze space until they merge.',
    category: 'Relativity',
    status: 'live',
    route: '/simulations/gravitational-waves',
    tags: ['Binary Inspiral', 'Spacetime Strain', 'Merger Chirp'],
    accent: 'violet',
  },
  {
    id: 'orbits',
    categoryId: 'space',
    title: 'How Orbits Work',
    subtitle:
      'Launch planets around a star and watch Kepler’s laws sweep out equal areas in equal time as speed shifts.',
    category: 'Orbital Mechanics',
    status: 'live',
    route: '/simulations/orbits',
    tags: ['Kepler’s Laws', 'Ellipses', 'Binary Stars'],
    accent: 'cyan',
  },
  {
    id: 'gravity-assist',
    categoryId: 'space',
    title: 'How Gravity Assists Work',
    subtitle:
      'Aim a probe past a moving planet to steal orbital momentum and whip out at higher speed—without burning fuel.',
    category: 'Astrodynamics',
    status: 'live',
    route: '/simulations/gravity-assist',
    tags: ['Planetary Slingshot', 'Momentum', 'Voyager'],
    accent: 'emerald',
  },
  {
    id: 'tides',
    categoryId: 'space',
    title: 'How Tides Work',
    subtitle:
      'Drag the Moon around Earth to watch the fluid ocean shell bulge on both sides and shift between Spring and Neap tides.',
    category: 'Planetary Physics',
    status: 'live',
    route: '/simulations/tides',
    tags: ['Tidal Bulge', 'Spring & Neap', 'Earth–Moon–Sun'],
    accent: 'cyan',
  },
  {
    id: 'lagrange-points',
    categoryId: 'space',
    title: 'How Lagrange Points Work',
    subtitle:
      'Drop a telescope in the Sun–Earth rotating gravity field to balance at L1/L2 or trace tadpole orbits around L4/L5.',
    category: '3-Body Problem',
    status: 'live',
    route: '/simulations/lagrange-points',
    tags: ['L1–L5', 'JWST', 'Rotating Frame'],
    accent: 'emerald',
  },
  {
    id: 'pulsars',
    categoryId: 'space',
    title: 'How Pulsars Work',
    subtitle:
      'Tilt the magnetic axis of a fast-spinning neutron star sweeping twin lighthouse beams—or spin it up via accretion.',
    category: 'Neutron Stars',
    status: 'live',
    route: '/simulations/pulsars',
    tags: ['Millisecond Pulsar', 'Magnetic Field', 'Accretion'],
    accent: 'cyan',
  },
  {
    id: 'rockets',
    categoryId: 'space',
    title: 'How Rockets Reach Orbit',
    subtitle:
      'Compare launching straight up vs. a gravity turn to see why reaching orbit is about going sideways fast.',
    category: 'Propulsion',
    status: 'live',
    route: '/simulations/rockets',
    tags: ['Gravity Turn', 'Staging', 'Orbital Velocity'],
    accent: 'amber',
  },
  {
    id: 'planetary-rings',
    categoryId: 'space',
    title: 'How Planetary Rings Form',
    subtitle:
      'Drag a moon inside the Roche limit to watch tidal gravity shred it into thousands of shimmering ring particles.',
    category: 'Planetary Science',
    status: 'live',
    route: '/simulations/planetary-rings',
    tags: ['Roche Limit', 'Tidal Breakup', 'Saturn Rings'],
    accent: 'amber',
  },
  {
    id: 'protoplanetary-disk',
    categoryId: 'space',
    title: 'How Stars & Planets Form',
    subtitle:
      'Watch a cold dust cloud collapse into a spinning disk, ignite a protostar, and sweep out planetary lanes.',
    category: 'Star Formation',
    status: 'live',
    route: '/simulations/protoplanetary-disk',
    tags: ['Protoplanetary Disk', 'Accretion', 'Orbital Lanes'],
    accent: 'amber',
  },
  {
    id: 'auroras',
    categoryId: 'space',
    title: 'How Solar Wind & Auroras Work',
    subtitle:
      'See charged solar particles deflect around Earth’s magnetic shield and funnel into the poles as glowing auroras.',
    category: 'Magnetosphere',
    status: 'live',
    route: '/simulations/auroras',
    tags: ['Solar Wind', 'Magnetic Field', 'Auroras'],
    accent: 'emerald',
  },
  {
    id: 'exoplanets',
    categoryId: 'space',
    title: 'How Exoplanets Are Found',
    subtitle:
      'Tilt a planet’s orbit to watch starlight dip during transits and shift red/blue from gravitational wobble.',
    category: 'Observation',
    status: 'live',
    route: '/simulations/exoplanets',
    tags: ['Transit Dip', 'Doppler Wobble', 'Light Curve'],
    accent: 'cyan',
  },
  {
    id: 'solar-sails',
    categoryId: 'space',
    title: 'How Solar Sails Work',
    subtitle:
      'Bounce continuous sunlight off a reflective sail to climb outward or spiral inward with zero fuel.',
    category: 'Propulsion',
    status: 'live',
    route: '/simulations/solar-sails',
    tags: ['Photon Pressure', 'Solar Sail', 'Fuel-Free'],
    accent: 'amber',
  },
  {
    id: 'supernovae',
    categoryId: 'space',
    title: 'How Supernovae Work',
    subtitle:
      'Trigger a massive star’s core collapse and watch the rebounding shockwave scatter heavy elements into space.',
    category: 'Stellar Evolution',
    status: 'live',
    route: '/simulations/supernovae',
    tags: ['Core Collapse', 'Shockwave', 'Nebula'],
    accent: 'rose',
  },
  {
    id: 'wormholes',
    categoryId: 'space',
    title: 'How Wormholes Work',
    subtitle:
      'Compare a photon’s long journey across flat spacetime against a shortcut through a curved wormhole throat.',
    category: 'Relativity',
    status: 'live',
    route: '/simulations/wormholes',
    tags: ['Spacetime', 'Einstein–Rosen', 'Shortcuts'],
    accent: 'violet',
  },
  {
    id: 'light-delay',
    categoryId: 'space',
    title: 'How Cosmic Light Delay Works',
    subtitle:
      'Send a radio pulse at the speed of light from Earth to the Moon or Mars to feel deep-space communication lag.',
    category: 'Relativity',
    status: 'live',
    route: '/simulations/light-delay',
    tags: ['Speed of Light', 'Earth–Mars', 'Signal Lag'],
    accent: 'cyan',
  },
  {
    id: 'escapement',
    categoryId: 'mechanical',
    title: 'How Watch Escapements Work',
    subtitle:
      'Watch a Swiss lever escapement, balance wheel, and hairspring meter out mainspring tension one beat at a time.',
    category: 'Horology',
    status: 'live',
    route: '/simulations/escapement',
    tags: ['Escapement', 'Hairspring', 'Timekeeping'],
    accent: 'amber',
  },
  {
    id: 'engine',
    categoryId: 'mechanical',
    title: 'How a 4-Stroke Engine Works',
    subtitle:
      'Rev the RPM to watch pistons, valves, and spark plugs cycle through Intake, Compression, Power, and Exhaust.',
    category: 'Thermodynamics',
    status: 'live',
    route: '/simulations/engine',
    tags: ['4-Stroke', 'Crankshaft', 'Firing Order'],
    accent: 'rose',
  },
  {
    id: 'gears',
    categoryId: 'mechanical',
    title: 'How Gears & Torque Work',
    subtitle:
      'Resize the output gear to feel the mechanical trade-off between rotational speed and multiplying torque.',
    category: 'Kinematics',
    status: 'live',
    route: '/simulations/gears',
    tags: ['Gear Ratio', 'Torque', 'RPM'],
    accent: 'cyan',
  },
  {
    id: 'airfoil',
    categoryId: 'mechanical',
    title: 'How Airfoils & Lift Work',
    subtitle:
      'Tilt a wing’s angle of attack to see smooth airflow streamlines generate lift—until steep angles trigger stall.',
    category: 'Aerodynamics',
    status: 'live',
    route: '/simulations/airfoil',
    tags: ['Streamlines', 'Lift', 'Stall'],
    accent: 'cyan',
  },
  {
    id: 'suspension',
    categoryId: 'mechanical',
    title: 'How Suspension & Dampers Work',
    subtitle:
      'Compare an undamped coil spring bouncing endlessly against a tuned fluid shock absorber settling in one stroke.',
    category: 'Dynamics',
    status: 'live',
    route: '/simulations/suspension',
    tags: ['Coil Spring', 'Damper', 'Oscillation'],
    accent: 'emerald',
  },
  {
    id: 'differential',
    categoryId: 'mechanical',
    title: 'How a Differential Works',
    subtitle:
      'Steer left or right to watch spider gears wake up and let the outer wheel spin faster without skidding.',
    category: 'Drivetrain',
    status: 'live',
    route: '/simulations/differential',
    tags: ['Spider Gears', 'Cornering', 'Axles'],
    accent: 'amber',
  },
  {
    id: 'jet-engine',
    categoryId: 'mechanical',
    title: 'How Jet Engines Work',
    subtitle:
      'Throttle thrust to watch air compress, ignite in the core, and accelerate past the high-bypass front fan.',
    category: 'Propulsion',
    status: 'live',
    route: '/simulations/jet-engine',
    tags: ['Turbofan', 'Bypass Air', 'Combustion'],
    accent: 'rose',
  },
  {
    id: 'explore-3d',
    categoryId: 'tech',
    title: 'Explore in 3D',
    subtitle:
      'Rotate, zoom, and inspect 3D molecular helices, torus knots, crystal lattices, and polyhedra in real time.',
    category: '3D Geometry',
    status: 'live',
    route: '/simulations/3d-lab',
    tags: ['3D Projection', 'Molecules', 'Topology'],
    accent: 'violet',
  },
  {
    id: 'pathfinding',
    categoryId: 'computer-science',
    title: 'Pathfinding: A* vs. Dijkstra',
    subtitle:
      'Draw walls and terrain weights on a grid to see how heuristics guide A* toward the goal compared to Dijkstra and BFS.',
    category: 'Graph Search',
    status: 'coming-soon',
    tags: ['Heuristics', 'Grid Search', 'Shortest Path'],
    accent: 'emerald',
  },
  {
    id: 'neural-nets',
    categoryId: 'computer-science',
    title: 'Neural Networks & Backprop',
    subtitle:
      'Tweak weights, learning rates, and activation functions to watch a network bend a 2D decision boundary in real time.',
    category: 'Machine Learning',
    status: 'coming-soon',
    tags: ['Gradient Descent', 'Decision Boundary'],
    accent: 'violet',
  },
  {
    id: 'cryptography',
    categoryId: 'computer-science',
    title: 'Public-Key Cryptography',
    subtitle:
      'Visualize Diffie-Hellman key exchange and modular arithmetic to see how strangers agree on a secret in public.',
    category: 'Security',
    status: 'coming-soon',
    tags: ['Diffie-Hellman', 'RSA', 'Modular Math'],
    accent: 'amber',
  },
  {
    id: 'tcp-ip',
    categoryId: 'computer-science',
    title: 'TCP/IP & Packet Routing',
    subtitle:
      'Simulate 3-way handshakes, packet loss, and congestion windows as data travels across an unreliable network.',
    category: 'Networking',
    status: 'coming-soon',
    tags: ['Packets', 'Congestion Control'],
    accent: 'rose',
  },
];
