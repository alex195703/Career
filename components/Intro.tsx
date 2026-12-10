'use client';

export default function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="intro">
      <div className="intro-hero">
        <span className="badge">Прототип 0.1 · по стратегии геймификации CR-10 v0.1</span>
        <h1>
          Симулятор карьеры <span className="accent">CSIP</span>
        </h1>
        <p className="lead">
          Проживи отрезок чужой профессии изнутри, собери следы своих решений и реши,
          подходит ли она тебе. Очки начисляются только за исследование: игровой счёт
          никогда не превращается в Career Profile.
        </p>
      </div>

      <div className="tracks">
        <div className="track-card track-active">
          <div className="track-head">
            <span className="track-name">Career Start</span>
            <span className="chip chip-teal">доступно в прототипе</span>
          </div>
          <p>
            Для 14–19 лет: первая навигация в мире профессий. Персона прототипа — Мия,
            15 лет, Гданьск. Мир KULINARIA: полная жизнь из 8 эпизодов в трёх актах
            (кондитерская пекарня «Млынек») и демо-эпизоды соседних миров HEALTH,
            BEAUTY и KOLEJ.
          </p>
          <button className="btn btn-primary btn-big" onClick={onStart}>
            Войти как Мия и начать смену
          </button>
        </div>

        <div className="track-card track-soon">
          <div className="track-head">
            <span className="track-name">Career Restart</span>
            <span className="chip chip-muted">скоро · 21+</span>
          </div>
          <p>
            Для взрослых: карта трансформации, мост навыков, 90-дневная репетиция новой
            роли и экономика перехода. В прототипе эта дверь пока закрыта — и это честно.
          </p>
          <button className="btn btn-ghost" disabled>
            Появится в v0.2
          </button>
        </div>
      </div>

      <div className="rules-grid">
        <div className="rule">
          <div className="rule-title">Прозрачные очки</div>
          <div className="rule-text">
            +20 за эпизод · +10 за эхо · +10 за дневник · +50 за задание недели · +30 за
            второй круг. Никаких скрытых множителей.
          </div>
        </div>
        <div className="rule">
          <div className="rule-title">Приватный уровень</div>
          <div className="rule-text">
            Уровень исследователя I–V виден только тебе. Рейтингов по очкам не существует
            — соревнования только на равных условиях.
          </div>
        </div>
        <div className="rule">
          <div className="rule-title">Паспорт — твой</div>
          <div className="rule-text">
            Career Passport собирает открытия, а не оценки. Работодатели и школы не
            могут купить в нём место и не видят твой счёт.
          </div>
        </div>
        <div className="rule">
          <div className="rule-title">Смена 45 минут</div>
          <div className="rule-text">
            Персоне меньше 18, поэтому смена длится 45 минут — защита здоровья, а не
            наказание. Потом платформа сама предложит паузу.
          </div>
        </div>
      </div>

      <p className="intro-foot">
        Данные прототипа хранятся только в твоём браузере. Это играбельный набросок
        игрового цикла, а не финальный продукт: тексты, параметры и миры будут правиться
        командой CUK-SIM.
      </p>
    </div>
  );
}
