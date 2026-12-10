export type WorldId = 'KULINARIA' | 'HEALTH' | 'BEAUTY' | 'KOLEJ';

export interface StatDelta {
  energy?: number;
  rep?: number;
  money?: number;
}

export interface Choice {
  text: string;
  outcome: string;
  tags?: string[];
  stats?: StatDelta;
  discover?: string[];
}

export interface Scene {
  title: string;
  text: string;
  choices: Choice[];
}

export interface Echo {
  question: string;
  options: string[];
  correct: number;
  why: string;
}

export interface Episode {
  id: string;
  world: WorldId;
  act: 1 | 2 | 3;
  title: string;
  intro: string;
  minutes: number;
  scenes: Scene[];
  echo: Echo;
  demo?: boolean;
}

export type DiscoveryCategory = 'profession' | 'self' | 'conditions';

export interface Discovery {
  id: string;
  title: string;
  category: DiscoveryCategory;
}

export interface World {
  id: WorldId;
  name: string;
  lifeTitle: string;
  tagline: string;
  status: 'full' | 'demo';
  episodes: Episode[];
}

// Правила XP из стратегии CR-10: очки начисляются ТОЛЬКО за исследование,
// никогда не влияют на Career Profile.
export const XP = { episode: 20, echo: 10, diary: 10, task: 50, replay: 30 } as const;

export const CAT_LABEL: Record<DiscoveryCategory, string> = {
  profession: 'О ремесле',
  self: 'О себе',
  conditions: 'Об условиях',
};
