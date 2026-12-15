import { SIMULATIONS } from '../config/site';
import { soundEngine } from '../audio/soundEngine';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  secret?: boolean;
}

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
    description: 'Compare modes and interact directly inside a lab.',
  },
  {
    id: 'polymath',
    title: 'Polymath',
    description: 'Explore simulations across Space, Tech, Mechanical, and CS.',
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

export interface LabProgressState {
  visitedIds: string[];
  completedIds: string[];
  recentIds: string[];
  lastVisitedId: string | null;
  unlockedAchievements: string[];
  guideDismissed: boolean;
  modeSwitchedCount: number;
}

const STORAGE_KEY = 'algolab_progress_v1';

const DEFAULT_STATE: LabProgressState = {
  visitedIds: [],
  completedIds: [],
  recentIds: [],
  lastVisitedId: null,
  unlockedAchievements: [],
  guideDismissed: false,
  modeSwitchedCount: 0,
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
    };
    soundEngine.playPacketPing(0.95);
    this.toastListeners.forEach((fn) => fn(def));
  }

  private evaluateAchievements() {
    const { completedIds, visitedIds, modeSwitchedCount } = this.state;
    if (completedIds.length >= 1) this.unlock('first-experiment');
    if (completedIds.length >= 5) this.unlock('curious-mind');
    if (modeSwitchedCount >= 2 && completedIds.length >= 1) this.unlock('deep-diver');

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

  public markVisited(simId: string) {
    const visitedIds = this.state.visitedIds.includes(simId)
      ? this.state.visitedIds
      : [...this.state.visitedIds, simId];
    const recentIds = [simId, ...this.state.recentIds.filter((id) => id !== simId)].slice(0, 4);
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
