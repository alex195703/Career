'use client';

import { useState } from 'react';
import type { Choice, Episode } from '@/lib/types';
import { DIARY_PROMPTS } from '@/lib/content';
import { Chip } from './ui';

export function EpisodeView({
  ep,
  replay,
  sceneIdx,
  onPick,
  onAdvance,
  onQuit,
}: {
  ep: Episode;
  replay: boolean;
  sceneIdx: number;
  onPick: (epId: string, choice: Choice) => void;
  onAdvance: () => void;
  onQuit: () => void;
}) {
  const [last, setLast] = useState<Choice | null>(null);
  const scene = ep.scenes[sceneIdx];
  const isLastScene = sceneIdx === ep.scenes.length - 1;

  return (
    <div className="episode">
      <div className="ep-head">
        <button className="btn btn-small btn-ghost" onClick={onQuit}>
          Выйти в жизнь
        </button>
        <div className="ep-head-title">
          <span className="chip chip-teal">
            {ep.world} · {ep.demo ? 'демо-эпизод' : `эпизод ${ep.id.replace('k', '')} из 8`}
          </span>
          <h2>{ep.title}</h2>
        </div>
        {replay && (
          <div className="replay-note">
            Второй круг: за него +30 XP. Эхо и дневник уже учтены — повторяешь ради
            понимания, не ради очков.
          </div>
        )}
      </div>

      <div className="scene-card">
        <div className="scene-kicker">
          Сцена {sceneIdx + 1} из {ep.scenes.length} · {scene.title}
        </div>
        {!last && (
          <>
            <p className="scene-intro">{ep.intro}</p>
            <p className="scene-text">{scene.text}</p>
            <div className="choices">
              {scene.choices.map((c, i) => (
                <button
                  key={i}
                  className="choice-btn"
                  onClick={() => {
                    setLast(c);
                    onPick(ep.id, c);
                  }}
                >
                  {c.text}
                </button>
              ))}
            </div>
          </>
        )}
        {last && (
          <>
            <p className="scene-intro">{scene.text}</p>
            <div className="chosen-line">Ты выбрал(а): {last.text}</div>
            <p className="scene-outcome">{last.outcome}</p>
            {last.tags && last.tags.length > 0 && (
              <div className="tag-row">
                {last.tags.map((t) => (
                  <Chip key={t} tone="muted">
                    след: {t}
                  </Chip>
                ))}
              </div>
            )}
            <button className="btn btn-primary" onClick={onAdvance}>
              {isLastScene ? 'Завершить эпизод (+20 XP)' : 'Дальше'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function EchoView({
  ep,
  alreadyDone,
  onAttempt,
  onNext,
}: {
  ep: Episode;
  alreadyDone: boolean;
  onAttempt: (epId: string, correct: boolean) => void;
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  // фиксируем состояние «уже пройдено» на момент входа, чтобы оно не перевернулось
  // сразу после ответа (иначе XP начислен, а надпись противоречит)
  const [doneAtStart] = useState(alreadyDone);
  const echo = ep.echo;
  const answered = picked !== null;

  return (
    <div className="episode">
      <div className="ep-head">
        <div className="ep-head-title">
          <span className="chip chip-teal">Эхо · {ep.title}</span>
          <h2>Вспомни сменно</h2>
        </div>
      </div>
      <div className="scene-card echo-card">
        <p className="scene-text">{echo.question}</p>
        <div className="choices">
          {echo.options.map((o, i) => (
            <button
              key={i}
              disabled={answered}
              className={`choice-btn ${answered && i === echo.correct ? 'choice-right' : ''} ${
                answered && picked === i && i !== echo.correct ? 'choice-wrong' : ''
              }`}
              onClick={() => {
                setPicked(i);
                if (!doneAtStart) onAttempt(ep.id, i === echo.correct);
              }}
            >
              {o}
            </button>
          ))}
        </div>
        {answered && (
          <>
            <div className="echo-why">
              <strong>Почему так:</strong> {echo.why}
            </div>
            {!doneAtStart && (
              <div className="xp-note">+10 XP за попытку — эхо ценит процесс, а не угадывание.</div>
            )}
            {doneAtStart && (
              <div className="xp-note muted">
                Это эхо уже было пройдено ранее — XP не начисляется, но повторить можно.
              </div>
            )}
            <button className="btn btn-primary" onClick={onNext}>
              {doneAtStart ? 'Вернуться в жизнь' : 'К дневнику'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function DiaryView({
  ep,
  existing,
  onSave,
  onSkip,
}: {
  ep: Episode;
  existing?: string;
  onSave: (epId: string, text: string) => void;
  onSkip: () => void;
}) {
  const [prompt, setPrompt] = useState(DIARY_PROMPTS[0]);
  const [text, setText] = useState('');

  if (existing !== undefined) {
    return (
      <div className="episode">
        <div className="ep-head">
          <div className="ep-head-title">
            <span className="chip chip-teal">Дневник · {ep.title}</span>
            <h2>Запись уже есть</h2>
          </div>
        </div>
        <div className="scene-card">
          <p className="scene-text">«{existing}»</p>
          <p className="muted small">
            Дневник — одна запись на эпизод: второй раз XP за него не начисляется, но ты
            можешь перечитать себя перед финалом жизни.
          </p>
          <button className="btn btn-primary" onClick={onSkip}>
            В жизнь
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="episode">
      <div className="ep-head">
        <div className="ep-head-title">
          <span className="chip chip-teal">Дневник · {ep.title}</span>
          <h2>Минута рефлексии</h2>
        </div>
      </div>
      <div className="scene-card">
        <p className="muted small">
          Рефлексия — часть цикла, не домашка. Одно предложение достаточно; это твоя
          запись, её никто не оценивает.
        </p>
        <div className="prompt-list">
          {DIARY_PROMPTS.map((p) => (
            <label key={p} className={`prompt-item ${prompt === p ? 'prompt-on' : ''}`}>
              <input
                type="radio"
                name="prompt"
                checked={prompt === p}
                onChange={() => setPrompt(p)}
              />
              {p}
            </label>
          ))}
        </div>
        <textarea
          className="diary-input"
          placeholder="Пиши как думаешь: одно-два предложения…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
        />
        <div className="btn-row">
          <button
            className="btn btn-primary"
            disabled={text.trim().length < 2}
            onClick={() => onSave(ep.id, `${prompt} — ${text.trim()}`)}
          >
            Сохранить запись (+10 XP)
          </button>
          <button className="btn btn-ghost" onClick={onSkip}>
            Пропустить (без XP)
          </button>
        </div>
      </div>
    </div>
  );
}
