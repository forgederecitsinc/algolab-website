import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Flame, HelpCircle, Timer } from 'lucide-react';
import { labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

interface DailyPuzzle {
  id: string;
  category: string;
  difficulty: 'Medium' | 'Hard';
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  relatedRoute: string;
}

const DAILY_POOL: DailyPuzzle[] = [
  {
    id: 'roche-shear',
    category: 'Astrophysics',
    difficulty: 'Medium',
    question:
      'A moon drifts inside a giant planet’s Roche limit and breaks apart. Which particles in the resulting ring orbit fastest?',
    options: [
      'The innermost particles closest to the planet',
      'The outermost particles at the ring edge',
      'All ring particles orbit at the exact same angular speed',
      'Particles stop orbiting and hover',
    ],
    correctIndex: 0,
    hint: 'Think of Kepler’s Third Law: orbital speed increases as radius shrinks.',
    explanation:
      'Inner ring particles experience stronger gravity and orbit faster (ω ∝ r⁻³/²), shearing the debris into a flat ring.',
    relatedRoute: '/simulations/planetary-rings',
  },
  {
    id: 'sorting-nearly',
    category: 'Algorithms',
    difficulty: 'Medium',
    question:
      'Which sorting algorithm has O(n²) worst-case time on an already-sorted array when using a naive last-element pivot?',
    options: ['Quick Sort', 'Merge Sort', 'Heap Sort', 'Radix Sort'],
    correctIndex: 0,
    hint: 'A bad pivot splits an array into size (n - 1) and 0.',
    explanation:
      'Naive Quick Sort degrades to O(n²) on sorted or reversed inputs because every partition is maximally unbalanced.',
    relatedRoute: '/simulations/sorting',
  },
  {
    id: 'wifi-attenuation',
    category: 'Wireless Tech',
    difficulty: 'Medium',
    question:
      'You move your laptop behind two thick concrete walls. Which Wi-Fi band generally maintains a stronger connection?',
    options: ['2.4 GHz', '5 GHz', '60 GHz', 'Both attenuate identically'],
    correctIndex: 0,
    hint: 'Longer wavelengths diffract and penetrate solid obstacles better.',
    explanation:
      '2.4 GHz has a longer wavelength (~12.5 cm) than 5 GHz (~6 cm), allowing it to penetrate walls with less signal loss.',
    relatedRoute: '/simulations/wifi',
  },
  {
    id: 'lagrange-stability',
    category: 'Orbital Mechanics',
    difficulty: 'Hard',
    question:
      'Where did NASA place the James Webb Space Telescope (JWST), and why does it need periodic thruster burns?',
    options: [
      'At L2, which is an unstable saddle point',
      'At L4, which is permanently stable',
      'At L1, inside Earth’s shadow',
      'In a low-Earth polar orbit',
    ],
    correctIndex: 0,
    hint: 'L1, L2, and L3 lie along the Sun–Earth line.',
    explanation:
      'L2 sits ~1.5 million km beyond Earth. Like a marble on a saddle, it balances gravity and centrifugal force but needs small station-keeping burns.',
    relatedRoute: '/simulations/lagrange-points',
  },
  {
    id: 'fiber-tir',
    category: 'Photonics',
    difficulty: 'Medium',
    question:
      'Why does light stay trapped inside a fiber-optic cable as it bends gently around corners?',
    options: [
      'Total Internal Reflection off lower-index cladding',
      'Magnetic attraction pulling photons inward',
      'Silver mirrors coated on the outside',
      'Gravitational lensing',
    ],
    correctIndex: 0,
    hint: 'Compare the refractive index of the glass core vs. the surrounding cladding.',
    explanation:
      'When light in a high-index core hits lower-index cladding shallower than the critical angle, 100% of the light reflects back in.',
    relatedRoute: '/simulations/fiber-optics',
  },
];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyIndex(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash % DAILY_POOL.length;
}

export function DailyMissionPage() {
  const dateKey = getTodayKey();
  const puzzle = DAILY_POOL[getDailyIndex(dateKey)];
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const alreadyDone = progress.dailyCompletedDates.includes(dateKey);

  const [selected, setSelected] = useState<number | null>(alreadyDone ? puzzle.correctIndex : null);
  const [showHint, setShowHint] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [solved, setSolved] = useState(alreadyDone);

  useEffect(() => {
    if (solved) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [solved]);

  function handleAnswer(idx: number) {
    setSelected(idx);
    if (idx === puzzle.correctIndex) {
      setSolved(true);
      const score = Math.max(50, 150 - seconds * 2 - (showHint ? 20 : 0));
      labProgress.completeDaily(dateKey, score);
      soundEngine.playSuccess();
    } else {
      soundEngine.playClick();
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400">
            Daily Mission · {dateKey}
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Today’s Lab Challenge
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span>{progress.dailyStreak} day streak</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300">
            <Timer className="h-3.5 w-3.5 text-sky-400" />
            <span>{seconds}s</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
            {puzzle.category} · {puzzle.difficulty}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500">
            <Calendar className="h-3.5 w-3.5" />
            Refreshes daily
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-medium leading-relaxed text-zinc-100">
          {puzzle.question}
        </h2>

        <div className="mt-6 space-y-2.5">
          {puzzle.options.map((opt, idx) => {
            const isCorrect = idx === puzzle.correctIndex;
            const isSelected = selected === idx;
            let cls = 'border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/20';
            if (isSelected && isCorrect) {
              cls = 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200';
            } else if (isSelected && !isCorrect) {
              cls = 'border-rose-400/50 bg-rose-400/15 text-rose-200';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={solved}
                onClick={() => handleAnswer(idx)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${cls}`}
              >
                <span>{opt}</span>
                {isSelected && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHint ? 'Hide hint' : 'Need a hint?'}</span>
          </button>

          <Link
            to={puzzle.relatedRoute}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200"
          >
            <span>Test this in the simulation</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {showHint && !solved && (
          <p className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 text-xs text-zinc-300">
            Hint: {puzzle.hint}
          </p>
        )}

        {solved && (
          <div className="mt-6 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              Mission Complete · +75 XP
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">{puzzle.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
