import type { Episode } from './types';
import type { GameState } from './state';

export const SESSION_MINUTES = 45;

// Уровни исследователя I–V (по стратегии CR-10: слово «Level» сознательно
// не используется, чтобы не путать со ступенями продукта; уровень приватен).
export interface LevelDef {
  n: number;
  title: string;
  xp: number;
}

export const LEVELS: LevelDef[] = [
  { n: 1, title: 'Наблюдатель', xp: 0 },
  { n: 2, title: 'Исследователь', xp: 100 },
  { n: 3, title: 'Картограф', xp: 250 },
  { n: 4, title: 'Аналитик', xp: 450 },
  { n: 5, title: 'Навигатор', xp: 700 },
];

export function getLevel(xp: number): { cur: LevelDef; next: LevelDef | null; progress: number } {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) cur = l;
  const idx = LEVELS.indexOf(cur);
  const next = idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
  const progress = next ? Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)) : 100;
  return { cur, next, progress };
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
export function roman(n: number): string {
  return ROMAN[n - 1] ?? String(n);
}

// Каталог достижений: 9 штук, все открыты (скрытых нет), привязаны к поведению,
// а не к результату.
export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'a_first', title: 'Первый шаг', desc: 'Завершён первый эпизод' },
  { id: 'a_echo', title: 'Эхо памяти', desc: 'Пройдено три эхо-вопроса' },
  { id: 'a_diary', title: 'Летописец', desc: 'Три записи в дневнике жизни' },
  { id: 'a_coll', title: 'Коллекционер следов', desc: 'Восемь открытий в Career Passport' },
  { id: 'a_bridge', title: 'Мост между мирами', desc: 'Эпизоды завершены в двух разных мирах' },
  { id: 'a_second', title: 'Второй круг', desc: 'Первое повторное прохождение эпизода (+30 XP)' },
  { id: 'a_task', title: 'Репортёр', desc: 'Задание недели выполнено полностью' },
  { id: 'a_steady', title: 'Ровный ход', desc: 'Эпизод завершён с энергией не ниже 70 — беречь себя, это навык' },
  { id: 'a_five', title: 'Пять жизней', desc: 'Начаты жизни в пяти мирах (в прототипе четыре мира — цель полной версии)' },
];

export function checkAchievements(st: GameState, eps: Record<string, Episode>): string[] {
  const out: string[] = [];
  const doneCount = Object.keys(st.done).length;
  const echoCount = Object.keys(st.echoes).length;
  const diaryCount = Object.keys(st.diary).length;
  const discCount = Object.keys(st.discoveries).length;
  const worlds = new Set(Object.keys(st.done).map((id) => eps[id]?.world).filter(Boolean));
  const startedWorlds = new Set([
    ...worlds,
    ...Object.keys(st.echoes).map((id) => eps[id]?.world).filter(Boolean),
    ...Object.keys(st.diary).map((id) => eps[id]?.world).filter(Boolean),
  ]);

  if (doneCount >= 1) out.push('a_first');
  if (echoCount >= 3) out.push('a_echo');
  if (diaryCount >= 3) out.push('a_diary');
  if (discCount >= 8) out.push('a_coll');
  if (worlds.size >= 2) out.push('a_bridge');
  if (Object.keys(st.replays).length >= 1) out.push('a_second');
  if (st.task.length === 3 && st.task.every(Boolean)) out.push('a_task');
  if (st.flags.steady) out.push('a_steady');
  if (startedWorlds.size >= 5) out.push('a_five');
  return out;
}

// Черновик Career Profile: собирается из «следов решений» (тегов), не из очков.
export interface TagGroup {
  id: string;
  label: string;
  hint: string;
  tags: string[];
}

export const TAG_GROUPS: TagGroup[] = [
  {
    id: 'hands',
    label: 'Ремесло руками',
    hint: 'делать, взвешивать, печь, оформлять',
    tags: ['руками', 'точность', 'терпение', 'творчество', 'упорство', 'физическая работа', 'эстетика'],
  },
  {
    id: 'people',
    label: 'Люди и общение',
    hint: 'объяснять, помогать, договариваться, поддерживать',
    tags: ['в команде', 'общение', 'забота о других', 'сервис', 'честность', 'переговоры', 'помощь людям', 'любопытство'],
  },
  {
    id: 'order',
    label: 'Порядок и планирование',
    hint: 'планировать, сверять, держать протокол',
    tags: ['план', 'наблюдение', 'организация', 'протоколы', 'порядок', 'безопасность', 'прагматизм'],
  },
  {
    id: 'self',
    label: 'Режим и честность с собой',
    hint: 'темп, отдых, границы',
    tags: ['ночная работа', 'забота о себе', 'честность с собой', 'выносливость'],
  },
];

export interface ProfileLine {
  id: string;
  label: string;
  hint: string;
  count: number;
  freq: string;
}

function freqLabel(count: number): string {
  if (count >= 4) return 'стабильно часто';
  if (count >= 2) return 'иногда';
  if (count === 1) return 'один раз';
  return '';
}

export function buildProfile(tags: Record<string, number>): ProfileLine[] {
  const lines: ProfileLine[] = TAG_GROUPS.map((g) => {
    let count = 0;
    for (const t of g.tags) count += tags[t] ?? 0;
    return { id: g.id, label: g.label, hint: g.hint, count, freq: freqLabel(count) };
  });
  return lines.sort((a, b) => b.count - a.count);
}

export function fmtClock(msLeft: number): string {
  const total = Math.max(0, Math.floor(msLeft / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
