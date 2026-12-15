import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Eye, HelpCircle, Swords, Trophy } from 'lucide-react';
import { RaceMode } from '../simulations/sorting/RaceMode';
import { labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

type ChallengeTab = 'battles' | 'mysteries' | 'records';

interface MysteryCase {
  id: string;
  title: string;
  phenomenon: string;
  clue: string;
  question: string;
  options: string[];
  correctIndex: number;
  reveal: string;
  simRoute: string;
}

const MYSTERIES: MysteryCase[] = [
  {
    id: 'mystery-mass',
    title: 'Mystery 01 · The Invisible Companion',
    phenomenon:
      'A star appears completely alone in telescope images, yet its spectrum shifts slightly blue, then red, every 14 days.',
    clue: 'Check the Doppler Wobble mode in the Exoplanets lab.',
    question: 'What is causing the star to shift blue and red periodically?',
    options: [
      'An unseen orbiting exoplanet tugging the star back and forth',
      'The star is expanding and shrinking like a balloon',
      'Light bouncing off a nearby wormhole',
    ],
    correctIndex: 0,
    reveal:
      'Even a small planet tugs its host star around their shared center of mass—creating a measurable Doppler wobble.',
    simRoute: '/simulations/exoplanets',
  },
  {
    id: 'mystery-critical',
    title: 'Mystery 02 · The Disappearing Laser',
    phenomenon:
      'A laser beam bounces cleanly down a glass fiber until you bend the cable sharply—suddenly the far end goes dark.',
    clue: 'Test steep entry angles in the Fiber Optics simulation.',
    question: 'Why did the light suddenly vanish from the output?',
    options: [
      'The bend exceeded the critical angle, breaking Total Internal Reflection',
      'The photons ran out of kinetic energy',
      'The glass core turned opaque when bent',
    ],
    correctIndex: 0,
    reveal:
      'Past the critical angle, light refracts into the outer cladding instead of reflecting back into the core.',
    simRoute: '/simulations/fiber-optics',
  },
  {
    id: 'mystery-orbit',
    title: 'Mystery 03 · The Falling Rocket',
    phenomenon:
      'A rocket launches straight up past 200 km into space—higher than the ISS—yet minutes later it crashes back to Earth.',
    clue: 'Compare Straight Up vs. Gravity Turn in the Rockets lab.',
    question: 'What was missing from the launch trajectory?',
    options: [
      'High sideways orbital velocity (~7.8 km/s) to miss Earth as it falls',
      'Enough altitude to escape Earth’s gravity completely',
      'A heavier nose cone',
    ],
    correctIndex: 0,
    reveal:
      'Orbit isn’t about escaping gravity—it’s about moving sideways so fast that Earth’s surface curves away beneath you.',
    simRoute: '/simulations/rockets',
  },
];

export function ChallengeZonePage() {
  const [tab, setTab] = useState<ChallengeTab>('battles');
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Compete &amp; Deduce
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            Challenge Zone
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
            Pit algorithms head-to-head, solve mystery phenomena through experimentation, and track
            your personal records.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1 text-xs">
          {(
            [
              { id: 'battles', label: 'Algorithm Battles', icon: Swords },
              { id: 'mysteries', label: 'Mystery Labs', icon: Eye },
              { id: 'records', label: 'Local Records', icon: Trophy },
            ] as { id: ChallengeTab; label: string; icon: typeof Swords }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  active ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'battles' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs text-zinc-400">
            Note: Algorithm speed depends on input shape (Random, Nearly Sorted, Reversed, Few
            Unique) and step counts—race different pairs below to see why.
          </div>
          <RaceMode />
        </div>
      )}

      {tab === 'mysteries' && (
        <div className="grid gap-5 md:grid-cols-3">
          {MYSTERIES.map((m) => {
            const solved = progress.mysteriesSolved.includes(m.id);
            const chosen = answers[m.id];
            return (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] text-sky-400">Investigation</span>
                    {solved && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Solved
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-zinc-100">{m.title}</h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-400">
                    {m.phenomenon}
                  </p>

                  <p className="mt-4 text-xs font-medium text-zinc-200">{m.question}</p>
                  <div className="mt-2.5 space-y-2">
                    {m.options.map((opt, idx) => {
                      const isCorrect = idx === m.correctIndex;
                      const isSel = chosen === idx || (solved && isCorrect);
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={solved}
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [m.id]: idx }));
                            if (isCorrect) {
                              labProgress.solveMystery(m.id);
                              soundEngine.playSuccess();
                            } else {
                              soundEngine.playClick();
                            }
                          }}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            isSel && isCorrect
                              ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                              : isSel
                                ? 'border-rose-400/50 bg-rose-400/15 text-rose-200'
                                : 'border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/20'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  {solved ? (
                    <p className="text-xs leading-relaxed text-emerald-300">{m.reveal}</p>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedHints((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Clue</span>
                      </button>
                      <Link
                        to={m.simRoute}
                        className="text-xs font-medium text-sky-300 hover:text-sky-200"
                      >
                        Investigate in Lab →
                      </Link>
                    </div>
                  )}
                  {revealedHints[m.id] && !solved && (
                    <p className="mt-2 text-xs text-zinc-400">{m.clue}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'records' && (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">
                Local Personal Records (This Device)
              </h2>
              <p className="text-xs text-zinc-400">
                AlgoLab runs 100% locally without a backend—your scores and streaks are stored
                privately on this device rather than fabricated global rankings.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 font-mono text-xs text-amber-300">
              <Award className="h-3.5 w-3.5" />
              {progress.xp} XP
            </span>
          </div>

          {progress.personalRecords.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">
              Complete a Daily Mission or Mystery Lab to set your first personal record.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {progress.personalRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-100">{rec.label}</div>
                    <div className="font-mono text-[11px] text-zinc-500">{rec.category}</div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-emerald-300">
                    {rec.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
