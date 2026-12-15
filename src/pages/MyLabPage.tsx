import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Download,
  Heart,
  Image,
  Plus,
  Sliders,
  Trash2,
} from 'lucide-react';
import { SIMULATIONS } from '../config/site';
import { ACHIEVEMENTS, getLevelInfo, labProgress } from '../state/labProgress';
import { soundEngine } from '../audio/soundEngine';

export function MyLabPage() {
  const progress = useSyncExternalStore(labProgress.subscribe, labProgress.getSnapshot);
  const levelInfo = getLevelInfo(progress.xp);
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('General Observation');
  const [notes, setNotes] = useState('');

  const favoriteSims = SIMULATIONS.filter((s) => progress.favorites.includes(s.id));

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !notes.trim()) return;
    labProgress.addJournalEntry(title.trim(), topic.trim(), notes.trim());
    setTitle('');
    setNotes('');
    soundEngine.playSuccess();
  }

  function handleExportJournal() {
    const md = progress.journalEntries
      .map((j) => `## ${j.title}\n*${j.topic} · ${j.createdAt.slice(0, 10)}*\n\n${j.notes}\n`)
      .join('\n---\n\n');
    const blob = new Blob([md || '# AlgoLab Research Journal\n\nNo entries yet.'], {
      type: 'text/markdown',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'algolab-journal.md';
    a.click();
    URL.revokeObjectURL(url);
    soundEngine.playClick();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 space-y-12">
      {/* Researcher Profile Header */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
              Level {levelInfo.current.level} · {levelInfo.current.title}
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
              My Laboratory
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Your private scientific workspace—saved configs, generated artwork, favorites, and
              research notes stored locally on this device.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono text-lg font-semibold text-zinc-100">{progress.xp} XP</div>
              <div className="font-mono text-[11px] text-zinc-500">
                {levelInfo.next ? `${levelInfo.next.minXp - progress.xp} XP to Level ${levelInfo.next.level}` : 'Max Level'}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            style={{ width: `${levelInfo.progressPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 transition-all duration-500"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="text-zinc-500">Completed Labs</div>
            <div className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {progress.completedIds.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="text-zinc-500">Daily Streak</div>
            <div className="mt-1 font-mono text-base font-semibold text-amber-300">
              {progress.dailyStreak} days
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="text-zinc-500">Saved Artworks</div>
            <div className="mt-1 font-mono text-base font-semibold text-violet-300">
              {progress.savedArtworks.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="text-zinc-500">Milestones</div>
            <div className="mt-1 font-mono text-base font-semibold text-emerald-300">
              {progress.unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </div>
          </div>
        </div>
      </section>

      {/* Favorites & Saved Configs */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Heart className="h-4 w-4 text-rose-400" />
            <span>Favorite Simulations</span>
          </div>
          {favoriteSims.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Click the heart icon inside any simulation to pin it here.
            </p>
          ) : (
            <div className="space-y-2">
              {favoriteSims.map((sim) => (
                <div
                  key={sim.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <Link
                    to={sim.route ?? '/'}
                    className="text-sm font-medium text-zinc-100 hover:text-sky-300"
                  >
                    {sim.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => labProgress.toggleFavorite(sim.id)}
                    aria-label="Remove favorite"
                    className="text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Sliders className="h-4 w-4 text-sky-400" />
            <span>Saved Lab Configurations</span>
          </div>
          {progress.savedConfigs.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Save a configuration from Chaos Playground or God Mode to revisit it later.
            </p>
          ) : (
            <div className="space-y-2">
              {progress.savedConfigs.map((cfg) => (
                <div
                  key={cfg.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <div>
                    <Link
                      to={cfg.source}
                      className="text-sm font-medium text-zinc-100 hover:text-sky-300"
                    >
                      {cfg.title}
                    </Link>
                    <div className="font-mono text-[10px] text-zinc-500">
                      {Object.entries(cfg.params)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => labProgress.deleteConfig(cfg.id)}
                    aria-label="Delete configuration"
                    className="text-zinc-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Saved Generative Artworks */}
      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Image className="h-4 w-4 text-violet-400" />
            <span>Generative Art Gallery</span>
          </div>
          <Link to="/art-lab" className="text-xs text-violet-300 hover:text-violet-200">
            Open Art Lab →
          </Link>
        </div>

        {progress.savedArtworks.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Create and save mathematical artwork in the Generative Art Lab to display it here.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {progress.savedArtworks.map((art) => (
              <div
                key={art.id}
                className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#050507]"
              >
                <img src={art.dataUrl} alt={art.title} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="truncate font-medium text-zinc-200">{art.title}</span>
                  <button
                    type="button"
                    onClick={() => labProgress.deleteArtwork(art.id)}
                    aria-label="Delete artwork"
                    className="text-zinc-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Experiment Journal */}
      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <BookOpen className="h-4 w-4 text-emerald-400" />
            <span>Experiment Journal</span>
          </div>
          <button
            type="button"
            onClick={handleExportJournal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-white/20"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Markdown</span>
          </button>
        </div>

        <form onSubmit={handleAddNote} className="grid gap-3 sm:grid-cols-2 mb-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Experiment title (e.g. Roche Limit Breakup)"
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/20 focus:outline-none"
          />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic / Simulation"
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/20 focus:outline-none"
          />
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Record your observations, unexpected results, or hypothesis..."
            className="sm:col-span-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/20 focus:outline-none"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save Journal Entry (+25 XP)</span>
            </button>
          </div>
        </form>

        {progress.journalEntries.length === 0 ? (
          <p className="text-xs text-zinc-500">No journal entries yet.</p>
        ) : (
          <div className="space-y-3">
            {progress.journalEntries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-100">{entry.title}</h3>
                    <p className="font-mono text-[10px] text-zinc-500">
                      {entry.topic} · {entry.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => labProgress.deleteJournalEntry(entry.id)}
                    aria-label="Delete journal entry"
                    className="text-zinc-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300 whitespace-pre-wrap">
                  {entry.notes}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Achievement Badges */}
      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-100">
          <Award className="h-4 w-4 text-amber-300" />
          <span>Unlocked Milestones</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = progress.unlockedAchievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-xl border p-3.5 ${
                  unlocked
                    ? 'border-amber-400/30 bg-amber-400/10'
                    : 'border-white/[0.06] bg-white/[0.015] opacity-60'
                }`}
              >
                <div className="text-xs font-semibold text-zinc-100">
                  {a.secret && !unlocked ? 'Hidden Discovery' : a.title}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  {a.secret && !unlocked ? 'Click the AlgoLab logo 5 times.' : a.description}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
