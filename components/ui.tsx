'use client';

import type { ReactNode } from 'react';

export function Bar({
  value,
  max,
  tone = 'teal',
}: {
  value: number;
  max: number;
  tone?: 'teal' | 'amber' | 'warn' | 'money';
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={`bar bar-${tone}`}>
      <div className="bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Chip({
  children,
  tone = 'plain',
}: {
  children: ReactNode;
  tone?: 'plain' | 'teal' | 'amber' | 'muted' | 'danger';
}) {
  return <span className={`chip chip-${tone}`}>{children}</span>;
}

export function StatBars({
  stats,
  compact,
}: {
  stats: { energy: number; rep: number; money: number };
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'stats-row' : 'stats-col'}>
      <div className="stat">
        <span className="stat-label">Энергия</span>
        <Bar value={stats.energy} max={100} tone={stats.energy < 25 ? 'warn' : 'teal'} />
        <span className="stat-value">{stats.energy}</span>
      </div>
      <div className="stat">
        <span className="stat-label">Репутация</span>
        <Bar value={stats.rep} max={100} tone="amber" />
        <span className="stat-value">{stats.rep}</span>
      </div>
      <div className="stat">
        <span className="stat-label">Копилка</span>
        <Bar value={stats.money} max={400} tone="money" />
        <span className="stat-value">{stats.money} zl</span>
      </div>
    </div>
  );
}

export function Toasts({
  items,
}: {
  items: { id: number; text: string; kind: 'xp' | 'ach' | 'disc' | 'info' }[];
}) {
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`card ${className}`}>{children}</div>;
}
