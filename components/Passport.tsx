'use client';

import type { GameState } from '@/lib/state';
import { DISCOVERIES, TASK_STEPS } from '@/lib/content';
import { CAT_LABEL } from '@/lib/types';
import type { DiscoveryCategory } from '@/lib/types';
import { ACHIEVEMENTS, buildProfile, getLevel, roman } from '@/lib/game';
import { Card, Bar, Chip } from './ui';

export function PassportView({ st, onBack }: { st: GameState; onBack: () => void }) {
  const lvl = getLevel(st.xp);
  const cats: DiscoveryCategory[] = ['profession', 'self', 'conditions'];
  const discCount = Object.keys(st.discoveries).length;
  const tagEntries = Object.entries(st.tags).filter(([, n]) => n > 0);

  return (
    <div className="page">
      <div className="page-head">
        <button className="btn btn-small btn-ghost" onClick={onBack}>
          В жизнь
        </button>
        <h2>Career Passport</h2>
        <p className="muted">
          Паспорт собирает открытия и следы решений, а не оценки. Он не передаётся
          работодателям и школам, места в нём нельзя купить.
        </p>
      </div>

      <div className="passport-grid">
        {cats.map((cat) => {
          const items = Object.keys(st.discoveries)
            .map((id) => DISCOVERIES[id])
            .filter((d) => d && d.category === cat);
          return (
            <Card key={cat} className="pass-cat">
              <div className="pass-cat-head">
                <span className="chip chip-teal">{CAT_LABEL[cat]}</span>
                <span className="muted small">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <p className="muted small">
                  Пока пусто. Открытия появляются из выборов в эпизодах.
                </p>
              ) : (
                <ul className="pass-list">
                  {items.map((d) => (
                    <li key={d.id}>{d.title}</li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="pass-tags">
        <div className="side-title">Следы решений (для черновика Career Profile)</div>
        {tagEntries.length === 0 ? (
          <p className="muted small">Следов пока нет — пройди хотя бы один эпизод.</p>
        ) : (
          <div className="tag-row">
            {tagEntries
              .sort((a, b) => b[1] - a[1])
              .map(([t, n]) => (
                <Chip key={t} tone={n >= 2 ? 'teal' : 'muted'}>
                  {t} × {n}
                </Chip>
              ))}
          </div>
        )}
        <p className="muted small">
          Черновик профиля появится после финала жизни «Кондитер в Гданьске» — он соберёт
          эти следы в четыре линии, без чисел и без рейтинга.
        </p>
      </Card>

      <Card className="pass-privacy">
        <div className="side-title">Счёт и приватность</div>
        <ul className="priv-list">
          <li>Игровой счёт: {st.xp} XP — только мера исследования, не пригодности.</li>
          <li>
            Уровень исследователя: {roman(lvl.cur.n)} «{lvl.cur.title}» — приватный, виден
            только тебе.
          </li>
          <li>Скрытых достижений нет, покупных преимуществ нет, рейтингов нет.</li>
          <li>Записи дневника не покидают твой браузер.</li>
        </ul>
      </Card>
    </div>
  );
}

export function FinaleView({
  st,
  onHub,
  onPassport,
}: {
  st: GameState;
  onHub: () => void;
  onPassport: () => void;
}) {
  const lines = buildProfile(st.tags).filter((l) => l.count > 0);
  const maxCount = Math.max(1, ...lines.map((l) => l.count));
  const discCount = Object.keys(st.discoveries).length;

  return (
    <div className="page finale">
      <div className="page-head">
        <h2>Итог жизни: «Кондитер в Гданьске»</h2>
        <p className="muted">
          Жизнь пройдена. Ниже — черновик Career Profile: это не счёт и не оценка, а
          следы твоих решений.
        </p>
      </div>

      <Card className="profile-card">
        <div className="side-title">Черновик Career Profile</div>
        {lines.length === 0 ? (
          <p className="muted">Следов не набралось — пройди эпизоды ещё раз.</p>
        ) : (
          <div className="profile-lines">
            {lines.map((l, i) => (
              <div key={l.id} className={`profile-line ${i === 0 ? 'line-top' : ''}`}>
                <div className="line-head">
                  <span className="line-label">{l.label}</span>
                  <span className="muted small">{l.freq}</span>
                </div>
                <Bar value={l.count} max={maxCount} tone={i === 0 ? 'teal' : 'amber'} />
                <div className="muted small">{l.hint}</div>
              </div>
            ))}
          </div>
        )}
        <p className="muted small">
          Черновик создан из {discCount} открытий и следов выборов. Он не показывает
          «хороший/плохой» и не виден никому, кроме тебя. Полная версия Career Profile
          появится на Level 2 Navigator.
        </p>
      </Card>

      <Card className="next-card">
        <div className="side-title">Что дальше по продукту</div>
        <p>
          <strong>Level 2 · Navigator</strong> — платная ступень Career Start:
          персональные сценарии жизней, расширенный Career Profile и разговор с
          карьерным советником. Уровень 1 (этот прототип) остаётся бесплатным: очки и
          паспорт не пропадают.
        </p>
        <p className="muted small">
          В прототипе эта дверь закрыта — и это честно. Возвращайся в другие миры:
          жизнь в HEALTH, BEAUTY и KOLEJ меняет следы и профиль.
        </p>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={onHub}>
            Вернуться в жизнь
          </button>
          <button className="btn btn-ghost" onClick={onPassport}>
            Открыть паспорт
          </button>
        </div>
      </Card>
    </div>
  );
}

export function AchievementsView({
  unlocked,
  onBack,
}: {
  unlocked: string[];
  onBack: () => void;
}) {
  return (
    <div className="page">
      <div className="page-head">
        <button className="btn btn-small btn-ghost" onClick={onBack}>
          В жизнь
        </button>
        <h2>Каталог достижений</h2>
        <p className="muted">
          Девять достижений, все открыты (скрытых нет). Каждое привязано к поведению —
          исследовать, отражать, беречь себя — а не к результату или сумме очков.
        </p>
      </div>
      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const on = unlocked.includes(a.id);
          return (
            <Card key={a.id} className={`ach-card ${on ? 'ach-on' : 'ach-off'}`}>
              <div className="ach-title">{a.title}</div>
              <div className="muted small">{a.desc}</div>
              <div className="ach-state">{on ? 'открыто' : 'не открыто'}</div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function TaskView({
  st,
  onToggle,
  onBack,
}: {
  st: GameState;
  onToggle: (i: number) => void;
  onBack: () => void;
}) {
  const all = st.task.every(Boolean);
  return (
    <div className="page">
      <div className="page-head">
        <button className="btn btn-small btn-ghost" onClick={onBack}>
          В жизнь
        </button>
        <h2>Задание недели: информационное интервью</h2>
        <p className="muted">
          Самый дешёвый способ проверить интерес к профессии — поговорить с тем, кто в
          ней живёт. У всех участников — одна неделя и одни шаги: условия равные, поэтому
          рейтингов и очков за скорость здесь нет.
        </p>
      </div>
      <Card className="task-card">
        <ol className="task-list">
          {TASK_STEPS.map((s, i) => (
            <li key={i} className={st.task[i] ? 'step-done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={st.task[i]}
                  onChange={() => onToggle(i)}
                />
                <span>{s}</span>
              </label>
            </li>
          ))}
        </ol>
        {all && (
          <div className="xp-note">
            Задание выполнено: +50 XP (начисляется один раз). Эпизод k7 «Разговор с
            шеф-кондитером» — его игровая версия.
          </div>
        )}
        <p className="muted small">
          Совет из стратегии: записывай ответы своими словами — это даст тебе один
          неожиданный инсайт, который в полных версиях попадает в Career Passport.
        </p>
      </Card>
    </div>
  );
}
