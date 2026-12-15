import { SIMULATIONS } from '../config/site';
import { soundEngine } from '../audio/soundEngine';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  secret?: boolean;
}

export interface LabLevel {
  level: number;
  title: string;
  minXp: number;
}

export const LAB_LEVELS: LabLevel[] = [
  { level: 1, title: 'Beginner Researcher', minXp: 0 },
  { level: 2, title: 'Junior Explorer', minXp: 100 },
  { level: 3, title: 'Algorithm Apprentice', minXp: 250 },
  { level: 4, title: 'Simulation Specialist', minXp: 500 },
  { level: 5, title: 'Advanced Researcher', minXp: 850 },
  { level: 6, title: 'Master Experimenter', minXp: 1300 },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-experiment',
    title: 'First Signal',
    description: 'Complete your first interactive simulation.',
  },
  {
    id: 'curious-mind',
    title: 'Curious Mind',
    description: 'Experiment with 5 different simulations.',
  },
  {
    id: 'deep-diver',
    title: 'Deep Diver',
    description: 'Compare modes and explore advanced controls inside a lab.',
  },
  {
    id: 'polymath',
    title: 'Polymath',
    description: 'Explore simulations across Space, Tech, Mechanical, and CS.',
  },
  {
    id: 'creative-scientist',
    title: 'Creative Scientist',
    description: 'Generate and save your first piece in the Generative Art Lab.',
  },
  {
    id: 'challenge-champion',
    title: 'Challenge Champion',
    description: 'Complete a Daily Mission or Mystery Experiment.',
  },
  {
    id: 'astrophysicist',
    title: 'Astrophysicist',
    description: 'Complete 4 different Space simulations.',
  },
  {
    id: 'event-horizon',
    title: 'Event Horizon',
    description: 'Uncover the hidden laboratory Easter egg.',
    secret: true,
  },
];

export interface SavedConfig {
  id: string;
  title: string;
  source: string;
  params: Record<string, number | string | boolean>;
  createdAt: string;
}

export interface SavedArtwork {
  id: string;
  title: string;
  mode: string;
  dataUrl: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  topic: string;
  notes: string;
  createdAt: string;
}

export interface PersonalRecord {
  id: string;
  label: string;
  value: string;
  category: string;
  updatedAt: string;
}

export interface LabProgressState {
  xp: number;
  visitedIds: string[];
  completedIds: string[];
  recentIds: string[];
  favorites: string[];
  lastVisitedId: string | null;
  unlockedAchievements: string[];
  guideDismissed: boolean;
  modeSwitchedCount: number;
  dailyCompletedDates: string[];
  dailyStreak: number;
  mysteriesSolved: string[];
  savedConfigs: SavedConfig[];
  savedArtworks: SavedArtwork[];
  journalEntries: JournalEntry[];
  personalRecords: PersonalRecord[];
}

const STORAGE_KEY = 'algolab_progress_v1';

const DEFAULT_STATE: LabProgressState = {
  xp: 0,
  visitedIds: [],
  completedIds: [],
  recentIds: [],
  favorites: [],
  lastVisitedId: null,
  unlockedAchievements: [],
  guideDismissed: false,
  modeSwitchedCount: 0,
  dailyCompletedDates: [],
  dailyStreak: 0,
  mysteriesSolved: [],
  savedConfigs: [],
  savedArtworks: [],
  journalEntries: [],
  personalRecords: [],
};

function loadState(): LabProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LabProgressState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function getLevelInfo(xp: number): {
  current: LabLevel;
  next: LabLevel | null;
  progressPct: number;
} {
  let current = LAB_LEVELS[0];
  let next: LabLevel | null = LAB_LEVELS[1];
  for (let i = 0; i < LAB_LEVELS.length; i++) {
    if (xp >= LAB_LEVELS[i].minXp) {
      current = LAB_LEVELS[i];
      next = LAB_LEVELS[i + 1] ?? null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

class LabProgressStore {
  private state: LabProgressState = loadState();
  private listeners = new Set<() => void>();
  private toastListeners = new Set<(achievement: AchievementDef) => void>();

  private persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors
    }
    this.listeners.forEach((fn) => fn());
  }

  public getSnapshot = (): LabProgressState => this.state;

  public subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  public subscribeToasts = (fn: (a: AchievementDef) => void): (() => void) => {
    this.toastListeners.add(fn);
    return () => this.toastListeners.delete(fn);
  };

  private unlock(id: string) {
    if (this.state.unlockedAchievements.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    this.state = {
      ...this.state,
      unlockedAchievements: [...this.state.unlockedAchievements, id],
      xp: this.state.xp + 25,
    };
    soundEngine.playSuccess();
    this.toastListeners.forEach((fn) => fn(def));
  }

  private evaluateAchievements() {
    const {
      completedIds,
      visitedIds,
      modeSwitchedCount,
      savedArtworks,
      dailyCompletedDates,
      mysteriesSolved,
    } = this.state;

    if (completedIds.length >= 1) this.unlock('first-experiment');
    if (completedIds.length >= 5) this.unlock('curious-mind');
    if (modeSwitchedCount >= 2 && completedIds.length >= 1) this.unlock('deep-diver');
    if (savedArtworks.length >= 1) this.unlock('creative-scientist');
    if (dailyCompletedDates.length >= 1 || mysteriesSolved.length >= 1) {
      this.unlock('challenge-champion');
    }

    const exploredCats = new Set(
      visitedIds
        .map((id) => SIMULATIONS.find((s) => s.id === id)?.categoryId)
        .filter(Boolean),
    );
    if (
      exploredCats.has('space') &&
      exploredCats.has('tech') &&
      exploredCats.has('mechanical') &&
      exploredCats.has('computer-science')
    ) {
      this.unlock('polymath');
    }

    const spaceCompleted = completedIds.filter(
      (id) => SIMULATIONS.find((s) => s.id === id)?.categoryId === 'space',
    );
    if (spaceCompleted.length >= 4) this.unlock('astrophysicist');
  }

  public addXp(amount: number) {
    this.state = { ...this.state, xp: this.state.xp + amount };
    this.persist();
  }

  public markVisited(simId: string) {
    const visitedIds = this.state.visitedIds.includes(simId)
      ? this.state.visitedIds
      : [...this.state.visitedIds, simId];
    const recentIds = [simId, ...this.state.recentIds.filter((id) => id !== simId)].slice(0, 6);
    this.state = {
      ...this.state,
      visitedIds,
      recentIds,
      lastVisitedId: simId,
    };
    this.evaluateAchievements();
    this.persist();
  }

  public markCompleted(simId: string) {
    if (this.state.completedIds.includes(simId)) return;
    this.state = {
      ...this.state,
      completedIds: [...this.state.completedIds, simId],
      xp: this.state.xp + 40,
    };
    this.evaluateAchievements();
    this.persist();
  }

  public recordModeSwitch(simId: string) {
    this.state = {
      ...this.state,
      modeSwitchedCount: this.state.modeSwitchedCount + 1,
    };
    this.markCompleted(simId);
  }

  public toggleFavorite(simId: string) {
    const exists = this.state.favorites.includes(simId);
    this.state = {
      ...this.state,
      favorites: exists
        ? this.state.favorites.filter((id) => id !== simId)
        : [simId, ...this.state.favorites],
    };
    this.persist();
  }

  public completeDaily(dateKey: string, score: number) {
    if (this.state.dailyCompletedDates.includes(dateKey)) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const nextStreak = this.state.dailyCompletedDates.includes(yesterday)
      ? this.state.dailyStreak + 1
      : 1;
    this.state = {
      ...this.state,
      dailyCompletedDates: [dateKey, ...this.state.dailyCompletedDates],
      dailyStreak: nextStreak,
      xp: this.state.xp + 75,
    };
    this.recordPersonalRecord('daily-best', 'Best Daily Mission Score', `${score} pts`, 'Daily');
    this.evaluateAchievements();
    this.persist();
  }

  public solveMystery(mysteryId: string) {
    if (this.state.mysteriesSolved.includes(mysteryId)) return;
    this.state = {
      ...this.state,
      mysteriesSolved: [...this.state.mysteriesSolved, mysteryId],
      xp: this.state.xp + 60,
    };
    this.evaluateAchievements();
    this.persist();
  }

  public saveConfig(title: string, source: string, params: SavedConfig['params']) {
    const entry: SavedConfig = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      source,
      params,
      createdAt: new Date().toISOString(),
    };
    this.state = {
      ...this.state,
      savedConfigs: [entry, ...this.state.savedConfigs].slice(0, 20),
      xp: this.state.xp + 20,
    };
    this.persist();
  }

  public deleteConfig(id: string) {
    this.state = {
      ...this.state,
      savedConfigs: this.state.savedConfigs.filter((c) => c.id !== id),
    };
    this.persist();
  }

  public saveArtwork(title: string, mode: string, dataUrl: string) {
    const entry: SavedArtwork = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      mode,
      dataUrl,
      createdAt: new Date().toISOString(),
    };
    this.state = {
      ...this.state,
      savedArtworks: [entry, ...this.state.savedArtworks].slice(0, 12),
      xp: this.state.xp + 30,
    };
    this.evaluateAchievements();
    this.persist();
  }

  public deleteArtwork(id: string) {
    this.state = {
      ...this.state,
      savedArtworks: this.state.savedArtworks.filter((a) => a.id !== id),
    };
    this.persist();
  }

  public addJournalEntry(title: string, topic: string, notes: string) {
    const entry: JournalEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      topic,
      notes,
      createdAt: new Date().toISOString(),
    };
    this.state = {
      ...this.state,
      journalEntries: [entry, ...this.state.journalEntries],
      xp: this.state.xp + 25,
    };
    this.persist();
  }

  public deleteJournalEntry(id: string) {
    this.state = {
      ...this.state,
      journalEntries: this.state.journalEntries.filter((j) => j.id !== id),
    };
    this.persist();
  }

  public recordPersonalRecord(id: string, label: string, value: string, category: string) {
    const existing = this.state.personalRecords.filter((r) => r.id !== id);
    this.state = {
      ...this.state,
      personalRecords: [
        { id, label, value, category, updatedAt: new Date().toISOString() },
        ...existing,
      ].slice(0, 16),
    };
    this.persist();
  }

  public dismissGuide() {
    if (this.state.guideDismissed) return;
    this.state = { ...this.state, guideDismissed: true };
    this.persist();
  }

  public reopenGuide() {
    this.state = { ...this.state, guideDismissed: false };
    this.persist();
  }

  public unlockEasterEgg() {
    this.unlock('event-horizon');
    this.persist();
  }

  public resetProgress() {
    this.state = { ...DEFAULT_STATE };
    this.persist();
  }
}

export const labProgress = new LabProgressStore();
