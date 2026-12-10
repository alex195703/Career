'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Choice, Episode } from '@/lib/types';
import { DISCOVERIES, EPISODE_INDEX } from '@/lib/content';
import {
  applyStats,
  defaultState,
  loadState,
  saveState,
  type GameState,
} from '@/lib/state';
import {
  ACHIEVEMENTS,
  checkAchievements,
  fmtClock,
  getLevel,
  roman,
  SESSION_MINUTES,
} from '@/lib/game';
import { XP } from '@/lib/types';
import Intro from './Intro';
import Hub from './Hub';
import { EchoView, DiaryView, EpisodeView } from './EpisodePlayer';
import { AchievementsView, FinaleView, PassportView, TaskView } from './Passport';
import { Toasts } from './ui';

type Screen =
  | 'hub'
  | 'episode'
  | 'echo'
  | 'diary'
  | 'passport'
  | 'finale'
  | 'achievements'
  | 'task';

interface Toast {
  id: number;
  text: string;
  kind: 'xp' | 'ach' | 'disc' | 'info';
}

export default function Game() {
  const [st, setSt] = useState<GameState | null>(null);
  const [screen, setScreen] = useState<Screen>('hub');
  const [curEp, setCurEp] = useState<Episode | null>(null);
  const [replay, setReplay] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState<number>(() => Date.now());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(1);
  const hydrated = useRef(false);

  // Загрузка прогресса из localStorage
  useEffect(() => {
    const loaded = loadState();
    setSt(loaded ?? defaultState());
    hydrated.current = true;
  }, []);

  // Сохранение
  useEffect(() => {
    if (st) saveState(st);
  }, [st]);

  const pushToast = useCallback((text: string, kind: Toast['kind']) => {
    const id = toastId.current++;
    setToasts((ts) => [...ts.slice(-4), { id, text, kind }]);
    setTimeout(() => {
      setToasts((ts) => ts.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Таймер смены (45 минут) — защита для несовершеннолетних
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (!st || !st.started || paused || st.sessionEndsAt === 0) return;
    if (now >= st.sessionEndsAt) setPaused(true);
  }, [now, st, paused]);

  const achievements =
    st && st.started ? checkAchievements(st, EPISODE_INDEX) : [];

  // Тосты по новым достижениям
  useEffect(() => {
    if (!st || !st.started) return;
    const fresh = achievements.filter((a) => !st.seen[a]);
    if (fresh.length === 0) return;
    const seenPatch: Record<string, boolean> = {};
    for (const a of fresh) seenPatch[a] = true;
    setSt((s) => (s ? { ...s, seen: { ...s.seen, ...seenPatch } } : s));
    for (const a of fresh) {
      const def = ACHIEVEMENTS.find((d) => d.id === a);
      pushToast(`Ачивка: ${def ? def.title : a}`, 'ach');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [achievements.join(',')]);

  if (!st) {
    return <div className="boot">Загружаем смену…</div>;
  }

  const addXP = (n: number, reason: string) => {
    setSt((s) => (s ? { ...s, xp: s.xp + n } : s));
    pushToast(`+${n} XP · ${reason}`, 'xp');
  };

  const startGame = () => {
    setSt((s) =>
      s
        ? { ...s, started: true, sessionEndsAt: Date.now() + SESSION_MINUTES * 60000 }
        : s
    );
    setScreen('hub');
  };

  const resetAll = () => {
    window.localStorage.removeItem('csip-proto-v1');
    setSt(defaultState());
    setScreen('hub');
    setPaused(false);
    setCurEp(null);
  };

  const openEpisode = (ep: Episode, isReplay: boolean) => {
    setCurEp(ep);
    setReplay(isReplay);
    setSceneIdx(0);
    setScreen('episode');
  };

  const handlePick = (epId: string, choice: Choice) => {
    setSt((s) => {
      if (!s) return s;
      const discoveries = { ...s.discoveries };
      let newOnes = 0;
      for (const d of choice.discover ?? []) {
        if (!discoveries[d]) {
          discoveries[d] = true;
          newOnes++;
        }
      }
      const tags = { ...s.tags };
      for (const t of choice.tags ?? []) tags[t] = (tags[t] ?? 0) + 1;
      return {
        ...s,
        discoveries,
        tags,
        stats: applyStats(s.stats, choice.stats),
      };
    });
    if (choice.discover?.length) {
      for (const d of choice.discover) {
        if (!st.discoveries[d]) {
          const title = DISCOVERIES[d]?.title ?? d;
          setTimeout(() => pushToast(`Открытие: ${title}`, 'disc'), 0);
        }
      }
    }
    void epId;
  };

  const handleAdvance = () => {
    if (!curEp) return;
    if (sceneIdx < curEp.scenes.length - 1) {
      setSceneIdx(sceneIdx + 1);
      return;
    }
    // завершение эпизода
    const firstTime = !st.done[curEp.id];
    setSt((s) => {
      if (!s) return s;
      const next: GameState = { ...s, done: { ...s.done, [curEp.id]: true } };
      if (replay) next.replays = { ...s.replays, [curEp.id]: true };
      if (s.stats.energy >= 70) next.flags = { ...s.flags, steady: true };
      return next;
    });
    if (firstTime) addXP(XP.episode, 'завершён эпизод');
    else if (replay && !st.replays[curEp.id]) addXP(XP.replay, 'второй круг');
    setScreen('echo');
  };

  const handleEcho = (epId: string, _correct: boolean) => {
    if (!st.echoes[epId]) addXP(XP.echo, 'эхо-вопрос');
  };

  const handleDiarySave = (epId: string, text: string) => {
    setSt((s) => (s ? { ...s, diary: { ...s.diary, [epId]: text } } : s));
    addXP(XP.diary, 'запись в дневник');
    goAfterDiary(epId);
  };

  const handleDiarySkip = () => {
    if (curEp) goAfterDiary(curEp.id);
    else setScreen('hub');
  };

  const goAfterDiary = (epId: string) => {
    const ep = EPISODE_INDEX[epId];
    if (ep && ep.world === 'KULINARIA' && ep.id === 'k8') {
      setSt((s) => (s ? { ...s, finaleSeen: true } : s));
      setScreen('finale');
    } else {
      setScreen('hub');
    }
  };

  const handleTaskToggle = (i: number) => {
    setSt((s) => {
      if (!s) return s;
      const task = [...s.task];
      task[i] = !task[i];
      const next = { ...s, task };
      const wasPaid = s.taskPaid;
      if (task.every(Boolean) && !wasPaid) next.taskPaid = true;
      return next;
    });
    const willComplete = st.task.map((v, idx) => (idx === i ? !v : v)).every(Boolean);
    if (willComplete && !st.taskPaid) setTimeout(() => addXP(XP.task, 'задание недели'), 0);
  };

  const lvl = getLevel(st.xp);
  const msLeft = st.started && st.sessionEndsAt ? st.sessionEndsAt - now : 0;
  const timeLow = st.started && msLeft < 5 * 60000;

  return (
    <div className="app">
      {st.started && (
        <>
          <header className="topbar">
            <div className="brand">
              <span className="brand-mark">CS</span>
              <span className="brand-name">
                CSIP <span className="brand-sub">прототип 0.1</span>
              </span>
            </div>
            <div className="top-chips">
              <span className="chip chip-amber">XP {st.xp}</span>
              <span className="chip chip-teal">
                Исследователь {roman(lvl.cur.n)} · {lvl.cur.title}
              </span>
              <span
                className={`chip ${timeLow ? 'chip-danger' : 'chip-plain'}`}
                title="Смена длится 45 минут — защита для несовершеннолетних"
              >
                Смена {fmtClock(msLeft)}
              </span>
              <button
                className={`nav-link ${screen === 'passport' ? 'nav-on' : ''}`}
                onClick={() => setScreen('passport')}
              >
                Паспорт
              </button>
              <button
                className={`nav-link ${screen === 'task' ? 'nav-on' : ''}`}
                onClick={() => setScreen('task')}
              >
                Задание
              </button>
              <button
                className={`nav-link ${screen === 'achievements' ? 'nav-on' : ''}`}
                onClick={() => setScreen('achievements')}
              >
                Ачивки
              </button>
            </div>
          </header>
          <div className="trust-banner">
            Игровой счёт ≠ Career Profile: XP измеряет только любопытство, не пригодность.
            Паспорт приватен, рейтингов по очкам нет.
          </div>
        </>
      )}

      {!st.started ? (
        <Intro onStart={startGame} />
      ) : (
        <>
          {screen === 'hub' && (
            <Hub
              st={st}
              unlockedCount={achievements.length}
              onOpenEpisode={openEpisode}
              onPassport={() => setScreen('passport')}
              onTask={() => setScreen('task')}
              onAchievements={() => setScreen('achievements')}
              onFinale={() => setScreen('finale')}
            />
          )}
          {screen === 'episode' && curEp && (
            <EpisodeView
              ep={curEp}
              replay={replay}
              sceneIdx={sceneIdx}
              onPick={handlePick}
              onAdvance={handleAdvance}
              onQuit={() => setScreen('hub')}
            />
          )}
          {screen === 'echo' && curEp && (
            <EchoView
              ep={curEp}
              alreadyDone={!!st.echoes[curEp.id]}
              onAttempt={(epId, correct) => {
                setSt((s) => (s ? { ...s, echoes: { ...s.echoes, [epId]: true } } : s));
                handleEcho(epId, correct);
              }}
              onNext={() => setScreen('diary')}
            />
          )}
          {screen === 'diary' && curEp && (
            <DiaryView
              ep={curEp}
              existing={st.diary[curEp.id]}
              onSave={handleDiarySave}
              onSkip={handleDiarySkip}
            />
          )}
          {screen === 'passport' && <PassportView st={st} onBack={() => setScreen('hub')} />}
          {screen === 'finale' && (
            <FinaleView
              st={st}
              onHub={() => setScreen('hub')}
              onPassport={() => setScreen('passport')}
            />
          )}
          {screen === 'achievements' && (
            <AchievementsView
              unlocked={achievements}
              onBack={() => setScreen('hub')}
            />
          )}
          {screen === 'task' && (
            <TaskView st={st} onToggle={handleTaskToggle} onBack={() => setScreen('hub')} />
          )}

          <footer className="foot">
            <span>
              Прототип по стратегии CR-10 v0.1 · концепция продукта v0.3 · данные
              хранятся только в этом браузере
            </span>
            <span className="foot-btns">
              <button
                className="foot-link"
                title="Для демонстрации защиты: пауза наступит через 5 секунд"
                onClick={() => {
                  setSt((s) => (s ? { ...s, sessionEndsAt: Date.now() + 5000 } : s));
                  pushToast('Демо: смена закончится через 5 секунд', 'info');
                }}
              >
                демо: пауза через 5 сек
              </button>
              <button className="foot-link" onClick={resetAll}>
                сбросить прогресс
              </button>
            </span>
          </footer>
        </>
      )}

      {paused && (
        <div className="overlay">
          <div className="pause-card">
            <h3>Пауза исследователя</h3>
            <p>
              Прототип играет Мия, ей 15. Смена длится 45 минут — это защита здоровья, а
              не наказание. В полной версии продолжение подтверждает взрослый.
            </p>
            <p className="muted small">
              Совет из дневника рефлексии: пауза — тоже техника, как и у пекарей в
              ночную смену.
            </p>
            <button
              className="btn btn-primary btn-big"
              onClick={() => {
                setSt((s) =>
                  s ? { ...s, sessionEndsAt: Date.now() + SESSION_MINUTES * 60000 } : s
                );
                setPaused(false);
              }}
            >
              Продолжить смену (+45 минут)
            </button>
          </div>
        </div>
      )}

      <Toasts items={toasts} />
    </div>
  );
}
