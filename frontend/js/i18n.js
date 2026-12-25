/* Full RU / KZ dictionary, status metadata, and error code mappings */

const LANG_KEY = "tumo_lang";

const DICT = {
  ru: {
    appName: "Мой путь в TUMO Astana",
    brandTitle: "TUMO Astana",
    brandSub: "Senior Division",
    demoMode: "DEMO MOCK MODE",
    demoHint: "Автономный режим с локальными тестовыми данными (без бэкенда). Выберите профиль или введите логин и пароль.",
    loading: "Загрузка данных…",
    todayLabel: "Актуально на 22.12.2026",
    copied: "Скопировано в буфер обмена",
    copyFailed: "Не удалось скопировать. Выделите текст вручную.",
    close: "Закрыть",
    cancel: "Отмена",
    confirm: "Подтвердить",
    save: "Сохранить",
    saved: "Сохранено",
    retry: "Повторить",
    back: "Назад",
    more: "Ещё",
    open: "Открыть",
    logout: "Выйти",
    yes: "Да",
    no: "Нет",

    /* Navigation */
    nav: {
      dashboard: "Главная",
      workshops: "Воркшопы",
      attendance: "Посещаемость",
      map: "Карта",
      friends: "Друзья",
      parent: "Родителям",
      assistant: "Помощник"
    },
    navShort: {
      dashboard: "Главная",
      workshops: "Воркшопы",
      map: "Карта",
      friends: "Друзья",
      more: "Ещё"
    },
    moreSheetTitle: "Разделы кабинета",

    /* Login */
    loginHeadline: "Твой путь в TUMO Astana — в одном спокойном кабинете",
    loginLead: "Воркшопы, пререквизиты, честная посещаемость, живая карта 2 и 3 этажей «Шара», друзья без лишних данных и безопасные ссылки для родителей.",
    loginTag1: "2 и 3 этажи",
    loginTag2: "RU / KZ",
    loginTag3: "Контроль приватности",
    loginTitle: "Вход в кабинет",
    loginSubtitle: "Используйте логин и пароль ученика TUMO Astana.",
    usernameLabel: "Логин",
    usernamePlaceholder: "например, zhasmin.utebaeva",
    passwordLabel: "Пароль",
    passwordPlaceholder: "Введите пароль",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    signInBtn: "Войти",
    signingIn: "Вход…",
    demoProfilesTitle: "Быстрый вход для самопроверки",
    demoProfileTags: {
      "TA-2018": "Active · 5 друзей · 100%",
      "TA-2005": "Риск Freeze (08–21.12)",
      "TA-2032": "3 Reject: ANI-12",
      "TA-2012": "Онбординг · skills: []"
    },

    /* Dashboard */
    dashGreeting: "Привет, {name}!",
    dashSub: "Личный кабинет ученика · здание «Шар», EXPO",
    statusActive: "Active",
    statusFreeze: "Freeze",
    statusFreezeRisk: "Риск Freeze",
    freezeRiskTitle: "Внимание: риск статуса Freeze",
    freezeRiskBody: "С 08.12 по 21.12 не зафиксировано ни одного занятия со статусом present или late. Чтобы избежать заморозки аккаунта, свяжитесь с коучем и приходите на ближайшую пару.",
    freezeActiveTitle: "Аккаунт в статусе Freeze",
    freezeActiveBody: "Обратитесь к своему коучу, чтобы согласовать возврат к занятиям.",
    blockedBannerTitle: "Есть заблокированная активность (3 Reject)",
    blockedBannerBody: "По активности {code} ({title}) зафиксировано 3 отклонения подряд и 0 зачётов. Самостоятельная пересдача остановлена — обратитесь к коучу.",
    goToWorkshops: "Открыть воркшопы",
    coachLabel: "Коуч",
    pairScheduleLabel: "Текущая пара",
    stageLabel: "Этап",
    coachSince: "с {date}",
    scheduleUpdated: "Актуально на {date}",
    skillsTitle: "Мои 4 направления",
    skillsSubtitle: "Выбранные направления на пути в TUMO",
    onboardingTitle: "Этап «Онбординг»: путь до Path",
    onboardingSubtitle: "Вы ещё пробуете направления — список выбранных skills пока пуст.",
    onboardingProgressText: "Пройдено ориентационных активностей: {done} из {target}",
    onboardingNote: "После завершения онбординга вы выберете 4 постоянных направления из 11 и перейдёте к этапу Path (Self-learning + воркшопы).",
    attendanceCardTitle: "Посещаемость",
    attendanceCardSub: "Порог для спокойного обучения — 70%",
    thresholdLabel: "Порог 70%",
    decAbsencesLabel: "Пропусков в декабре",
    decAbsencesHint: "с 01.12 по 21.12",
    belowThreshold: "Ниже 70% — стоит наверстать",
    aboveThreshold: "Выше порога 70%",
    currentWorkshopLabel: "Текущий воркшоп",
    nextWorkshopLabel: "Следующий воркшоп",
    noCurrentWorkshop: "Сейчас нет активного воркшопа",
    noNextWorkshop: "Следующий воркшоп пока не назначен",
    prereqSummaryTitle: "Прогресс пререквизитов",
    prereqSummarySub: "Обязательные ветки Level I / Level II",
    prereqDoneCount: "{done} из {total} сдано",
    prereqOptionalHint: "Orientation и бонусные ветки не обязательны для записи.",
    copyWeeklyBtn: "Скопировать сводку за неделю",
    quickActionsTitle: "Быстрый доступ",
    quickAttendanceDesc: "Формула расчёта, окно Freeze и история",
    quickParentDesc: "Одноразовая ссылка без пароля и сводка",
    quickAssistantDesc: "Ответы по вашему профилю без API-ключей",

    /* Workshops */
    workshopsTitle: "Воркшопы и пререквизиты",
    workshopsSubtitle: "Текущий, следующий, история циклов и обязательные активности",
    wsCurrentTitle: "Текущий воркшоп",
    wsNextTitle: "Следующий воркшоп",
    wsHistoryTitle: "История подписок",
    wsLegendTitle: "Легенда всех 6 статусов",
    wsLegendSub: "Особенно важно различать статусы «Завершён» и «Участвовал»",
    wsColTitle: "Воркшоп",
    wsColCycle: "Цикл",
    wsColRoom: "Кабинет",
    wsColDates: "Даты",
    wsColStatus: "Статус",
    wsLeaderLabel: "Workshop leader",
    wsFloorRoom: "{floor} этаж · каб. {room}",
    showOnMap: "Открыть на карте",
    showPrerequisites: "Пререквизиты",
    emptyHistory: "Подписок на воркшопы пока нет",
    emptyHistoryDesc: "На этапе «Онбординг» сначала проходятся ознакомительные активности.",
    prereqTitle: "Чеклист обязательных пререквизитов",
    prereqSubtitle: "К воркшопу Level 1 нужны активности Level I, к Level 2 — Level II.",
    prereqOptionalBanner: "Важно: ветки Orientation и Bonus (Level I Bonus, After Level I Bonus, Level II Bonus) полезны для практики, но НЕ обязательны для записи на воркшоп.",
    prereqFilterAll: "Все",
    prereqFilterBlocked: "Заблокированы",
    prereqFilterAward: "Сданы (Award)",
    prereqFilterTodo: "Не сданы",
    prereqEmpty: "По выбранному фильтру активностей нет",
    prereqRequiredTag: "Обязательно: {level}",
    prereqAward: "Award (зачтено)",
    prereqPending: "Pending (на проверке)",
    prereqReject: "Reject ({n})",
    prereqNotStarted: "Не сдано",
    prereqBlockedBadge: "Заблокировано (3 Reject)",
    blockedCardTitle: "Заблокированная активность",
    blockedCardAdvice: "3 попытки со статусом Reject и 0 Award. Чтобы разблокировать или разобрать замечания, обратитесь к коучу: {coach}.",
    attemptsCount: "Попыток: {n}",
    wlFeedbackLabel: "Комментарий workshop leader",
    latestAttempt: "Последняя попытка: {date}",

    /* Workshop statuses */
    wsStatuses: {
      Complete: {
        label: "Завершён",
        desc: "Воркшоп полностью завершён: посещаемость и итоговая работа зачтены."
      },
      Participated: {
        label: "Участвовал",
        desc: "Это НЕ провал: вы участвовали в занятиях воркшопа, но не закрыли итоговый проект или часть критериев для статуса «Завершён». Полезно обсудить с коучем, как дойти до полного зачёта."
      },
      Incomplete: {
        label: "Не завершён",
        desc: "Воркшоп не завершён (слишком много пропусков или не выполнены ключевые задания)."
      },
      Withdrawn: {
        label: "Отписался",
        desc: "Вы отписались или были сняты с воркшопа до его окончания."
      },
      Ongoing: {
        label: "Идёт",
        desc: "Текущий воркшоп, который идёт прямо сейчас."
      },
      Subscribed: {
        label: "Записан",
        desc: "Следующий воркшоп, на который вы уже записаны (будущий цикл)."
      }
    },

    /* Attendance */
    attTitle: "Посещаемость",
    attSubtitle: "Прозрачный расчёт без расхождений с коучем",
    attFormulaTitle: "Как считается процент посещаемости",
    attFormulaText: "(present + late) / (все занятия − excused) × 100",
    attFormulaNote: "Результат округляется до целого. Уважительные пропуски (excused) не снижают процент. Опоздание (late) засчитывается как присутствие.",
    attFormulaLive: "Сейчас: ({present} + {late}) / ({total} − {excused}) × 100 = {pct}%",
    attPresent: "Present (был)",
    attLate: "Late (опоздал)",
    attAbsent: "Absent (пропуск)",
    attExcused: "Excused (уваж.)",
    attFreezeWindowTitle: "Окно проверки Freeze: 08.12–21.12.2026",
    attFreezeWindowOk: "В этом окне есть отметки present/late: {n}. Статус в безопасности.",
    attFreezeWindowRisk: "В этом окне 0 отметок present/late — сработал флаг риска Freeze.",
    attDecAbsencesTitle: "Пропуски за декабрь 2026",
    attDecNone: "В декабре пропусков нет — отличная дисциплина!",
    attFilterAll: "Все записи",
    attFilterDec: "Только декабрь",
    attColDate: "Дата",
    attColKind: "Занятие",
    attColStatus: "Статус",
    attColNote: "Комментарий",
    attEmpty: "Записей по выбранному фильтру нет",
    attKinds: {
      workshop: "Воркшоп",
      sl: "Self-learning",
      onboarding: "Онбординг"
    },
    attStatusLabels: {
      present: "present · Был(а)",
      late: "late · Опоздал(а)",
      absent: "absent · Пропуск",
      excused: "excused · Уважит."
    },

    /* Schedule & Map */
    mapTitle: "Расписание и карта центра",
    mapSubtitle: "Здание «Шар», EXPO · интерактивные планы 2 и 3 этажей",
    floor2: "2 этаж",
    floor3: "3 этаж",
    scheduleListTitle: "Моё расписание на неделю",
    scheduleFreshNote: "Актуально на {date}. Текущая пара: {days}, {time}.",
    mapLegendWs: "Workshop room (фиолетовая подсветка)",
    mapLegendSl: "Зона SL (лайм-подсветка)",
    mapLegendSelected: "Выбранное помещение",
    mapHint: "Нажмите на кабинет на карте или кнопку «Показать на карте» в расписании.",
    roomSelectedTitle: "Выбранное помещение",
    roomKindWs: "Workshop room",
    roomKindSl: "Зона самообучения",
    roomKindCafe: "Кафе",
    roomFloorLabel: "{floor} этаж",
    howToGetLabel: "Как пройти",
    slFreeSeatingNote: "Свободная рассадка: закреплённых мест нет. В зоне SL можно сесть за любой свободный стол.",
    roomNoSelection: "Выберите кабинет на плане, чтобы увидеть маршрут.",
    roomSessionHere: "Занятие здесь: {title}",

    /* Friends & Privacy */
    friendsTitle: "Друзья и приватность",
    friendsSubtitle: "Только принятые друзья, ваши дни пары и полный контроль видимости",
    friendsPrivacyNote: "Мы НЕ показываем чужую посещаемость, пропуски и статус Freeze — ни вам о друзьях, ни друзьям о вас.",
    friendsAcceptedTitle: "Мои друзья ({n})",
    friendsAcceptedEmpty: "Принятых друзей пока нет",
    sameDayBadge: "В мой день",
    friendsIncomingTitle: "Входящие заявки ({n})",
    friendsOutgoingTitle: "Исходящие заявки ({n})",
    friendsBlockedTitle: "Заблокированные ({n})",
    friendsIncomingEmpty: "Новых входящих заявок нет",
    friendsOutgoingEmpty: "Нет ожидающих исходящих заявок",
    friendsBlockedEmpty: "Список блокировок пуст",
    acceptBtn: "Принять",
    declineBtn: "Отклонить",
    blockBtn: "Заблокировать",
    unblockBtn: "Разблокировать",
    privacySettingsTitle: "Настройки приватности",
    hideFromStrangersLabel: "Скрыть от незнакомцев",
    hideFromStrangersDesc: "Ваш профиль не увидят ученики, которых нет в списке друзей.",
    hideAbsencesLabel: "Скрыть пропуски от друзей",
    hideAbsencesDesc: "Друзья никогда не видят вашу посещаемость, пропуски и риск Freeze.",
    pendingSince: "заявка от {date}",
    sentSince: "отправлено {date}",
    blockConfirmTitle: "Заблокировать пользователя?",
    blockConfirmBody: "Пользователь {name} не сможет отправлять вам заявки и видеть вас.",
    actionAccepted: "Заявка принята",
    actionDeclined: "Заявка отклонена",
    actionBlocked: "Пользователь заблокирован",
    actionUnblocked: "Пользователь разблокирован",

    /* Parent links & Security */
    parentTitle: "Родителям и безопасность",
    parentSubtitle: "Ссылки только для чтения без передачи пароля ученика",
    createLinkTitle: "Создать ссылку для родителя",
    createLinkSubtitle: "Выберите срок действия и только те разделы, которые хотите показать.",
    linkLabelField: "Название ссылки",
    linkLabelPlaceholder: "Например, Для мамы",
    linkExpiryField: "Срок действия",
    expiryDays: "{n} дней",
    scopesLabel: "Какие разделы открыть",
    scopes: {
      summary: "Общая сводка и статус",
      attendance: "Посещаемость и пропуски",
      workshops: "Воркшопы и история",
      prerequisites: "Пререквизиты и замечания",
      coach: "Коуч и дни пары",
      schedule: "Расписание на неделю"
    },
    createLinkBtn: "Создать ссылку",
    selectAtLeastOneScope: "Выберите хотя бы один раздел.",
    enterLinkLabel: "Укажите понятную подпись для ссылки.",
    onceModalTitle: "Ссылка создана — сохраните сейчас",
    onceModalWarn: "Внимание: полная ссылка показывается ТОЛЬКО ОДИН РАЗ. После закрытия этого окна мы не сможем показать её снова — только создать новую или отозвать.",
    openPreviewBtn: "Открыть предпросмотр",
    copyLinkBtn: "Копировать ссылку",
    linksListTitle: "Созданные ссылки",
    linksColLabel: "Подпись",
    linksColStatus: "Статус",
    linksColExpires: "Истекает",
    linksColViews: "Просмотры",
    linksColScopes: "Разделы",
    linksEmpty: "Вы ещё не создавали ссылки для родителей",
    revokeBtn: "Отозвать",
    revokeConfirmTitle: "Отозвать ссылку?",
    revokeConfirmBody: "Ссылка «{label}» мгновенно перестанет открываться (ошибка 410). Это действие нельзя отменить.",
    linkStatuses: {
      active: "active · Активна",
      revoked: "revoked · Отозвана",
      expired: "expired · Истекла"
    },
    weeklyCardTitle: "Еженедельная сводка для родителя",
    weeklyCardSub: "Готовый текст для отправки в мессенджер раз в неделю",
    changePwdTitle: "Смена пароля",
    changePwdSub: "Рекомендуем пароль от 8 символов, отличающийся от логина и даты рождения.",
    currentPwdLabel: "Текущий пароль",
    newPwdLabel: "Новый пароль (от 8 символов)",
    repeatPwdLabel: "Повторите новый пароль",
    changePwdBtn: "Обновить пароль",
    pwdTooShort: "Новый пароль должен содержать минимум 8 символов.",
    pwdMismatch: "Новый пароль и его повтор не совпадают.",
    pwdUpdated: "Пароль успешно обновлён.",
    linkRevokedToast: "Ссылка отозвана.",

    /* Smart Assistant */
    assistantTitle: "Умный помощник",
    assistantSubtitle: "Работает без внешних API-ключей — отвечает строго по вашему профилю",
    assistantWelcome: "Привет! Я помогу разобраться с пропусками, Freeze, пререквизитами, расписанием, кабинетами и статусами воркшопов. Выберите вопрос ниже или напишите свой.",
    assistantInputPlaceholder: "Спросите про пропуски, Freeze, кабинет…",
    assistantSend: "Отправить",
    assistantChips: [
      "Сколько пропусков в декабре?",
      "Почему Freeze?",
      "Какие пререквизиты?",
      "Где мой кабинет?",
      "Что означает статус «Участвовал»?",
      "Келесі воркшопым қашан?"
    ],

    /* Public Parent Page */
    parentPageTitle: "Кабинет родителя (только чтение)",
    parentReadOnlyBadge: "Только чтение",
    parentOpenAnotherBtn: "Открыть ссылку другого ребёнка",
    parentAnotherTitle: "Открыть ссылку другого ребёнка",
    parentAnotherDesc: "Вставьте полную ссылку или токен. Токен не сохраняется в localStorage этого браузера.",
    parentAnotherPlaceholder: "parent.html?token=… или /parent/…",
    parentAnotherSubmit: "Открыть",
    parentMockPreviewTitle: "Предпросмотр состояний (только в DEMO MOCK MODE)",
    parentPreviewActive: "Действующая",
    parentPreviewRevoked: "Отозвана (410)",
    parentPreviewExpired: "Истекла (410)",
    parentExpiresLabel: "Срок действия до {date}",
    parentFooterNote: "Страница только для чтения · без логинов, ID, друзей и сохранения токенов в localStorage · индексация отключена.",
    parentNoTokenTitle: "Ссылка не указана",
    parentNoTokenDesc: "Откройте полную ссылку от ученика или нажмите «Открыть ссылку другого ребёнка».",
    parentInvalidInput: "Введите корректную ссылку или токен.",

    /* Error codes */
    errors: {
      INVALID_CREDENTIALS: "Неверный логин или пароль.",
      TOO_MANY_ATTEMPTS: "Слишком много попыток входа. Подождите немного и попробуйте снова.",
      UNAUTHORIZED: "Сессия истекла или требуется вход в аккаунт.",
      PARENT_LINK_NOT_FOUND: "Родительская ссылка не найдена. Проверьте правильность адреса.",
      PARENT_LINK_REVOKED: "Эта родительская ссылка была отозвана учеником (HTTP 410).",
      PARENT_LINK_EXPIRED: "Срок действия этой родительской ссылки истёк (HTTP 410).",
      INVALID_PASSWORD: "Текущий пароль указан неверно.",
      FORBIDDEN: "Недостаточно прав для выполнения этого действия.",
      NETWORK_ERROR: "Нет соединения с сервером. Проверьте сеть или состояние API.",
      SERVER_ERROR: "Внутренняя ошибка сервера. Попробуйте позже.",
      VALIDATION_ERROR: "Проверьте корректность введённых данных."
    },

    /* Domain value localization (keep original RU readable) */
    daysMap: {
      "Пн, Чт": "Пн, Чт",
      "Вт, Пт": "Вт, Пт"
    },
    cyclesMap: {
      "Ноябрь": "Ноябрь",
      "Декабрь": "Декабрь",
      "Январь": "Январь"
    },
    stagesMap: {
      "Онбординг": "Онбординг",
      "Self-learning": "Self-learning"
    },
    skillsMap: {
      "3D-моделирование": "3D-моделирование",
      "Анимация": "Анимация",
      "Моушн-дизайн": "Моушн-дизайн",
      "Графический дизайн": "Графический дизайн",
      "Кинопроизводство": "Кинопроизводство",
      "Цифровая музыка": "Цифровая музыка",
      "Разработка игр": "Разработка игр",
      "Генеративный ИИ": "Генеративный ИИ",
      "Веб-разработка": "Веб-разработка",
      "Программирование": "Программирование",
      "Робототехника": "Робототехника"
    }
  },

  kk: {
    appName: "TUMO Astana-дағы жолым",
    brandTitle: "TUMO Astana",
    brandSub: "Senior Division",
    demoMode: "DEMO MOCK MODE",
    demoHint: "Серверсіз автономды режим (локалды тест деректері). Профильді таңдаңыз немесе логин мен құпиясөзді енгізіңіз.",
    loading: "Деректер жүктелуде…",
    todayLabel: "22.12.2026 күніне өзекті",
    copied: "Алмасу буферіне көшірілді",
    copyFailed: "Көшіру мүмкін болмады. Мәтінді қолмен белгілеңіз.",
    close: "Жабу",
    cancel: "Бас тарту",
    confirm: "Растау",
    save: "Сақтау",
    saved: "Сақталды",
    retry: "Қайталау",
    back: "Артқа",
    more: "Тағы",
    open: "Ашу",
    logout: "Шығу",
    yes: "Иә",
    no: "Жоқ",

    nav: {
      dashboard: "Басты",
      workshops: "Воркшоптар",
      attendance: "Қатысу",
      map: "Карта",
      friends: "Достар",
      parent: "Ата-анаға",
      assistant: "Көмекші"
    },
    navShort: {
      dashboard: "Басты",
      workshops: "Воркшоп",
      map: "Карта",
      friends: "Достар",
      more: "Тағы"
    },
    moreSheetTitle: "Кабинет бөлімдері",

    loginHeadline: "TUMO Astana-дағы жолың — бір ыңғайлы кабинетте",
    loginLead: "Воркшоптар, пререквизиттер, ашық қатысу пайызы, «Шар» 2–3 қабат картасы, құпиялылыққа сай достар және ата-анаға қауіпсіз сілтеме.",
    loginTag1: "2 және 3 қабат",
    loginTag2: "RU / KZ",
    loginTag3: "Құпиялылық бақылауы",
    loginTitle: "Кабинетке кіру",
    loginSubtitle: "TUMO Astana оқушысының логині мен құпиясөзін енгізіңіз.",
    usernameLabel: "Логин",
    usernamePlaceholder: "мысалы, zhasmin.utebaeva",
    passwordLabel: "Құпиясөз",
    passwordPlaceholder: "Құпиясөзді енгізіңіз",
    showPassword: "Құпиясөзді көрсету",
    hidePassword: "Құпиясөзді жасыру",
    signInBtn: "Кіру",
    signingIn: "Кіруде…",
    demoProfilesTitle: "Өзін-өзі тексеруге арналған жылдам кіру",
    demoProfileTags: {
      "TA-2018": "Active · 5 дос · 100%",
      "TA-2005": "Freeze тәуекелі (08–21.12)",
      "TA-2032": "3 Reject: ANI-12",
      "TA-2012": "Онбординг · skills: []"
    },

    dashGreeting: "Сәлем, {name}!",
    dashSub: "Оқушының жеке кабинеті · «Шар» ғимараты, EXPO",
    statusActive: "Active",
    statusFreeze: "Freeze",
    statusFreezeRisk: "Freeze тәуекелі",
    freezeRiskTitle: "Назар аударыңыз: Freeze тәуекелі",
    freezeRiskBody: "08.12–21.12 аралығында present немесе late мәртебесі бар бірде-бір сабақ тіркелмеді. Аккаунтты мұздатпас үшін коучпен байланысып, келесі сабаққа келіңіз.",
    freezeActiveTitle: "Аккаунт Freeze күйінде",
    freezeActiveBody: "Сабақтарға қайта оралу үшін коучіңізге хабарласыңыз.",
    blockedBannerTitle: "Бұғатталған белсенділік бар (3 Reject)",
    blockedBannerBody: "{code} ({title}) белсенділігі бойынша қатарынан 3 Reject және 0 Award тіркелді. Қайта тапсыру тоқтатылды — коучке хабарласыңыз.",
    goToWorkshops: "Воркшоптарды ашу",
    coachLabel: "Коуч",
    pairScheduleLabel: "Қазіргі сабақ",
    stageLabel: "Кезең",
    coachSince: "{date} бастап",
    scheduleUpdated: "{date} күніне өзекті",
    skillsTitle: "Менің 4 бағытым",
    skillsSubtitle: "TUMO жолында таңдалған бағыттар",
    onboardingTitle: "«Онбординг» кезеңі: Path-қа дейінгі жол",
    onboardingSubtitle: "Сіз әлі бағыттарды сынап жатырсыз — таңдалған skills тізімі бос.",
    onboardingProgressText: "Өтілген бағдарлық белсенділіктер: {done} / {target}",
    onboardingNote: "Онбординг аяқталған соң 11 бағыттың ішінен 4 тұрақты бағытты таңдап, Path кезеңіне өтесіз.",
    attendanceCardTitle: "Қатысу пайызы",
    attendanceCardSub: "Қалыпты оқу шегі — 70%",
    thresholdLabel: "70% шегі",
    decAbsencesLabel: "Желтоқсандағы жіберілген сабақ",
    decAbsencesHint: "01.12–21.12 аралығы",
    belowThreshold: "70%-дан төмен — толықтыру қажет",
    aboveThreshold: "70% шегінен жоғары",
    currentWorkshopLabel: "Қазіргі воркшоп",
    nextWorkshopLabel: "Келесі воркшоп",
    noCurrentWorkshop: "Қазір белсенді воркшоп жоқ",
    noNextWorkshop: "Келесі воркшоп әлі белгіленбеген",
    prereqSummaryTitle: "Пререквизиттер барысы",
    prereqSummarySub: "Міндетті Level I / Level II тармақтары",
    prereqDoneCount: "{done} / {total} тапсырылды",
    prereqOptionalHint: "Orientation және бонустық тармақтар жазылуға міндетті емес.",
    copyWeeklyBtn: "Апталық есепті көшіру",
    quickActionsTitle: "Жылдам өту",
    quickAttendanceDesc: "Есептеу формуласы, Freeze терезесі және тарих",
    quickParentDesc: "Құпиясөзсіз бір реттік сілтеме және есеп",
    quickAssistantDesc: "API кілтсіз профиліңіз бойынша жауаптар",

    workshopsTitle: "Воркшоптар мен пререквизиттер",
    workshopsSubtitle: "Қазіргі, келесі воркшопым, циклдер тарихы және міндетті тапсырмалар",
    wsCurrentTitle: "Қазіргі воркшоп",
    wsNextTitle: "Келесі воркшопым",
    wsHistoryTitle: "Жазылулар тарихы",
    wsLegendTitle: "Барлық 6 мәртебенің түсіндірмесі",
    wsLegendSub: "«Аяқталды» және «Қатысты» мәртебелерін ажырату маңызды",
    wsColTitle: "Воркшоп",
    wsColCycle: "Цикл",
    wsColRoom: "Кабинет",
    wsColDates: "Күндері",
    wsColStatus: "Мәртебе",
    wsLeaderLabel: "Workshop leader",
    wsFloorRoom: "{floor}-қабат · каб. {room}",
    showOnMap: "Картадан ашу",
    showPrerequisites: "Пререквизиттер",
    emptyHistory: "Воркшоптарға жазылулар әлі жоқ",
    emptyHistoryDesc: "«Онбординг» кезеңінде алдымен танысу белсенділіктері өтіледі.",
    prereqTitle: "Міндетті пререквизиттер тізімі",
    prereqSubtitle: "Level 1 воркшопына Level I, Level 2 воркшопына Level II белсенділіктері қажет.",
    prereqOptionalBanner: "Маңызды: Orientation және Bonus тармақтары пайдалы, бірақ воркшопқа жазылу үшін МІНДЕТТІ ЕМЕС.",
    prereqFilterAll: "Барлығы",
    prereqFilterBlocked: "Бұғатталған",
    prereqFilterAward: "Тапсырылған",
    prereqFilterTodo: "Қалған",
    prereqEmpty: "Таңдалған сүзгі бойынша белсенділік жоқ",
    prereqRequiredTag: "Міндетті: {level}",
    prereqAward: "Award (есептелді)",
    prereqPending: "Pending (тексерілуде)",
    prereqReject: "Reject ({n})",
    prereqNotStarted: "Тапсырылмаған",
    prereqBlockedBadge: "Бұғатталған белсенділік",
    blockedCardTitle: "Бұғатталған белсенділік",
    blockedCardAdvice: "3 Reject және 0 Award тіркелді. Ескертулерді талқылау және ашу үшін коучқа хабарласыңыз: {coach}.",
    attemptsCount: "Әрекеттер саны: {n}",
    wlFeedbackLabel: "Workshop leader пікірі",
    latestAttempt: "Соңғы әрекет: {date}",

    wsStatuses: {
      Complete: {
        label: "Аяқталды",
        desc: "Воркшоп толық аяқталды: қатысу да, қорытынды жұмыс та есептелді."
      },
      Participated: {
        label: "Қатысты",
        desc: "Бұл сәтсіздік ЕМЕС: сіз воркшоп сабақтарына қатыстыңыз, бірақ қорытынды жобаны не талаптардың бір бөлігін «Аяқталды» деңгейіне дейін жаппадыңыз. Коучпен ақылдасыңыз."
      },
      Incomplete: {
        label: "Аяқталмаған",
        desc: "Воркшоп аяқталмады (көп сабақ жіберілген немесе негізгі тапсырмалар орындалмаған)."
      },
      Withdrawn: {
        label: "Тіркелуден шықты",
        desc: "Воркшоп аяқталмай тұрып тіркелуден шықтыңыз."
      },
      Ongoing: {
        label: "Өтіп жатыр",
        desc: "Дәл қазір өтіп жатқан воркшоп."
      },
      Subscribed: {
        label: "Жазылған",
        desc: "Сіз тіркелген келесі воркшоп (алдағы цикл)."
      }
    },

    attTitle: "Қатысу пайызы",
    attSubtitle: "Коуч дерегімен сәйкес келетін ашық есептеу",
    attFormulaTitle: "Қатысу пайызы қалай есептеледі",
    attFormulaText: "(present + late) / (барлық сабақ − excused) × 100",
    attFormulaNote: "Бүтін санға дейін дөңгелектеледі. Себепті жіберілген сабақтар (excused) пайызды түсірмейді. Кешігу (late) қатысу ретінде саналады.",
    attFormulaLive: "Қазір: ({present} + {late}) / ({total} − {excused}) × 100 = {pct}%",
    attPresent: "Present (қатысты)",
    attLate: "Late (кешікті)",
    attAbsent: "Absent (жіберді)",
    attExcused: "Excused (себепті)",
    attFreezeWindowTitle: "Freeze тексеру терезесі: 08.12–21.12.2026",
    attFreezeWindowOk: "Осы аралықта present/late белгілері бар: {n}. Мәртебе қауіпсіз.",
    attFreezeWindowRisk: "Осы аралықта 0 present/late — Freeze тәуекелі іске қосылды.",
    attDecAbsencesTitle: "2026 жылғы желтоқсандағы жіберілген сабақтар",
    attDecNone: "Желтоқсанда жіберілген сабақ жоқ — тамаша!",
    attFilterAll: "Барлық жазба",
    attFilterDec: "Тек желтоқсан",
    attColDate: "Күні",
    attColKind: "Сабақ түрі",
    attColStatus: "Мәртебе",
    attColNote: "Түсініктеме",
    attEmpty: "Таңдалған сүзгі бойынша жазба жоқ",
    attKinds: {
      workshop: "Воркшоп",
      sl: "Self-learning",
      onboarding: "Онбординг"
    },
    attStatusLabels: {
      present: "present · Қатысты",
      late: "late · Кешікті",
      absent: "absent · Жоқ",
      excused: "excused · Себепті"
    },

    mapTitle: "Кесте және орталық картасы",
    mapSubtitle: "«Шар» ғимараты, EXPO · 2 және 3 қабаттың интерактивті картасы",
    floor2: "2-қабат",
    floor3: "3-қабат",
    scheduleListTitle: "Апталық кестем",
    scheduleFreshNote: "{date} күніне өзекті. Қазіргі сабақ: {days}, {time}.",
    mapLegendWs: "Workshop room (күлгін белгі)",
    mapLegendSl: "SL аймағы (лайм белгі)",
    mapLegendSelected: "Таңдалған бөлме",
    mapHint: "Картадағы кабинетті немесе кестедегі «Картада көрсету» батырмасын басыңыз.",
    roomSelectedTitle: "Таңдалған бөлме",
    roomKindWs: "Workshop room",
    roomKindSl: "Өздігінен оқу аймағы",
    roomKindCafe: "Кафе",
    roomFloorLabel: "{floor}-қабат",
    howToGetLabel: "Қалай баруға болады",
    slFreeSeatingNote: "Еркін отыру: бекітілген орындар жоқ. SL аймағында кез келген бос үстелге отыруға болады.",
    roomNoSelection: "Бағытты көру үшін картадағы кабинетті таңдаңыз.",
    roomSessionHere: "Мұндағы сабақ: {title}",

    friendsTitle: "Достар және құпиялылық",
    friendsSubtitle: "Тек расталған достар, сабақ күндері және толық көріну бақылауы",
    friendsPrivacyNote: "Біз ешкімнің қатысу пайызын, жіберілген сабақтарын және Freeze мәртебесін достарға КӨРСЕТПЕЙМІЗ.",
    friendsAcceptedTitle: "Достарым ({n})",
    friendsAcceptedEmpty: "Қабылданған достар әлі жоқ",
    sameDayBadge: "Бір күнде",
    friendsIncomingTitle: "Келген өтінімдер ({n})",
    friendsOutgoingTitle: "Жіберілген өтінімдер ({n})",
    friendsBlockedTitle: "Бұғатталғандар ({n})",
    friendsIncomingEmpty: "Жаңа келген өтінімдер жоқ",
    friendsOutgoingEmpty: "Күтудегі жіберілген өтінім жоқ",
    friendsBlockedEmpty: "Бұғаттау тізімі бос",
    acceptBtn: "Қабылдау",
    declineBtn: "Қабылдамау",
    blockBtn: "Бұғаттау",
    unblockBtn: "Бұғаттан шығару",
    privacySettingsTitle: "Құпиялылық баптаулары",
    hideFromStrangersLabel: "Бөгде адамдардан жасыру",
    hideFromStrangersDesc: "Достар тізімінде жоқ оқушылар профиліңізді көрмейді.",
    hideAbsencesLabel: "Жіберілген сабақтарды достардан жасыру",
    hideAbsencesDesc: "Достарыңыз қатысу пайызыңызды, жіберулеріңізді және Freeze тәуекелін көрмейді.",
    pendingSince: "{date} өтінім",
    sentSince: "{date} жіберілді",
    blockConfirmTitle: "Пайдаланушыны бұғаттау керек пе?",
    blockConfirmBody: "{name} сізге өтінім жібере алмайды және профиліңізді көрмейді.",
    actionAccepted: "Өтінім қабылданды",
    actionDeclined: "Өтінім қабылданбады",
    actionBlocked: "Пайдаланушы бұғатталды",
    actionUnblocked: "Бұғаттан шығарылды",

    parentTitle: "Ата-анаға сілтеме және қауіпсіздік",
    parentSubtitle: "Құпиясөзді бермей-ақ тек оқуға арналған сілтемелер",
    createLinkTitle: "Ата-анаға сілтеме жасау",
    createLinkSubtitle: "Мерзімін және көрсеткіңіз келетін бөлімдерді ғана таңдаңыз.",
    linkLabelField: "Сілтеме атауы",
    linkLabelPlaceholder: "Мысалы, Анама",
    linkExpiryField: "Жарамдылық мерзімі",
    expiryDays: "{n} күн",
    scopesLabel: "Қай бөлімдер ашылсын",
    scopes: {
      summary: "Жалпы есеп және мәртебе",
      attendance: "Қатысу пайызы және жіберулер",
      workshops: "Воркшоптар мен тарих",
      prerequisites: "Пререквизиттер және пікірлер",
      coach: "Коуч және сабақ күндері",
      schedule: "Апталық кесте"
    },
    createLinkBtn: "Сілтеме жасау",
    selectAtLeastOneScope: "Кемінде бір бөлімді таңдаңыз.",
    enterLinkLabel: "Сілтемеге түсінікті атау беріңіз.",
    onceModalTitle: "Сілтеме жасалды — қазір сақтап алыңыз",
    onceModalWarn: "Назар аударыңыз: толық сілтеме ТЕК БІР РЕТ көрсетіледі. Бұл терезе жабылған соң оны қайта көру мүмкін болмайды.",
    openPreviewBtn: "Алдын ала қарау",
    copyLinkBtn: "Сілтемені көшіру",
    linksListTitle: "Жасалған сілтемелер",
    linksColLabel: "Атауы",
    linksColStatus: "Мәртебе",
    linksColExpires: "Мерзімі",
    linksColViews: "Қаралым",
    linksColScopes: "Бөлімдер",
    linksEmpty: "Ата-анаға сілтемелер әлі жасалмаған",
    revokeBtn: "Қайтарып алу",
    revokeConfirmTitle: "Сілтемені қайтарып алу керек пе?",
    revokeConfirmBody: "«{label}» сілтемесі бірден жабылады (410 қатесі). Бұл әрекетті қайтару мүмкін емес.",
    linkStatuses: {
      active: "active · Белсенді",
      revoked: "revoked · Қайтарылған",
      expired: "expired · Мерзімі өткен"
    },
    weeklyCardTitle: "Ата-анаға арналған апталық есеп",
    weeklyCardSub: "Аптасына бір рет мессенджерге жіберуге дайын мәтін",
    changePwdTitle: "Құпиясөзді ауыстыру",
    changePwdSub: "Логиннен бөлек, кемінде 8 таңбалы құпиясөз қолданыңыз.",
    currentPwdLabel: "Қазіргі құпиясөз",
    newPwdLabel: "Жаңа құпиясөз (8+ таңба)",
    repeatPwdLabel: "Жаңа құпиясөзді қайталаңыз",
    changePwdBtn: "Құпиясөзді жаңарту",
    pwdTooShort: "Жаңа құпиясөз кемінде 8 таңба болуы керек.",
    pwdMismatch: "Жаңа құпиясөздер сәйкес келмейді.",
    pwdUpdated: "Құпиясөз сәтті жаңартылды.",
    linkRevokedToast: "Сілтеме қайтарып алынды.",

    assistantTitle: "Ақылды көмекші",
    assistantSubtitle: "API кілтсіз жұмыс істейді — тек профиліңіздің дерегімен жауап береді",
    assistantWelcome: "Сәлем! Жіберілген сабақтар, Freeze, пререквизиттер, кесте, кабинеттер және воркшоп мәртебелері туралы сұрай аласыз. Төмендегі сұрақты таңдаңыз немесе өзіңіз жазыңыз.",
    assistantInputPlaceholder: "Қатысу, Freeze, кабинет туралы сұраңыз…",
    assistantSend: "Жіберу",
    assistantChips: [
      "Желтоқсанда қанша сабақ жібердім?",
      "Неге Freeze тәуекелі?",
      "Қандай пререквизиттер керек?",
      "Кабинетім қайда?",
      "«Қатысты» мәртебесі нені білдіреді?",
      "Келесі воркшопым қашан?"
    ],

    parentPageTitle: "Ата-ана кабинеті (тек оқу)",
    parentReadOnlyBadge: "Тек оқу",
    parentOpenAnotherBtn: "Басқа баланың сілтемесін ашу",
    parentAnotherTitle: "Басқа баланың сілтемесін ашу",
    parentAnotherDesc: "Толық сілтемені немесе токенді қойыңыз. Токен localStorage-де сақталмайды.",
    parentAnotherPlaceholder: "parent.html?token=… немесе /parent/…",
    parentAnotherSubmit: "Ашу",
    parentMockPreviewTitle: "Күйлерді алдын ала қарау (тек DEMO MOCK MODE)",
    parentPreviewActive: "Белсенді",
    parentPreviewRevoked: "Қайтарылған (410)",
    parentPreviewExpired: "Мерзімі өткен (410)",
    parentExpiresLabel: "Жарамдылық мерзімі: {date}",
    parentFooterNote: "Тек оқуға арналған бет · логин, ID, достар жоқ · токен localStorage-де сақталмайды.",
    parentNoTokenTitle: "Сілтеме көрсетілмеген",
    parentNoTokenDesc: "Оқушы жіберген толық сілтемені ашыңыз немесе «Басқа баланың сілтемесін ашу» батырмасын басыңыз.",
    parentInvalidInput: "Дұрыс сілтемені немесе токенді енгізіңіз.",

    errors: {
      INVALID_CREDENTIALS: "Логин немесе құпиясөз қате.",
      TOO_MANY_ATTEMPTS: "Тым көп кіру әрекеті. Сәл күтіп, қайталап көріңіз.",
      UNAUTHORIZED: "Сессия аяқталды немесе аккаунтқа кіру қажет.",
      PARENT_LINK_NOT_FOUND: "Ата-анаға сілтеме табылмады. Мекенжайды тексеріңіз.",
      PARENT_LINK_REVOKED: "Бұл ата-анаға сілтеме оқушы тарапынан қайтарып алынған (HTTP 410).",
      PARENT_LINK_EXPIRED: "Бұл ата-анаға сілтеменің мерзімі аяқталған (HTTP 410).",
      INVALID_PASSWORD: "Қазіргі құпиясөз қате енгізілді.",
      FORBIDDEN: "Бұл әрекетті орындауға құқық жеткіліксіз.",
      NETWORK_ERROR: "Сервермен байланыс жоқ. Желіні немесе API күйін тексеріңіз.",
      SERVER_ERROR: "Сервердің ішкі қатесі. Кейінірек қайталап көріңіз.",
      VALIDATION_ERROR: "Енгізілген деректерді тексеріңіз."
    },

    daysMap: {
      "Пн, Чт": "Дс, Бс",
      "Вт, Пт": "Сс, Жм"
    },
    cyclesMap: {
      "Ноябрь": "Қараша",
      "Декабрь": "Желтоқсан",
      "Январь": "Қаңтар"
    },
    stagesMap: {
      "Онбординг": "Онбординг",
      "Self-learning": "Self-learning"
    },
    skillsMap: {
      "3D-моделирование": "3D-модельдеу",
      "Анимация": "Анимация",
      "Моушн-дизайн": "Моушн-дизайн",
      "Графический дизайн": "Графикалық дизайн",
      "Кинопроизводство": "Киноөндіріс",
      "Цифровая музыка": "Цифрлық музыка",
      "Разработка игр": "Ойын әзірлеу",
      "Генеративный ИИ": "Генеративті ЖИ",
      "Веб-разработка": "Веб-әзірлеу",
      "Программирование": "Бағдарламалау",
      "Робототехника": "Робототехника"
    }
  }
};

let currentLang = "ru";

export function loadSavedLang() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "kk" || saved === "ru") {
      currentLang = saved;
    }
  } catch {
    currentLang = "ru";
  }
  applyDocumentLang(currentLang);
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const normalized = lang === "kk" ? "kk" : "ru";
  currentLang = normalized;
  try {
    window.localStorage.setItem(LANG_KEY, normalized);
  } catch {
    /* ignore storage restrictions */
  }
  applyDocumentLang(normalized);
  return normalized;
}

function applyDocumentLang(lang) {
  document.documentElement.lang = lang === "kk" ? "kk" : "ru";
}

function lookupPath(obj, path) {
  const parts = path.split(".");
  let cur = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object" || !(part in cur)) {
      return undefined;
    }
    cur = cur[part];
  }
  return cur;
}

export function t(key, vars = null) {
  let val = lookupPath(DICT[currentLang], key);
  if (val === undefined) {
    val = lookupPath(DICT.ru, key);
  }
  if (typeof val !== "string") {
    return key;
  }
  if (vars && typeof vars === "object") {
    return val.replace(/\{(\w+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );
  }
  return val;
}

export function tList(key) {
  const val = lookupPath(DICT[currentLang], key) ?? lookupPath(DICT.ru, key);
  return Array.isArray(val) ? val : [];
}

export function tObj(key) {
  const val = lookupPath(DICT[currentLang], key) ?? lookupPath(DICT.ru, key);
  return val && typeof val === "object" ? val : {};
}

export function translateError(errorCode, fallbackMessage) {
  const map = tObj("errors");
  if (errorCode && Object.prototype.hasOwnProperty.call(map, errorCode)) {
    return map[errorCode];
  }
  return fallbackMessage || map.SERVER_ERROR;
}

export function localizeSkill(skillRu) {
  const map = tObj("skillsMap");
  return map[skillRu] || skillRu;
}

export function localizeDays(daysRu) {
  const map = tObj("daysMap");
  return map[daysRu] || daysRu;
}

export function localizeCycle(cycleRu) {
  const map = tObj("cyclesMap");
  return map[cycleRu] || cycleRu;
}

export function localizeStage(stageRu) {
  const map = tObj("stagesMap");
  return map[stageRu] || stageRu;
}

export function workshopStatusInfo(status) {
  const all = tObj("wsStatuses");
  const info = all[status];
  return info
    ? { ...info, title: String(status) }
    : { label: String(status || ""), desc: "", title: "" };
}

export function formatShortDate(iso) {
  if (!iso || typeof iso !== "string") return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${m[3]}.${m[2]}.${m[1]}`;
}
