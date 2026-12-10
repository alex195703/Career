export interface GameState {
  started: boolean;
  xp: number;
  done: Record<string, boolean>; // завершённые эпизоды
  echoes: Record<string, boolean>; // попытки эхо (по эпизоду)
  diary: Record<string, string>; // записи дневника (по эпизоду)
  replays: Record<string, boolean>; // вторые круги
  discoveries: Record<string, boolean>;
  tags: Record<string, number>; // «следы решений» для черновика профиля
  stats: { energy: number; rep: number; money: number };
  task: boolean[]; // три шага задания недели
  taskPaid: boolean; // +50 XP начислены
  flags: Record<string, boolean>; // например: steady — эпизод завершён с энергией >= 70
  seen: Record<string, boolean>; // ачивки, для которых уже показан тост
  sessionEndsAt: number; // конец «смены» (пауза 45 минут)
  finaleSeen: boolean;
}

export const LS_KEY = 'csip-proto-v1';

export function defaultState(): GameState {
  return {
    started: false,
    xp: 0,
    done: {},
    echoes: {},
    diary: {},
    replays: {},
    discoveries: {},
    tags: {},
    stats: { energy: 100, rep: 50, money: 100 },
    task: [false, false, false],
    taskPaid: false,
    flags: {},
    seen: {},
    sessionEndsAt: 0,
    finaleSeen: false,
  };
}

export function loadState(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = defaultState();
    return { ...base, ...parsed, stats: { ...base.stats, ...(parsed.stats || {}) } };
  } catch {
    return null;
  }
}

export function saveState(s: GameState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(s));
  } catch {
    // приватный режим браузера — играем без сохранения
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function applyStats(
  stats: GameState['stats'],
  delta?: { energy?: number; rep?: number; money?: number }
): GameState['stats'] {
  return {
    energy: clamp(stats.energy + (delta?.energy ?? 0), 0, 100),
    rep: clamp(stats.rep + (delta?.rep ?? 0), 0, 100),
    money: clamp(stats.money + (delta?.money ?? 0), 0, 400),
  };
}
