'use client';

import type { Episode } from '@/lib/types';
import { KULINARIA, WORLDS } from '@/lib/content';
import type { GameState } from '@/lib/state';
import { getLevel, roman } from '@/lib/game';
import { StatBars, Bar, Card } from './ui';

interface HubProps {
  st: GameState;
  onOpenEpisode: (ep: Episode, replay: boolean) => void;
  onPassport: () => void;
  onTask: () => void;
  onAchievements: () => void;
  onFinale: () => void;
  unlockedCount: number;
}

function episodeUnlocked(ep: Episode, done: Record<string, boolean>): boolean {
  if (ep.world !== 'KULINARIA') return true;
  const worldEps = KULINARIA.episodes;
  if (ep.act === 1) return true;
  if (ep.act === 2) return worldEps.filter((e) => e.act === 1).every((e) => done[e.id]);
  return worldEps.filter((e) => e.act === 2).every((e) => done[e.id]);
}

const ACT_TITLES: Record<number, string> = {
  1: 'Акт I · Стажировка',
  2: 'Акт II · Практика',
  3: 'Акт III · Решение',
};

export default function Hub({
  st,
  onOpenEpisode,
  onPassport,
  onTask,
  onAchievements,
  onFinale,
  unlockedCount,
}: HubProps) {
  const lvl = getLevel(st.xp);
  const kulDone = KULINARIA.episodes.filter((e) => st.done[e.id]).length;
  const kulComplete = kulDone === KULINARIA.episodes.length;
  const taskDone = st.task.filter(Boolean).length;
  const allDone = Object.keys(st.done).length;

  return (
    <div className="hub">
      <div className="hub-main">
        <section className="life-section">
          <div className="life-head">
            <div>
              <span className="chip chip-teal">Твоя жизнь · KULINARIA</span>
              <h2>Кондитер в Гданьске</h2>
              <p className="muted">
                Пекарня «Млынек», Вжещ. 8 эпизодов · 3 акта · финал открывает черновик
                Career Profile
              </p>
            </div>
            <div className="life-progress">
              <span className="life-count">{kulDone}/8</span>
              <Bar value={kulDone} max={8} tone="teal" />
              <span className="muted small">эпизодов</span>
            </div>
          </div>

          {[1, 2, 3].map((act) => {
            const eps = KULINARIA.episodes.filter((e) => e.act === act);
            return (
              <div key={act} className="act-block">
                <div className="act-title">{ACT_TITLES[act]}</div>
                <div className="ep-grid">
                  {eps.map((ep) => {
                    const unlocked = episodeUnlocked(ep, st.done);
                    const done = !!st.done[ep.id];
                    return (
                      <div
                        key={ep.id}
                        className={`ep-card ${done ? 'ep-done' : ''} ${!unlocked ? 'ep-locked' : ''}`}
                      >
                        <div className="ep-top">
                          <span className="ep-num">{ep.id.replace('k', '')}</span>
                          <span className="ep-min">{ep.minutes} мин</span>
                        </div>
                        <div className="ep-title">{ep.title}</div>
                        <div className="ep-actions">
                          {done ? (
                            <>
                              <button
                                className="btn btn-small btn-ghost"
                                onClick={() => onOpenEpisode(ep, true)}
                              >
                                Второй круг +30
                              </button>
                              <span className="done-mark">пройден</span>
                            </>
                          ) : unlocked ? (
                            <button
                              className="btn btn-small btn-primary"
                              onClick={() => onOpenEpisode(ep, false)}
                            >
                              Играть
                            </button>
                          ) : (
                            <span className="lock-note">
                              откроется после предыдущего акта
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {kulComplete && (
            <Card className="finale-cta">
              <div>
                <div className="finale-title">Жизнь пройдена до конца</div>
                <div className="muted small">
                  Черновик Career Profile собран из следов твоих решений — посмотри итог.
                </div>
              </div>
              <button className="btn btn-primary" onClick={onFinale}>
                Открыть итог жизни
              </button>
            </Card>
          )}
        </section>

        <section className="worlds-section">
          <h3>Соседние миры (демо-эпизоды)</h3>
          <p className="muted small">
            По одному пробнику на мир: полные жизни появятся в v0.2. Эпизоды в других
            мирах дают XP и открытия наравне с KULINARIA.
          </p>
          <div className="world-grid">
            {WORLD_CARDS.filter((w) => w.id !== 'KULINARIA').map((w) => {
              const ep = w.episodes[0];
              const done = !!st.done[ep.id];
              return (
                <div key={w.id} className={`world-card ${done ? 'world-done' : ''}`}>
                  <div className="world-mono">{w.id.slice(0, 2)}</div>
                  <div className="world-body">
                    <div className="world-name">{w.name}</div>
                    <div className="world-tag">{w.tagline}</div>
                  </div>
                  <button
                    className={`btn btn-small ${done ? 'btn-ghost' : 'btn-primary'}`}
                    onClick={() => onOpenEpisode(ep, done)}
                  >
                    {done ? 'Второй круг +30' : 'Демо-эпизод'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="hub-side">
        <Card className="side-card">
          <div className="side-title">Состояние жизни</div>
          <StatBars stats={st.stats} />
          {st.stats.energy < 25 && (
            <p className="energy-note">
              Энергия низкая. В реальной жизни это сигнал остановиться, а не «дожать»:
              сделай запись в дневнике или возьми паузу.
            </p>
          )}
        </Card>

        <Card className="side-card">
          <div className="side-title">Уровень исследователя</div>
          <div className="lvl-row">
            <span className="lvl-badge">{roman(lvl.cur.n)}</span>
            <div>
              <div className="lvl-name">{lvl.cur.title}</div>
              <div className="muted small">
                {lvl.next
                  ? `до «${lvl.next.title}»: ещё ${lvl.next.xp - st.xp} XP`
                  : 'максимальный уровень'}
              </div>
            </div>
          </div>
          <Bar value={lvl.progress} max={100} tone="amber" />
          <p className="muted small">Приватный: виден только тебе, нигде не публикуется.</p>
        </Card>

        <Card className="side-card">
          <div className="side-title">Задание недели</div>
          <div className="muted small">
            Информационное интервью · +50 XP · равные условия: у всех неделя и одни шаги
          </div>
          <div className="task-progress">
            {st.task.map((t, i) => (
              <span key={i} className={`task-dot ${t ? 'task-on' : ''}`}>
                {i + 1}
              </span>
            ))}
            <span className="muted small">{taskDone}/3</span>
          </div>
          <button className="btn btn-small btn-ghost" onClick={onTask}>
            Открыть задание
          </button>
        </Card>

        <Card className="side-card">
          <div className="side-title">Достижения</div>
          <div className="ach-count">
            <span className="ach-num">{unlockedCount}/9</span>
            <span className="muted small">открыто · все девять без скрытых</span>
          </div>
          <button className="btn btn-small btn-ghost" onClick={onAchievements}>
            Смотреть каталог
          </button>
        </Card>

        <Card className="side-card">
          <div className="side-title">Career Passport</div>
          <div className="muted small">
            Открытий собрано: {Object.keys(st.discoveries).length} · записей в дневнике:{' '}
            {Object.keys(st.diary).length} · эпизодов: {allDone}
          </div>
          <button className="btn btn-small btn-primary" onClick={onPassport}>
            Открыть паспорт
          </button>
        </Card>

        <Card className="side-card side-xp">
          <div className="side-title">Правила очков</div>
          <ul className="xp-rules">
            <li>+20 · завершение эпизода</li>
            <li>+10 · эхо-вопрос (за попытку)</li>
            <li>+10 · запись в дневник</li>
            <li>+50 · задание недели</li>
            <li>+30 · второй круг эпизода</li>
          </ul>
          <p className="muted small">
            Очки измеряют любопытство, а не пригодность. Career Profile собирается из
            решений, а не из суммы.
          </p>
        </Card>
      </aside>
    </div>
  );
}

const WORLD_CARDS = WORLDS;
