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
      'Gear ratios, linkages, engines, fluid dynamics, and structural mechanics.',
    status: 'loading',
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
