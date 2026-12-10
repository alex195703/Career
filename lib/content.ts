import type { Discovery, Episode, World } from './types';
import { KULINARIA_EPISODES } from './episodes_kulinaria';
import { DEMO_EPISODES } from './episodes_demo';

// Реестр открытий (Career Passport). Открытия — это инсайты о профессии,
// о себе и об условиях. Они НЕ являются очками и не образуют рейтинг.
export const DISCOVERIES: Record<string, Discovery> = {
  d_knead: { id: 'd_knead', title: 'Тесто не любит спешки', category: 'profession' },
  d_order: { id: 'd_order', title: 'Порядок важнее скорости', category: 'profession' },
  d_pairs: { id: 'd_pairs', title: 'Пекарь работает в паре', category: 'conditions' },
  d_advice: { id: 'd_advice', title: 'Совет покупателю — часть ремесла', category: 'profession' },
  d_wait: { id: 'd_wait', title: 'Выдержка — тоже ингредиент', category: 'profession' },
  d_cold: { id: 'd_cold', title: 'Холод — друг слоёного теста', category: 'profession' },
  d_temp: { id: 'd_temp', title: 'Тепло ускоряет, но портит вкус', category: 'profession' },
  d_feedback: { id: 'd_feedback', title: 'Критика — это карта', category: 'self' },
  d_shame: { id: 'd_shame', title: 'Обида сжигает энергию и ничего не объясняет', category: 'self' },
  d_night: { id: 'd_night', title: 'Ночь в пекарне тихая, а длинная', category: 'conditions' },
  d_pace: { id: 'd_pace', title: 'Пауза — тоже техника', category: 'self' },
  d_coffee: { id: 'd_coffee', title: 'Команда — тоже тесто: её нужно поднимать', category: 'conditions' },
  d_solo: { id: 'd_solo', title: 'В одиночку успеть можно, но не всё и не всегда', category: 'self' },
  d_plan: { id: 'd_plan', title: 'Большой заказ — это маршрут', category: 'profession' },
  d_scope: { id: 'd_scope', title: 'Пересогласовать объём честнее, чем сорвать срок', category: 'profession' },
  d_honest: { id: 'd_honest', title: 'Ошибка вслух дешевле ошибки в витрине', category: 'self' },
  d_secret: { id: 'd_secret', title: 'Секретная ошибка оплачивается энергией', category: 'self' },
  d_blame: { id: 'd_blame', title: 'Обвинение стоит дороже ошибки', category: 'self' },
  d_path: { id: 'd_path', title: 'Путь шефа — двенадцать лет марафона', category: 'conditions' },
  d_baddays: { id: 'd_baddays', title: 'Плохие дни есть у всех; шефа отличает, что он с ними делает', category: 'profession' },
  d_money: { id: 'd_money', title: 'Зарплата растёт с ответственностью, а не со скоростью', category: 'conditions' },
  d_vow: { id: 'd_vow', title: 'Кондитерство — моё', category: 'self' },
  d_vow2: { id: 'd_vow2', title: 'Ночные смены — не моё, и это честный ответ', category: 'self' },
  d_vow3: { id: 'd_vow3', title: 'Хочу примерить соседний мир, прежде чем решить', category: 'self' },
  d_hygiene: { id: 'd_hygiene', title: 'Гигиена — двадцать раз в день', category: 'profession' },
  d_patient: { id: 'd_patient', title: 'Сопровождение — тоже лечение', category: 'profession' },
  d_stock: { id: 'd_stock', title: 'Склад — сердце отделения', category: 'profession' },
  d_ritual: { id: 'd_ritual', title: 'Сервис начинается до кресла', category: 'profession' },
  d_detail: { id: 'd_detail', title: 'Мелирование — это математика', category: 'profession' },
  d_listen: { id: 'd_listen', title: 'Клиент говорит словами и жестами', category: 'profession' },
  d_sched: { id: 'd_sched', title: 'Расписание — живой организм', category: 'profession' },
  d_announce: { id: 'd_announce', title: 'Объявление сразу — это уважение к чужим планам', category: 'profession' },
  d_safety: { id: 'd_safety', title: 'Безопасность не бывает «срочной опцией»', category: 'conditions' },
};

export const WORLDS: World[] = [
  {
    id: 'KULINARIA',
    name: 'KULINARIA',
    lifeTitle: 'Кондитер в Гданьске',
    tagline: 'Мука, ранние смены, свадьба на двести капкейков и первый настоящий ответ',
    status: 'full',
    episodes: KULINARIA_EPISODES,
  },
  {
    id: 'HEALTH',
    name: 'HEALTH',
    lifeTitle: 'Помощник в клинике',
    tagline: 'Протоколы, коридоры и чужая боль — на первый взгляд',
    status: 'demo',
    episodes: DEMO_EPISODES.filter((e) => e.world === 'HEALTH'),
  },
  {
    id: 'BEAUTY',
    name: 'BEAUTY',
    lifeTitle: 'Ассистент в салоне',
    tagline: 'Цвет, ритуалы сервиса и математика красоты',
    status: 'demo',
    episodes: DEMO_EPISODES.filter((e) => e.world === 'BEAUTY'),
  },
  {
    id: 'KOLEJ',
    name: 'KOLEJ',
    lifeTitle: 'Стажёр на станции',
    tagline: 'Расписание, объявления и спокойствие — в этом порядке',
    status: 'demo',
    episodes: DEMO_EPISODES.filter((e) => e.world === 'KOLEJ'),
  },
];

export const EPISODE_INDEX: Record<string, Episode> = Object.fromEntries(
  WORLDS.flatMap((w) => w.episodes).map((e) => [e.id, e])
);

export const KULINARIA = WORLDS[0];
export const ALL_EPISODES: Episode[] = WORLDS.flatMap((w) => w.episodes);

// Задание недели (соревнование на равных условиях: у всех — неделя и одни шаги,
// рейтингов по XP нет).
export const TASK_STEPS = [
  'Выбрать человека из интересующей профессии (не родственника)',
  'Задать три вопроса и записать ответы',
  'Отметить один неожиданный инсайт',
];

export const DIARY_PROMPTS = [
  'Что сегодня удивило?',
  'Что было труднее, чем я думал(а)?',
  'Что хочу попробовать в следующем эпизоде?',
];
