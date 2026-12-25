/* Realistic offline mock dataset aligned 1:1 with TUMO Astana CSV contracts.
 * Demo-only local test data — never used when APP_CONFIG.USE_MOCK === false.
 * "Today" in dataset: Tuesday, 2026-12-22. Attendance filled through 2026-12-21.
 */

export const MOCK_TODAY = "2026-12-22";
export const FREEZE_WINDOW = { start: "2026-12-08", end: "2026-12-21" };
export const ALL_SCOPES = ["summary", "attendance", "workshops", "prerequisites", "coach", "schedule"];

/* Exact coordinates from data/rooms.csv (SVG viewBox 1000x1000) */
export const MOCK_ROOMS = [
  {
    room: "Robotics",
    floor: 2,
    kind: "workshop room",
    svg_id: "room-Robotics",
    cx: 700, cy: 200, w: 160, h: 120, angle: 0,
    how_to_get: "2 этаж: от винтовой лестницы направо, зона с длинными столами у окон",
    how_to_get_kk: "2-қабат: бұрандалы баспалдақтан оңға, терезе жанындағы ұзын үстелдер аймағы"
  },
  {
    room: "SL2",
    floor: 2,
    kind: "зона самообучения",
    svg_id: "room-SL2",
    cx: 662, cy: 708, w: 210, h: 140, angle: 0,
    how_to_get: "2 этаж: зона с шестиугольными столами напротив лифтовой зоны",
    how_to_get_kk: "2-қабат: лифт аймағына қарама-қарсы алтыбұрышты үстелдер аймағы"
  },
  {
    room: "Кафе",
    floor: 2,
    kind: "кафе",
    svg_id: "cafe",
    cx: 265, cy: 800, w: 100, h: 110, angle: 0,
    how_to_get: "2 этаж, столики у выхода",
    how_to_get_kk: "2-қабат, шығаберіс жанындағы үстелдер"
  },
  {
    room: "3",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-3",
    cx: 305, cy: 354, w: 112, h: 44, angle: -14,
    how_to_get: "От винтовой лестницы налево, первый Workshop room у внешней стены",
    how_to_get_kk: "Бұрандалы баспалдақтан солға, сыртқы қабырға жанындағы бірінші Workshop room"
  },
  {
    room: "4",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-4",
    cx: 198, cy: 399, w: 112, h: 44, angle: -26,
    how_to_get: "От винтовой лестницы налево, второй Workshop room",
    how_to_get_kk: "Бұрандалы баспалдақтан солға, екінші Workshop room"
  },
  {
    room: "5",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-5",
    cx: 136, cy: 483, w: 44, h: 112, angle: -8,
    how_to_get: "Налево по кругу, третий Workshop room",
    how_to_get_kk: "Шеңбер бойымен солға, үшінші Workshop room"
  },
  {
    room: "6",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-6",
    cx: 163, cy: 580, w: 112, h: 44, angle: 12,
    how_to_get: "Налево по кругу, четвёртый Workshop room",
    how_to_get_kk: "Шеңбер бойымен солға, төртінші Workshop room"
  },
  {
    room: "7",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-7",
    cx: 194, cy: 674, w: 44, h: 112, angle: -32,
    how_to_get: "Налево по кругу, пятый Workshop room",
    how_to_get_kk: "Шеңбер бойымен солға, бесінші Workshop room"
  },
  {
    room: "8",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-8",
    cx: 287, cy: 749, w: 44, h: 112, angle: 38,
    how_to_get: "Налево по кругу до конца, последний Workshop room",
    how_to_get_kk: "Шеңбер бойымен солға соңына дейін, соңғы Workshop room"
  },
  {
    room: "9",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-9",
    cx: 558, cy: 620, w: 108, h: 44, angle: -12,
    how_to_get: "От винтовой лестницы направо вокруг лифтовой зоны, Workshop room напротив зоны SL",
    how_to_get_kk: "Бұрандалы баспалдақтан лифт аймағын айналып оңға, SL аймағына қарама-қарсы Workshop room"
  },
  {
    room: "10",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-10",
    cx: 602, cy: 707, w: 94, h: 46, angle: 34,
    how_to_get: "Направо, за Workshop room 9, левая половина большой комнаты",
    how_to_get_kk: "Оңға, Workshop room 9 артында, үлкен бөлменің сол жақ бөлігі"
  },
  {
    room: "11",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-11",
    cx: 680, cy: 762, w: 94, h: 46, angle: 34,
    how_to_get: "Направо, за Workshop room 9, правая половина большой комнаты",
    how_to_get_kk: "Оңға, Workshop room 9 артында, үлкен бөлменің оң жақ бөлігі"
  },
  {
    room: "12",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-12",
    cx: 850, cy: 536, w: 44, h: 112, angle: 12,
    how_to_get: "Направо по кругу, Workshop room у зоны SL",
    how_to_get_kk: "Шеңбер бойымен оңға, SL аймағының жанындағы Workshop room"
  },
  {
    room: "13",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-13",
    cx: 833, cy: 403, w: 44, h: 112, angle: -4,
    how_to_get: "Направо по кругу, за Workshop room 12",
    how_to_get_kk: "Шеңбер бойымен оңға, Workshop room 12 артында"
  },
  {
    room: "14",
    floor: 3,
    kind: "workshop room",
    svg_id: "room-14",
    cx: 762, cy: 310, w: 112, h: 44, angle: -30,
    how_to_get: "Направо по кругу до конца, Workshop room у балкона",
    how_to_get_kk: "Шеңбер бойымен оңға соңына дейін, балкон жанындағы Workshop room"
  },
  {
    room: "SL",
    floor: 3,
    kind: "зона самообучения",
    svg_id: "room-SL",
    cx: 792, cy: 668, w: 150, h: 140, angle: 0,
    how_to_get: "3 этаж: направо, большая зона с круглыми столами",
    how_to_get_kk: "3-қабат: оңға, дөңгелек үстелдері бар үлкен аймақ"
  }
];

/* Safe directory for friends UI (STRICTLY no attendance, absences, or Freeze!) */
export const MOCK_FRIEND_DIRECTORY = {
  "TA-2003": { learner_id: "TA-2003", name: "Нурсултан Каримов", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "14:30-16:30" },
  "TA-2008": { learner_id: "TA-2008", name: "Сабина Есенова", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "14:30-16:30" },
  "TA-2009": { learner_id: "TA-2009", name: "Ерасыл Ибраев", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "14:30-16:30" },
  "TA-2015": { learner_id: "TA-2015", name: "Арсен Мусин", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "10:30-12:30" },
  "TA-2020": { learner_id: "TA-2020", name: "Мадина Юсупова", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "10:30-12:30" },
  "TA-2021": { learner_id: "TA-2021", name: "Адиль Абенов", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "10:30-12:30" },
  "TA-2023": { learner_id: "TA-2023", name: "Нуржан Каримов", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "14:30-16:30" },
  "TA-2029": { learner_id: "TA-2029", name: "Ислам Ибраев", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "14:30-16:30" },
  "TA-2036": { learner_id: "TA-2036", name: "Милана Рахимова", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "10:30-12:30" },
  "TA-2046": { learner_id: "TA-2046", name: "Алина Тлеубаева", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "10:30-12:30" },
  "TA-2048": { learner_id: "TA-2048", name: "Дана Есенова", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "14:30-16:30" },
  "TA-2052": { learner_id: "TA-2052", name: "Аделя Бекова", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "16:30-18:30" },
  "TA-2055": { learner_id: "TA-2055", name: "Абылай Мусин", stage: "Self-learning", pair_days: "Вт, Пт", pair_time: "10:30-12:30" },
  "TA-2057": { learner_id: "TA-2057", name: "Батыр Сапаров", stage: "Self-learning", pair_days: "Пн, Чт", pair_time: "16:30-18:30" }
};

/* 4 demo profiles for self-check (credentials checked strictly inside mock api layer) */
export const MOCK_DEMO_ACCOUNTS = [
  { learner_id: "TA-2018", username: "zhasmin.utebaeva", password_mock: "demo2018", display_name: "Жасмин Утебаева" },
  { learner_id: "TA-2005", username: "temirlan.serikov", password_mock: "snow-8302", display_name: "Темирлан Сериков" },
  { learner_id: "TA-2032", username: "angelina.bekova", password_mock: "star-3828", display_name: "Ангелина Бекова" },
  { learner_id: "TA-2012", username: "kamila.bekova", password_mock: "ice-5380", display_name: "Камила Бекова" }
];

export const MOCK_PROFILES = {
  "TA-2018": {
    learner_id: "TA-2018",
    username: "zhasmin.utebaeva",
    first_name: "Жасмин",
    last_name: "Утебаева",
    age: 17,
    stage: "Self-learning",
    status: "Active",
    learning_coach: "Нурай Ергазиева",
    coach_assigned_date: "2025-04-14",
    joined_date: "2025-04-14",
    pair_days: "Вт, Пт",
    pair_time: "14:30-16:30",
    skills: ["3D-моделирование", "Анимация", "Моушн-дизайн", "Графический дизайн"],
    settings: {
      hide_from_strangers: false,
      hide_absences_from_friends: true,
      language: "ru"
    },
    attendance: [
      { date: "2026-11-03", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-06", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-10", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-13", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-17", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-20", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-24", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-11-27", status: "present", kind: "workshop", note: "3D Modeling Level 1" },
      { date: "2026-12-01", status: "present", kind: "workshop", note: "Animation Level 1" },
      { date: "2026-12-04", status: "present", kind: "workshop", note: "Animation Level 1" },
      { date: "2026-12-08", status: "present", kind: "workshop", note: "Animation Level 1" },
      { date: "2026-12-11", status: "present", kind: "workshop", note: "Animation Level 1" },
      { date: "2026-12-15", status: "present", kind: "workshop", note: "Animation Level 1" },
      { date: "2026-12-18", status: "present", kind: "workshop", note: "Animation Level 1" }
    ],
    subscriptions: [
      {
        workshop_id: "W08", skill: "3D-моделирование", level: 1, title: "3D Modeling Level 1",
        cycle: "Ноябрь", workshop_leader: "Нурлан Абдрахманов", room: "5", floor: 3,
        days: "Вт, Пт", time: "14:30-16:30", start_date: "2026-11-02", end_date: "2026-11-28",
        sessions: 8, status: "Complete"
      },
      {
        workshop_id: "W18", skill: "Анимация", level: 1, title: "Animation Level 1",
        cycle: "Декабрь", workshop_leader: "Диана Ким", room: "6", floor: 3,
        days: "Вт, Пт", time: "14:30-16:30", start_date: "2026-11-30", end_date: "2026-12-26",
        sessions: 8, status: "Ongoing"
      },
      {
        workshop_id: "W33", skill: "Моушн-дизайн", level: 1, title: "Motion Design Level 1",
        cycle: "Январь", workshop_leader: "Ерлан Касымов", room: "12", floor: 3,
        days: "Вт, Пт", time: "14:30-16:30", start_date: "2027-01-11", end_date: "2027-02-06",
        sessions: 8, status: "Subscribed"
      }
    ],
    prerequisites: [
      {
        activity_id: "3D-02", skill: "3D-моделирование", branch: "Level I", prerequisite_for: "Level 1",
        title: "3D Modeling Basics", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-08-21", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "3D-03", skill: "3D-моделирование", branch: "Level I", prerequisite_for: "Level 1",
        title: "3D Puzzle", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-10-19", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "3D-04", skill: "3D-моделирование", branch: "Level I", prerequisite_for: "Level 1",
        title: "Polygon: Behind the 3D Model", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-08-29", wl_feedback: "Отлично, всё по заданию. (Ранее: У персонажа больше 2000 полигонов, для low-poly нужно до 1000.)"
      },
      {
        activity_id: "ANI-02", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "2D Animation: The Creative Process", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-08-28", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "ANI-03", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "The Principles of Animation", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-09-17", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "ANI-04", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "Timing and Spacing", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-10-10", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "MOT-02", skill: "Моушн-дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Transforming a Story", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-11-22", wl_feedback: "Хорошая работа, засчитано. (Ранее: Держи каждую надпись минимум 2 секунды.)"
      },
      {
        activity_id: "MOT-03", skill: "Моушн-дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Easing in Motion Graphics", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-11-13", wl_feedback: "Хорошая работа, засчитано. (Ранее: Выровняй ключевые кадры по долям музыки.)"
      },
      {
        activity_id: "MOT-04", skill: "Моушн-дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Tell a Story in Motion Graphics", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-11-25", wl_feedback: "Аккуратно и вовремя, так держать. (Ранее: Масштабируй логотип пропорционально.)"
      },
      {
        activity_id: "GD-02", skill: "Графический дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Pattern Design", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      },
      {
        activity_id: "GD-03", skill: "Графический дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Poster Design", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      },
      {
        activity_id: "GD-04", skill: "Графический дизайн", branch: "Level I", prerequisite_for: "Level 1",
        title: "Vectors", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      }
    ],
    onboarding: null,
    friends: {
      accepted: [
        { learner_id: "TA-2003", since: "2026-10-12" },
        { learner_id: "TA-2015", since: "2026-10-14" },
        { learner_id: "TA-2023", since: "2026-10-19" },
        { learner_id: "TA-2048", since: "2026-11-07" },
        { learner_id: "TA-2057", since: "2026-12-06" }
      ],
      incoming_pending: [
        { learner_id: "TA-2055", since: "2026-10-07" }
      ],
      outgoing_pending: [],
      blocked: []
    },
    parent_links: [
      {
        link_id: "pl-101",
        label: "Для мамы",
        status: "active",
        created_at: "2026-12-10",
        expires_at: "2027-01-09",
        views: 4,
        scopes: ["summary", "attendance", "workshops", "prerequisites", "coach", "schedule"]
      },
      {
        link_id: "pl-102",
        label: "Для бабушки (старая)",
        status: "revoked",
        created_at: "2026-11-18",
        expires_at: "2026-12-18",
        views: 2,
        scopes: ["summary", "coach"]
      }
    ]
  },

  "TA-2005": {
    learner_id: "TA-2005",
    username: "temirlan.serikov",
    first_name: "Темирлан",
    last_name: "Сериков",
    age: 15,
    stage: "Self-learning",
    status: "Active",
    learning_coach: "Дана Телжан",
    coach_assigned_date: "2025-06-21",
    joined_date: "2025-06-21",
    pair_days: "Вт, Пт",
    pair_time: "10:30-12:30",
    skills: ["Кинопроизводство", "Цифровая музыка", "Разработка игр", "Генеративный ИИ"],
    settings: {
      hide_from_strangers: false,
      hide_absences_from_friends: true,
      language: "ru"
    },
    attendance: [
      { date: "2026-11-03", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-06", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-10", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-13", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-17", status: "late", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-20", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-24", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-11-27", status: "present", kind: "workshop", note: "Filmmaking Level 1" },
      { date: "2026-12-01", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-12-04", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-12-08", status: "absent", kind: "sl", note: "Self-learning · окно Freeze" },
      { date: "2026-12-11", status: "absent", kind: "sl", note: "Self-learning · окно Freeze" },
      { date: "2026-12-15", status: "absent", kind: "sl", note: "Self-learning · окно Freeze" },
      { date: "2026-12-18", status: "absent", kind: "sl", note: "Self-learning · окно Freeze" }
    ],
    subscriptions: [
      {
        workshop_id: "W05", skill: "Кинопроизводство", level: 1, title: "Filmmaking Level 1",
        cycle: "Ноябрь", workshop_leader: "Ильяс Оспанов", room: "7", floor: 3,
        days: "Вт, Пт", time: "10:30-12:30", start_date: "2026-11-02", end_date: "2026-11-28",
        sessions: 8, status: "Complete"
      },
      {
        workshop_id: "W25", skill: "Разработка игр", level: 1, title: "Game Development Level 1",
        cycle: "Январь", workshop_leader: "Камила Исаева", room: "4", floor: 3,
        days: "Вт, Пт", time: "10:30-12:30", start_date: "2027-01-11", end_date: "2027-02-06",
        sessions: 8, status: "Subscribed"
      }
    ],
    prerequisites: [
      {
        activity_id: "FILM-02", skill: "Кинопроизводство", branch: "Level I", prerequisite_for: "Level 1",
        title: "Shot Composition", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-08-20", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "FILM-03", skill: "Кинопроизводство", branch: "Level I", prerequisite_for: "Level 1",
        title: "Sound in Film", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-10-22", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "FILM-04", skill: "Кинопроизводство", branch: "Level I", prerequisite_for: "Level 1",
        title: "Editing Basics", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-09-18", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "MUS-02", skill: "Цифровая музыка", branch: "Level I", prerequisite_for: "Level 1",
        title: "Rhythm and Tempo", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-10-12", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "MUS-03", skill: "Цифровая музыка", branch: "Level I", prerequisite_for: "Level 1",
        title: "Beats & Loops", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-10-10", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "MUS-04", skill: "Цифровая музыка", branch: "Level I", prerequisite_for: "Level 1",
        title: "Melody Basics", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-08-25", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "GAME-02", skill: "Разработка игр", branch: "Level I", prerequisite_for: "Level 1",
        title: "Game Mechanics", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-11-09", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "GAME-03", skill: "Разработка игр", branch: "Level I", prerequisite_for: "Level 1",
        title: "Physics & Colliders", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-11-10", wl_feedback: "Отлично, всё по заданию. (Ранее: добавь Collider на стены и Rigidbody на персонажа.)"
      },
      {
        activity_id: "GAME-04", skill: "Разработка игр", branch: "Level I", prerequisite_for: "Level 1",
        title: "Build Your First Scene", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-11-16", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "GENAI-02", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "Prompting Basics", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      },
      {
        activity_id: "GENAI-03", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "Image Generation", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      },
      {
        activity_id: "GENAI-04", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "AI Ethics and Copyright", state: "not_started", attempts: 0, reject_count: 0,
        last_date: "", wl_feedback: ""
      }
    ],
    onboarding: null,
    friends: {
      accepted: [
        { learner_id: "TA-2009", since: "2026-11-06" },
        { learner_id: "TA-2046", since: "2026-09-02" }
      ],
      incoming_pending: [],
      outgoing_pending: [
        { learner_id: "TA-2008", since: "2026-12-05" }
      ],
      blocked: []
    },
    parent_links: [
      {
        link_id: "pl-201",
        label: "Для папы",
        status: "active",
        created_at: "2026-12-12",
        expires_at: "2026-12-26",
        views: 1,
        scopes: ["summary", "attendance", "coach"]
      }
    ]
  },

  "TA-2032": {
    learner_id: "TA-2032",
    username: "angelina.bekova",
    first_name: "Ангелина",
    last_name: "Бекова",
    age: 13,
    stage: "Self-learning",
    status: "Active",
    learning_coach: "Дана Курак",
    coach_assigned_date: "2025-12-01",
    joined_date: "2025-12-01",
    pair_days: "Пн, Чт",
    pair_time: "16:30-18:30",
    skills: ["Анимация", "Генеративный ИИ", "Веб-разработка", "Цифровая музыка"],
    settings: {
      hide_from_strangers: true,
      hide_absences_from_friends: true,
      language: "ru"
    },
    attendance: [
      { date: "2026-11-02", status: "absent", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-05", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-09", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-12", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-16", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-19", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-23", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-26", status: "present", kind: "sl", note: "Self-learning · SL" },
      { date: "2026-11-30", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-03", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-07", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-10", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-14", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-17", status: "present", kind: "workshop", note: "Generative AI Level 1" },
      { date: "2026-12-21", status: "present", kind: "workshop", note: "Generative AI Level 1" }
    ],
    subscriptions: [
      {
        workshop_id: "W12", skill: "Генеративный ИИ", level: 1, title: "Generative AI Level 1",
        cycle: "Декабрь", workshop_leader: "Тимур Сагиев", room: "10", floor: 3,
        days: "Пн, Чт", time: "16:30-18:30", start_date: "2026-11-30", end_date: "2026-12-26",
        sessions: 8, status: "Ongoing"
      },
      {
        workshop_id: "W32", skill: "Веб-разработка", level: 1, title: "Web Development Level 1",
        cycle: "Январь", workshop_leader: "Асель Нургалиева", room: "11", floor: 3,
        days: "Пн, Чт", time: "16:30-18:30", start_date: "2027-01-11", end_date: "2027-02-06",
        sessions: 8, status: "Subscribed"
      }
    ],
    prerequisites: [
      {
        activity_id: "ANI-02", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "2D Animation: The Creative Process", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-08-17", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "ANI-03", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "The Principles of Animation", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-10-01", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "ANI-04", skill: "Анимация", branch: "Level I", prerequisite_for: "Level 1",
        title: "Timing and Spacing", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-08-17", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "ANI-12", skill: "Анимация", branch: "Level II", prerequisite_for: "Level 2",
        title: "Exaggeration", state: "blocked", attempts: 3, reject_count: 3, award_count: 0,
        contact_coach: true,
        last_date: "2026-12-14",
        wl_feedback: "Уже лучше, но замечание осталось. Перечислены 8 принципов из 12. Добавь недостающие и приведи пример к каждому."
      },
      {
        activity_id: "GENAI-02", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "Prompting Basics", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-10-14", wl_feedback: "Отлично, всё по заданию."
      },
      {
        activity_id: "GENAI-03", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "Image Generation", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-09-03", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "GENAI-04", skill: "Генеративный ИИ", branch: "Level I", prerequisite_for: "Level 1",
        title: "AI Ethics and Copyright", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-08-05", wl_feedback: "Хорошая работа, засчитано."
      },
      {
        activity_id: "WEB-02", skill: "Веб-разработка", branch: "Level I", prerequisite_for: "Level 1",
        title: "HTML - The Foundation of the Web", state: "award", attempts: 1, reject_count: 0,
        last_date: "2026-11-07", wl_feedback: "Аккуратно и вовремя, так держать."
      },
      {
        activity_id: "WEB-03", skill: "Веб-разработка", branch: "Level I", prerequisite_for: "Level 1",
        title: "CSS - Giving the Web Some Style", state: "award", attempts: 2, reject_count: 1,
        last_date: "2026-11-15", wl_feedback: "Хорошая работа, засчитано. (Ранее: перенеси стили в отдельный файл CSS.)"
      }
    ],
    onboarding: null,
    friends: {
      accepted: [
        { learner_id: "TA-2021", since: "2026-11-16" },
        { learner_id: "TA-2029", since: "2026-09-06" },
        { learner_id: "TA-2052", since: "2026-11-19" }
      ],
      incoming_pending: [
        { learner_id: "TA-2057", since: "2026-12-14" }
      ],
      outgoing_pending: [
        { learner_id: "TA-2048", since: "2026-10-15" }
      ],
      blocked: []
    },
    parent_links: [
      {
        link_id: "pl-301",
        label: "Для родителей",
        status: "expired",
        created_at: "2026-11-10",
        expires_at: "2026-11-24",
        views: 3,
        scopes: ["summary", "workshops", "prerequisites"]
      }
    ]
  },

  "TA-2012": {
    learner_id: "TA-2012",
    username: "kamila.bekova",
    first_name: "Камила",
    last_name: "Бекова",
    age: 14,
    stage: "Онбординг",
    status: "Active",
    learning_coach: "Ален Жұмағали",
    coach_assigned_date: "2026-12-01",
    joined_date: "2026-12-01",
    pair_days: "Пн, Чт",
    pair_time: "16:30-18:30",
    skills: [],
    settings: {
      hide_from_strangers: false,
      hide_absences_from_friends: true,
      language: "ru"
    },
    attendance: [
      { date: "2026-12-03", status: "present", kind: "onboarding", note: "Онбординг · SL2" },
      { date: "2026-12-07", status: "present", kind: "onboarding", note: "Онбординг · SL2" },
      { date: "2026-12-10", status: "present", kind: "onboarding", note: "Онбординг · SL2" },
      { date: "2026-12-14", status: "present", kind: "onboarding", note: "Онбординг · SL2" },
      { date: "2026-12-17", status: "present", kind: "onboarding", note: "Онбординг · SL2" },
      { date: "2026-12-21", status: "absent", kind: "onboarding", note: "Онбординг · SL2" }
    ],
    subscriptions: [],
    prerequisites: [],
    onboarding: {
      completed_orientation: 3,
      target_orientation: 4,
      skills_to_choose: 4,
      total_skills: 11,
      completed_activities: [
        { activity_id: "PRG-01", skill: "Программирование", branch: "Orientation", title: "G Suite", date: "2026-12-03", wl_feedback: "Отлично, всё по заданию." },
        { activity_id: "GD-01", skill: "Графический дизайн", branch: "Orientation", title: "Signs and Symbols", date: "2026-12-07", wl_feedback: "Хорошая работа, засчитано." },
        { activity_id: "FILM-01", skill: "Кинопроизводство", branch: "Orientation", title: "Movie Magic", date: "2026-12-11", wl_feedback: "Хорошая работа, засчитано." }
      ]
    },
    friends: {
      accepted: [
        { learner_id: "TA-2020", since: "2026-12-06" }
      ],
      incoming_pending: [
        { learner_id: "TA-2048", since: "2026-11-01" }
      ],
      outgoing_pending: [
        { learner_id: "TA-2036", since: "2026-11-14" },
        { learner_id: "TA-2009", since: "2026-12-20" }
      ],
      blocked: []
    },
    parent_links: []
  }
};
