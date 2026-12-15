export interface SimulationEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  status: 'live' | 'coming-soon';
  route?: string;
  tags: string[];
  accent: 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';
}

export const SITE_CONFIG = {
  name: 'AlgoLab',
  tagline: 'How computer science works, through interactive simulations.',
  description:
    'Explorable explanations that turn abstract algorithms and systems into tactile, visual experiments you can pause, step through, and race.',
};

export const SIMULATIONS: SimulationEntry[] = [
  {
    id: 'sorting',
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
    id: 'pathfinding',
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
    title: 'TCP/IP & Packet Routing',
    subtitle:
      'Simulate 3-way handshakes, packet loss, and congestion windows as data travels across an unreliable network.',
    category: 'Networking',
    status: 'coming-soon',
    tags: ['Packets', 'Congestion Control'],
    accent: 'rose',
  },
];
