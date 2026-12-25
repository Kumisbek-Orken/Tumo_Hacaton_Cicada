/* API client matching the FastAPI contract exactly.
 * CRITICAL: When APP_CONFIG.USE_MOCK === false, errors NEVER fall back to mock data.
 * All fetch requests send credentials: "same-origin".
 * Zero passwords/tokens logged to console or stored in localStorage.
 */

import { APP_CONFIG, resolveApiUrl } from "./config.js";
import {
  ALL_SCOPES,
  FREEZE_WINDOW,
  MOCK_DEMO_ACCOUNTS,
  MOCK_FRIEND_DIRECTORY,
  MOCK_PROFILES,
  MOCK_ROOMS,
  MOCK_TODAY
} from "./mock_data.js";
import { formatShortDate, localizeDays, localizeStage, t } from "./i18n.js";

export class ApiError extends Error {
  constructor(status, errorCode, message) {
    super(message || errorCode || "API_ERROR");
    this.name = "ApiError";
    this.status = status;
    this.error_code = errorCode || "SERVER_ERROR";
  }
}

function defaultErrorCodeForStatus(status) {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "PARENT_LINK_NOT_FOUND";
  if (status === 429) return "TOO_MANY_ATTEMPTS";
  if (status >= 400 && status < 500) return "VALIDATION_ERROR";
  return "SERVER_ERROR";
}

async function fetchJson(path, options = {}) {
  const url = resolveApiUrl(path);
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: "same-origin",
      headers
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  } else {
    try {
      const txt = await response.text();
      if (txt) payload = { message: txt.slice(0, 200) };
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const code =
      (payload && (payload.error_code || payload.code)) ||
      (payload && payload.detail && typeof payload.detail === "object" && payload.detail.error_code) ||
      defaultErrorCodeForStatus(response.status);
    const msg =
      (payload && typeof payload.detail === "string" && payload.detail) ||
      (payload && payload.detail && typeof payload.detail === "object" && payload.detail.message) ||
      (payload && payload.message) ||
      code;
    throw new ApiError(response.status, code, msg);
  }

  return payload;
}

/* =========================================================
 * IN-MEMORY MOCK STATE (ONLY USED WHEN USE_MOCK === true)
 * ========================================================= */
let mockActiveLearnerId = null;
let mockFailedAttempts = 0;
let mockLockUntil = 0;
let mockLinkSeq = 400;
const mockCustomPasswords = new Map();
const mockProfilesState = new Map();

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getMockProfile(learnerId = mockActiveLearnerId) {
  if (!learnerId || !MOCK_PROFILES[learnerId]) return null;
  if (!mockProfilesState.has(learnerId)) {
    mockProfilesState.set(learnerId, clone(MOCK_PROFILES[learnerId]));
  }
  return mockProfilesState.get(learnerId);
}

function requireMockProfile() {
  const p = getMockProfile();
  if (!p) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }
  return p;
}

function computeAttendanceSummary(profile) {
  const counts = { present: 0, late: 0, absent: 0, excused: 0 };
  let decAbsences = 0;
  let freezeWindowPresentOrLate = 0;
  const decAbsenceDates = [];

  for (const row of profile.attendance) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    if (row.date.startsWith("2026-12") && row.status === "absent") {
      decAbsences += 1;
      decAbsenceDates.push(row.date);
    }
    if (
      row.date >= FREEZE_WINDOW.start &&
      row.date <= FREEZE_WINDOW.end &&
      (row.status === "present" || row.status === "late")
    ) {
      freezeWindowPresentOrLate += 1;
    }
  }

  const total = profile.attendance.length;
  const denom = Math.max(0, total - counts.excused);
  const pct = denom > 0 ? Math.round(((counts.present + counts.late) / denom) * 100) : 0;
  const freezeRisk = profile.status === "Freeze" || freezeWindowPresentOrLate === 0;

  return {
    total,
    present: counts.present,
    late: counts.late,
    absent: counts.absent,
    excused: counts.excused,
    denom,
    percentage: pct,
    threshold: 70,
    below_threshold: pct < 70,
    dec_absences: decAbsences,
    dec_absence_dates: decAbsenceDates,
    freeze_window_present_or_late: freezeWindowPresentOrLate,
    freeze_risk: freezeRisk
  };
}

function computeSchedule(profile) {
  const current = profile.subscriptions.find((s) => s.status === "Ongoing") || null;
  const next = profile.subscriptions.find((s) => s.status === "Subscribed") || null;
  const entries = [];

  if (current) {
    entries.push({
      id: `ws-${current.workshop_id}`,
      type: "workshop",
      status: "Ongoing",
      title: current.title,
      skill: current.skill,
      days: current.days,
      time: current.time,
      room: current.room,
      floor: current.floor,
      leader: current.workshop_leader,
      cycle: current.cycle,
      dates: `${formatShortDate(current.start_date)} – ${formatShortDate(current.end_date)}`,
      note_ru: "Текущий воркшоп — проходит в своём Workshop room.",
      note_kk: "Қазіргі воркшоп — өз Workshop room кабинетінде өтеді."
    });
  } else {
    const slRoom = profile.stage === "Онбординг" ? "SL2" : "SL";
    const slFloor = profile.stage === "Онбординг" ? 2 : 3;
    entries.push({
      id: `sl-${profile.learner_id}`,
      type: "sl",
      status: "Active",
      title: profile.stage === "Онбординг" ? "Onboarding · Self-learning" : "Self-learning",
      skill: profile.stage,
      days: profile.pair_days,
      time: profile.pair_time,
      room: slRoom,
      floor: slFloor,
      leader: profile.learning_coach,
      cycle: "Декабрь",
      dates: "",
      note_ru: "Свободная рассадка: закреплённых мест нет.",
      note_kk: "Еркін отыру: бекітілген орындар жоқ."
    });
  }

  if (next) {
    entries.push({
      id: `next-${next.workshop_id}`,
      type: "workshop",
      status: "Subscribed",
      title: next.title,
      skill: next.skill,
      days: next.days,
      time: next.time,
      room: next.room,
      floor: next.floor,
      leader: next.workshop_leader,
      cycle: next.cycle,
      dates: `${formatShortDate(next.start_date)} – ${formatShortDate(next.end_date)}`,
      note_ru: "Следующий цикл — старт 11.01.2027.",
      note_kk: "Келесі цикл — 11.01.2027 басталады."
    });
  }

  /* Also offer SL zone reference for independent work */
  if (current) {
    entries.push({
      id: "sl-zone-main",
      type: "sl",
      status: "SL",
      title: "Self-learning (SL)",
      skill: "Self-learning",
      days: profile.pair_days,
      time: profile.pair_time,
      room: "SL",
      floor: 3,
      leader: profile.learning_coach,
      cycle: "Декабрь",
      dates: "",
      note_ru: "Вне воркшопа самообучение проходит в зоне SL (свободная рассадка).",
      note_kk: "Воркшоптан тыс өздігінен оқу SL аймағында өтеді (еркін отыру)."
    });
  }

  return {
    updated_at: MOCK_TODAY,
    pair_days: profile.pair_days,
    pair_time: profile.pair_time,
    coach: profile.learning_coach,
    coach_assigned_date: profile.coach_assigned_date,
    entries,
    sl_note: "В зоне SL закреплённых мест нет — садитесь за любой свободный стол."
  };
}

function computeBlockedActivities(profile) {
  return profile.prerequisites
    .filter((p) => p.state === "blocked" || (p.reject_count >= 3 && p.state !== "award"))
    .map((p) => ({ ...p, contact_coach: true }));
}

function computePrereqSummary(profile) {
  const total = profile.prerequisites.length;
  const done = profile.prerequisites.filter((p) => p.state === "award").length;
  const blocked = computeBlockedActivities(profile).length;
  return { total, done, remaining: Math.max(0, total - done), blocked };
}

function buildWeeklySummary(profile, lang = "ru") {
  const att = computeAttendanceSummary(profile);
  const current = profile.subscriptions.find((s) => s.status === "Ongoing") || null;
  const next = profile.subscriptions.find((s) => s.status === "Subscribed") || null;
  const prereq = computePrereqSummary(profile);
  const blocked = computeBlockedActivities(profile);
  const fullName = `${profile.first_name} ${profile.last_name}`;

  if (lang === "kk") {
    const lines = [
      `TUMO Astana · Апталық есеп (${formatShortDate(MOCK_TODAY)})`,
      `Оқушы: ${fullName} · Кезең: ${localizeStage(profile.stage)}`,
      `Мәртебе: ${profile.status}${att.freeze_risk ? " (Freeze тәуекелі!)" : ""}`,
      `Коуч: ${profile.learning_coach} · Сабақ: ${localizeDays(profile.pair_days)}, ${profile.pair_time}`,
      `Қатысу пайызы: ${att.percentage}% (present: ${att.present}, late: ${att.late}, absent: ${att.absent}, excused: ${att.excused})`,
      `Желтоқсандағы жіберілген сабақ: ${att.dec_absences}`,
      current ? `Қазіргі воркшоп: ${current.title} (${current.floor}-қабат, каб. ${current.room})` : "Қазіргі воркшоп: жоқ",
      next ? `Келесі воркшопым: ${next.title} (${formatShortDate(next.start_date)} бастап, каб. ${next.room})` : "Келесі воркшопым: белгіленбеген",
      profile.onboarding
        ? `Онбординг барысы: ${profile.onboarding.completed_orientation} / ${profile.onboarding.target_orientation} (Path-қа дейін)`
        : `Пререквизиттер: ${prereq.done} / ${prereq.total} тапсырылды`
    ];
    if (blocked.length) {
      lines.push(`Бұғатталған белсенділік: ${blocked.map((b) => b.activity_id).join(", ")} — коучке хабарласыңыз.`);
    }
    return {
      lang: "kk",
      period: "15.12.2026 – 21.12.2026",
      generated_at: MOCK_TODAY,
      text: lines.join("\n")
    };
  }

  const lines = [
    `TUMO Astana · Недельная сводка (${formatShortDate(MOCK_TODAY)})`,
    `Ученик: ${fullName} · Этап: ${profile.stage}`,
    `Статус: ${profile.status}${att.freeze_risk ? " (риск Freeze!)" : ""}`,
    `Коуч: ${profile.learning_coach} · Пара: ${profile.pair_days}, ${profile.pair_time}`,
    `Посещаемость: ${att.percentage}% (present: ${att.present}, late: ${att.late}, absent: ${att.absent}, excused: ${att.excused})`,
    `Пропусков в декабре: ${att.dec_absences}`,
    current ? `Текущий воркшоп: ${current.title} (${current.floor} этаж, каб. ${current.room})` : "Текущий воркшоп: нет",
    next ? `Следующий воркшоп: ${next.title} (с ${formatShortDate(next.start_date)}, каб. ${next.room})` : "Следующий воркшоп: не назначен",
    profile.onboarding
      ? `Онбординг до Path: ${profile.onboarding.completed_orientation} из ${profile.onboarding.target_orientation} orientation-активностей`
      : `Пререквизиты: ${prereq.done} из ${prereq.total} сдано`
  ];
  if (blocked.length) {
    lines.push(`Заблокировано (3 Reject): ${blocked.map((b) => b.activity_id).join(", ")} — обратитесь к коучу.`);
  }
  return {
    lang: "ru",
    period: "15.12.2026 – 21.12.2026",
    generated_at: MOCK_TODAY,
    text: lines.join("\n")
  };
}

function buildPublicParentPayload(profile, meta) {
  const scopes = Array.isArray(meta.scopes) ? meta.scopes : [];
  const has = (s) => scopes.includes(s);
  const att = computeAttendanceSummary(profile);
  const blocked = computeBlockedActivities(profile);
  const current = profile.subscriptions.find((s) => s.status === "Ongoing") || null;
  const next = profile.subscriptions.find((s) => s.status === "Subscribed") || null;

  /* STRICT read-only allowlist: NO username, NO learner_id, NO friends, NO edit actions */
  const data = {
    label: meta.label || "Для родителей",
    expires_at: meta.expires_at,
    scopes,
    learner_display_name: `${profile.first_name} ${profile.last_name}`,
    stage: profile.stage,
    updated_at: MOCK_TODAY
  };

  if (has("summary")) {
    data.summary = {
      status: profile.status,
      freeze_risk: att.freeze_risk,
      skills: clone(profile.skills),
      onboarding: profile.onboarding ? clone(profile.onboarding) : null,
      attendance_percentage: att.percentage,
      dec_absences: att.dec_absences,
      blocked_count: blocked.length
    };
  }
  if (has("attendance")) {
    data.attendance = {
      summary: att,
      freeze_window: FREEZE_WINDOW,
      records: clone(profile.attendance.slice(-8).reverse())
    };
  }
  if (has("workshops")) {
    data.workshops = {
      current: current ? clone(current) : null,
      next: next ? clone(next) : null,
      history: clone(profile.subscriptions)
    };
  }
  if (has("prerequisites")) {
    data.prerequisites = {
      summary: computePrereqSummary(profile),
      blocked: blocked.map((b) => ({
        activity_id: b.activity_id,
        title: b.title,
        skill: b.skill,
        branch: b.branch,
        reject_count: b.reject_count,
        wl_feedback: b.wl_feedback,
        contact_coach: true
      })),
      items: clone(profile.prerequisites)
    };
  }
  if (has("coach")) {
    data.coach = {
      name: profile.learning_coach,
      assigned_date: profile.coach_assigned_date,
      pair_days: profile.pair_days,
      pair_time: profile.pair_time
    };
  }
  if (has("schedule")) {
    data.schedule = computeSchedule(profile);
  }
  return data;
}

/* Base64url helpers for self-contained mock parent link tokens (zero localStorage!) */
function encodeMockToken(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `mk_${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

function decodeMockToken(token) {
  if (typeof token !== "string" || !token.startsWith("mk_")) return null;
  try {
    const raw = token.slice(3).replace(/-/g, "+").replace(/_/g, "/");
    const pad = raw.length % 4 ? "=".repeat(4 - (raw.length % 4)) : "";
    const bin = atob(raw + pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object") return null;
    if (!MOCK_PROFILES[parsed.l]) return null;
    return parsed;
  } catch {
    return null;
  }
}

function mockAssistantAnswer(profile, rawQuestion, lang) {
  const q = String(rawQuestion || "").toLowerCase();
  const att = computeAttendanceSummary(profile);
  const blocked = computeBlockedActivities(profile);
  const current = profile.subscriptions.find((s) => s.status === "Ongoing") || null;
  const next = profile.subscriptions.find((s) => s.status === "Subscribed") || null;
  const prereq = computePrereqSummary(profile);
  const isKk = lang === "kk" || /[әғқңөұүһі]/i.test(q);

  if (/(декабр|пропуск|absent|желтоқсан|жібер)/.test(q)) {
    return {
      intent: "attendance_december",
      answer: isKk
        ? `Желтоқсандағы жіберілген сабақтар саны: ${att.dec_absences}.\nЖалпы қатысу пайызы: ${att.percentage}% (${att.present} present + ${att.late} late) / (${att.total} − ${att.excused} excused).${att.dec_absence_dates.length ? `\nКүндері: ${att.dec_absence_dates.map(formatShortDate).join(", ")}.` : "\nЖелтоқсанда өткен сабақтардың бәріне қатыстыңыз!"}`
        : `Пропусков в декабре (01.12–21.12): ${att.dec_absences}.\nОбщая посещаемость: ${att.percentage}% — (${att.present} present + ${att.late} late) / (${att.total} − ${att.excused} excused).${att.dec_absence_dates.length ? `\nДаты пропусков: ${att.dec_absence_dates.map(formatShortDate).join(", ")}.` : "\nВ декабре пропусков нет!"}`,
      sources: ["attendance"]
    };
  }

  if (/(freeze|замороз|неге|риск|тәуекел)/.test(q)) {
    return {
      intent: "freeze",
      answer: isKk
        ? att.freeze_risk
          ? `Freeze тәуекелі іске қосылды: 08.12–21.12 аралығында бірде-бір present немесе late сабақ тіркелмеді (желтоқсанда ${att.dec_absences} absent). Коучіңіз ${profile.learning_coach} пен дереу хабарласыңыз.`
          : `Сізде Freeze тәуекелі жоқ: 08.12–21.12 терезесінде ${att.freeze_window_present_or_late} present/late белгісі бар. Мәртебеңіз: ${profile.status}.`
        : att.freeze_risk
          ? `Сработал риск Freeze: в окне 08.12–21.12 нет ни одного занятия со статусом present или late. Чтобы не получить Freeze, свяжитесь с коучем (${profile.learning_coach}) и посетите ближайшую пару.`
          : `У вас нет риска Freeze: в окне проверки 08.12–21.12 зафиксировано ${att.freeze_window_present_or_late} отметок present/late. Текущий статус: ${profile.status}.`,
      sources: ["attendance", "dashboard"]
    };
  }

  if (/(пререквиз|reject|бұғат|заблок|сдат|активн|тапсыр)/.test(q)) {
    if (profile.onboarding) {
      return {
        intent: "onboarding",
        answer: isKk
          ? `Сіз «Онбординг» кезеңіндесіз: өтілген orientation белсенділіктері ${profile.onboarding.completed_orientation} / ${profile.onboarding.target_orientation}. Path-қа өту үшін 4 бағытты таңдау керек (қазір skills бос).`
          : `Вы на этапе «Онбординг»: выполнено ${profile.onboarding.completed_orientation} из ${profile.onboarding.target_orientation} orientation-активностей. После завершения вы выберете 4 направления для Path (сейчас skills пуст).`,
        sources: ["onboarding"]
      };
    }
    const blockedLine = blocked.length
      ? isKk
        ? `\nБұғатталған белсенділік: ${blocked.map((b) => `${b.activity_id} (${b.title})`).join(", ")} — 3 Reject және 0 Award. Коучқа (${profile.learning_coach}) хабарласыңыз.`
        : `\nЗаблокирована активность (3 Reject, 0 Award): ${blocked.map((b) => `${b.activity_id} (${b.title})`).join(", ")}. Обратитесь к коучу: ${profile.learning_coach}.`
      : isKk
        ? "\nБұғатталған белсенділік жоқ."
        : "\nЗаблокированных активностей нет.";
    return {
      intent: "prerequisites",
      answer: isKk
        ? `Міндетті пререквизиттер (Level I / Level II): ${prereq.done} / ${prereq.total} тапсырылды. Orientation және Bonus тармақтары жазылуға міндетті емес.${blockedLine}`
        : `Обязательные пререквизиты (Level I / Level II): сдано ${prereq.done} из ${prereq.total}. Orientation и бонусные ветки не обязательны для записи.${blockedLine}`,
      sources: ["prerequisites"]
    };
  }

  if (/(кабинет|где|карт|комнат|қайда|орны|sl|сидет)/.test(q)) {
    const target = current || next;
    if (target) {
      const roomInfo = MOCK_ROOMS.find((r) => r.room === String(target.room) && r.floor === Number(target.floor));
      const route = roomInfo ? (isKk ? roomInfo.how_to_get_kk : roomInfo.how_to_get) : "";
      return {
        intent: "room",
        answer: isKk
          ? `${current ? "Қазіргі воркшоп" : "Келесі воркшопым"}: ${target.title} — ${target.floor}-қабат, каб. ${target.room}.\nҚалай баруға болады: ${route}\nАл өздігінен оқу SL аймағында (еркін отыру, бекітілген орын жоқ).`
          : `${current ? "Текущий воркшоп" : "Следующий воркшоп"}: ${target.title} — ${target.floor} этаж, каб. ${target.room}.\nМаршрут: ${route}\nНа самообучении занятия идут в зоне SL (свободная рассадка, закреплённых мест нет).`,
        sources: ["map", "schedule"]
      };
    }
    const slZone = profile.stage === "Онбординг" ? "SL2 (2 этаж)" : "SL (3 этаж)";
    return {
      intent: "room",
      answer: isKk
        ? `Сабағыңыз ${slZone} аймағында өтеді. Еркін отыру: бекітілген орындар жоқ, кез келген бос үстелге отырыңыз.`
        : `Ваши занятия проходят в зоне ${slZone}. Свободная рассадка: закреплённых мест нет, садитесь за любой свободный стол.`,
      sources: ["map"]
    };
  }

  if (/(participated|complete|статус|мәртебе|хорошо или плохо)/.test(q)) {
    return {
      intent: "status_legend",
      answer: isKk
        ? "Participated — бұл сәтсіздік ЕМЕС. Сіз сабақтарға қатыстыңыз, бірақ қорытынды жобаны не талаптардың бір бөлігін Complete деңгейіне дейін жаппадыңыз. Complete — толық аяқталды, Incomplete — аяқталмады, Withdrawn — шықтыңыз."
        : "Participated — это НЕ провал: вы участвовали в занятиях воркшопа, но не завершили итоговый проект или часть критериев на Complete. Лучше уточнить у коуча, чего не хватило до полного зачёта.",
      sources: ["workshops"]
    };
  }

  if (/(келесі|следующ|қашан|когда|воркшоп|workshop)/.test(q)) {
    return {
      intent: "next_workshop",
      answer: isKk
        ? next
          ? `Келесі воркшопым: ${next.title} (${formatShortDate(next.start_date)}–${formatShortDate(next.end_date)}), ${localizeDays(next.days)} ${next.time}, ${next.floor}-қабат, каб. ${next.room}. Workshop leader: ${next.workshop_leader}.`
          : "Келесі воркшопым әлі тағайындалмаған. Коучіңізбен сөйлесіңіз."
        : next
          ? `Следующий воркшоп: ${next.title} (${formatShortDate(next.start_date)}–${formatShortDate(next.end_date)}), ${next.days} ${next.time}, ${next.floor} этаж, каб. ${next.room}. Workshop leader: ${next.workshop_leader}.`
          : "Следующий воркшоп пока не назначен. Уточните у вашего коуча.",
      sources: ["workshops"]
    };
  }

  if (/(коуч|пара|дн|расписан|кесте)/.test(q)) {
    return {
      intent: "coach_schedule",
      answer: isKk
        ? `Коуч: ${profile.learning_coach}. Қазіргі сабақ: ${localizeDays(profile.pair_days)}, ${profile.pair_time} (${formatShortDate(MOCK_TODAY)} күніне өзекті).`
        : `Ваш коуч: ${profile.learning_coach}. Текущие дни и время пары: ${profile.pair_days}, ${profile.pair_time} (актуально на ${formatShortDate(MOCK_TODAY)}).`,
      sources: ["schedule"]
    };
  }

  return {
    intent: "summary",
    answer: isKk
      ? `Қатысу пайызы: ${att.percentage}% (желтоқсанда ${att.dec_absences} жіберілген сабақ). Коуч: ${profile.learning_coach}. ${next ? `Келесі воркшопым: ${next.title} (${formatShortDate(next.start_date)}).` : ""} Сұрақтарды нақтылап қойыңыз: Freeze, кабинет, пререквизиттер немесе Participated.`
      : `Кратко по профилю: посещаемость ${att.percentage}% (пропусков в декабре: ${att.dec_absences}), коуч — ${profile.learning_coach}. ${next ? `Следующий воркшоп: ${next.title} (с ${formatShortDate(next.start_date)}).` : ""} Можете спросить про Freeze, кабинет, пререквизиты или Participated.`,
    sources: ["dashboard"]
  };
}

function makeMockUser(profile) {
  return {
    learner_id: profile.learner_id,
    username: profile.username,
    first_name: profile.first_name,
    last_name: profile.last_name,
    stage: profile.stage,
    status: profile.status
  };
}

function sleep(ms = 90) {
  return new Promise((r) => window.setTimeout(r, ms));
}

/* =========================================================
 * PUBLIC API FUNCTIONS (1:1 with FastAPI contract)
 * ========================================================= */

export async function login(username, password) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
  }
  await sleep(120);
  if (Date.now() < mockLockUntil) {
    throw new ApiError(429, "TOO_MANY_ATTEMPTS", "Too many attempts");
  }
  const cleanUser = String(username || "").trim().toLowerCase();
  const account = MOCK_DEMO_ACCOUNTS.find((a) => a.username === cleanUser);
  const expected = account ? mockCustomPasswords.get(account.learner_id) || account.password_mock : null;
  if (!account || String(password || "") !== expected) {
    mockFailedAttempts += 1;
    if (mockFailedAttempts >= 5) {
      mockLockUntil = Date.now() + 15000;
      mockFailedAttempts = 0;
      throw new ApiError(429, "TOO_MANY_ATTEMPTS", "Too many attempts");
    }
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials");
  }
  mockFailedAttempts = 0;
  mockActiveLearnerId = account.learner_id;
  return { user: makeMockUser(getMockProfile(account.learner_id)) };
}

export async function logout() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/auth/logout", { method: "POST" });
  }
  mockActiveLearnerId = null;
  return { ok: true };
}

export async function getMe() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/auth/me");
  }
  const p = requireMockProfile();
  return { user: makeMockUser(p) };
}

export async function changePassword(currentPassword, newPassword) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
    });
  }
  await sleep(100);
  const p = requireMockProfile();
  const acc = MOCK_DEMO_ACCOUNTS.find((a) => a.learner_id === p.learner_id);
  const expected = mockCustomPasswords.get(p.learner_id) || (acc ? acc.password_mock : "");
  if (String(currentPassword || "") !== expected) {
    throw new ApiError(400, "INVALID_PASSWORD", "Invalid current password");
  }
  if (String(newPassword || "").length < 8) {
    throw new ApiError(400, "VALIDATION_ERROR", "Password too short");
  }
  mockCustomPasswords.set(p.learner_id, String(newPassword));
  return { ok: true };
}

export async function getDashboard() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/dashboard");
  }
  await sleep(60);
  const p = requireMockProfile();
  const att = computeAttendanceSummary(p);
  const blocked = computeBlockedActivities(p);
  return {
    learner: makeMockUser(p),
    status: p.status,
    freeze_risk: att.freeze_risk,
    freeze_window: FREEZE_WINDOW,
    coach: p.learning_coach,
    coach_assigned_date: p.coach_assigned_date,
    pair_days: p.pair_days,
    pair_time: p.pair_time,
    schedule_updated_at: MOCK_TODAY,
    skills: clone(p.skills),
    onboarding: p.onboarding ? clone(p.onboarding) : null,
    attendance_summary: att,
    current_workshop: clone(p.subscriptions.find((s) => s.status === "Ongoing") || null),
    next_workshop: clone(p.subscriptions.find((s) => s.status === "Subscribed") || null),
    prerequisites_summary: computePrereqSummary(p),
    blocked_activities: blocked,
    counts: {
      accepted_friends: p.friends.accepted.length,
      incoming_requests: p.friends.incoming_pending.length
    }
  };
}

export async function getAttendance() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/attendance");
  }
  await sleep(60);
  const p = requireMockProfile();
  const summary = computeAttendanceSummary(p);
  return {
    summary,
    formula: "(present + late) / (total - excused) * 100",
    freeze_window: FREEZE_WINDOW,
    records: clone([...p.attendance].reverse())
  };
}

export async function getWorkshops() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/workshops");
  }
  await sleep(60);
  const p = requireMockProfile();
  const blocked = computeBlockedActivities(p);
  return {
    current: clone(p.subscriptions.find((s) => s.status === "Ongoing") || null),
    next: clone(p.subscriptions.find((s) => s.status === "Subscribed") || null),
    history: clone(p.subscriptions),
    status_legend: ["Complete", "Participated", "Incomplete", "Withdrawn", "Ongoing", "Subscribed"],
    prerequisites: clone(p.prerequisites),
    blocked_activities: blocked,
    coach: p.learning_coach
  };
}

export async function getSchedule() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/schedule");
  }
  await sleep(50);
  const p = requireMockProfile();
  return computeSchedule(p);
}

export async function getWeeklySummary(lang = "ru") {
  if (!APP_CONFIG.USE_MOCK) {
    const clean = lang === "kk" ? "kk" : "ru";
    return fetchJson(`/api/me/weekly-summary?lang=${encodeURIComponent(clean)}`);
  }
  const p = requireMockProfile();
  return buildWeeklySummary(p, lang === "kk" ? "kk" : "ru");
}

export async function getSettings() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/settings");
  }
  const p = requireMockProfile();
  return clone(p.settings);
}

export async function updateSettings(settings) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/settings", {
      method: "PUT",
      body: JSON.stringify(settings)
    });
  }
  const p = requireMockProfile();
  p.settings = {
    hide_from_strangers: Boolean(settings.hide_from_strangers),
    hide_absences_from_friends: Boolean(settings.hide_absences_from_friends),
    language: settings.language === "kk" ? "kk" : "ru"
  };
  return clone(p.settings);
}

function hydrateSafeFriend(entry, myDays, myTime) {
  const dir = MOCK_FRIEND_DIRECTORY[entry.learner_id] || {
    learner_id: entry.learner_id,
    name: entry.learner_id,
    stage: "Self-learning",
    pair_days: "Пн, Чт",
    pair_time: "14:30-16:30"
  };
  /* STRICT privacy allowlist: NO attendance, NO absences, NO Freeze status! */
  return {
    learner_id: dir.learner_id,
    name: dir.name,
    stage: dir.stage,
    pair_days: dir.pair_days,
    pair_time: dir.pair_time,
    same_day: dir.pair_days === myDays && dir.pair_time === myTime,
    since: entry.since || MOCK_TODAY
  };
}

export async function getFriends() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/friends");
  }
  await sleep(50);
  const p = requireMockProfile();
  return {
    my_schedule: { pair_days: p.pair_days, pair_time: p.pair_time },
    accepted: p.friends.accepted.map((f) => hydrateSafeFriend(f, p.pair_days, p.pair_time)),
    incoming_pending: p.friends.incoming_pending.map((f) => hydrateSafeFriend(f, p.pair_days, p.pair_time)),
    outgoing_pending: p.friends.outgoing_pending.map((f) => hydrateSafeFriend(f, p.pair_days, p.pair_time)),
    blocked: p.friends.blocked.map((f) => hydrateSafeFriend(f, p.pair_days, p.pair_time))
  };
}

export async function acceptFriendRequest(learnerId) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/friends/requests/${encodeURIComponent(learnerId)}/accept`, { method: "POST" });
  }
  const p = requireMockProfile();
  const idx = p.friends.incoming_pending.findIndex((f) => f.learner_id === learnerId);
  if (idx >= 0) {
    p.friends.incoming_pending.splice(idx, 1);
    if (!p.friends.accepted.some((f) => f.learner_id === learnerId)) {
      p.friends.accepted.unshift({ learner_id: learnerId, since: MOCK_TODAY });
    }
  }
  return { ok: true };
}

export async function declineFriendRequest(learnerId) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/friends/requests/${encodeURIComponent(learnerId)}/decline`, { method: "POST" });
  }
  const p = requireMockProfile();
  p.friends.incoming_pending = p.friends.incoming_pending.filter((f) => f.learner_id !== learnerId);
  return { ok: true };
}

export async function blockUser(targetId) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/friends/block/${encodeURIComponent(targetId)}`, { method: "POST" });
  }
  const p = requireMockProfile();
  p.friends.accepted = p.friends.accepted.filter((f) => f.learner_id !== targetId);
  p.friends.incoming_pending = p.friends.incoming_pending.filter((f) => f.learner_id !== targetId);
  p.friends.outgoing_pending = p.friends.outgoing_pending.filter((f) => f.learner_id !== targetId);
  if (!p.friends.blocked.some((f) => f.learner_id === targetId)) {
    p.friends.blocked.unshift({ learner_id: targetId, since: MOCK_TODAY });
  }
  return { ok: true };
}

export async function unblockUser(targetId) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/friends/block/${encodeURIComponent(targetId)}`, { method: "DELETE" });
  }
  const p = requireMockProfile();
  p.friends.blocked = p.friends.blocked.filter((f) => f.learner_id !== targetId);
  return { ok: true };
}

export async function getParentLinks() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/parent-links");
  }
  const p = requireMockProfile();
  return { links: clone(p.parent_links) };
}

export async function createParentLink({ label, expires_in_days, scopes }) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/parent-links", {
      method: "POST",
      body: JSON.stringify({ label, expires_in_days, scopes })
    });
  }
  await sleep(90);
  const p = requireMockProfile();
  const cleanLabel = String(label || "").trim().slice(0, 60) || "Для родителей";
  const days = [7, 14, 30].includes(Number(expires_in_days)) ? Number(expires_in_days) : 14;
  const cleanScopes = Array.isArray(scopes) ? scopes.filter((s) => ALL_SCOPES.includes(s)) : [];
  if (!cleanScopes.length) {
    throw new ApiError(400, "VALIDATION_ERROR", "Select at least one scope");
  }
  const baseDate = new Date(`${MOCK_TODAY}T00:00:00Z`);
  baseDate.setUTCDate(baseDate.getUTCDate() + days);
  const expiresAt = baseDate.toISOString().slice(0, 10);

  mockLinkSeq += 1;
  const newLink = {
    link_id: `pl-${mockLinkSeq}`,
    label: cleanLabel,
    status: "active",
    created_at: MOCK_TODAY,
    expires_at: expiresAt,
    views: 0,
    scopes: cleanScopes
  };
  p.parent_links.unshift(newLink);

  const token = encodeMockToken({
    l: p.learner_id,
    n: cleanLabel.slice(0, 40),
    s: cleanScopes,
    e: expiresAt
  });
  const url = `parent.html?token=${encodeURIComponent(token)}`;
  return { link: clone(newLink), raw_token: token, url };
}

export async function revokeParentLink(linkId) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/parent-links/${encodeURIComponent(linkId)}`, { method: "DELETE" });
  }
  const p = requireMockProfile();
  const link = p.parent_links.find((l) => l.link_id === linkId);
  if (!link) {
    throw new ApiError(404, "PARENT_LINK_NOT_FOUND", "Link not found");
  }
  link.status = "revoked";
  return { ok: true, link: clone(link) };
}

export async function getPublicParentView(token) {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson(`/api/public/parent/${encodeURIComponent(token)}`);
  }
  await sleep(100);
  if (!token || typeof token !== "string") {
    throw new ApiError(404, "PARENT_LINK_NOT_FOUND", "Missing token");
  }
  if (token === "demo-revoked") {
    throw new ApiError(410, "PARENT_LINK_REVOKED", "Revoked");
  }
  if (token === "demo-expired") {
    throw new ApiError(410, "PARENT_LINK_EXPIRED", "Expired");
  }
  if (token === "demo-active-ta2018") {
    const profile = getMockProfile("TA-2018");
    return buildPublicParentPayload(profile, {
      label: "Для мамы (демо-ссылка)",
      expires_at: "2027-01-09",
      scopes: ["summary", "attendance", "workshops", "prerequisites", "coach", "schedule"]
    });
  }
  const decoded = decodeMockToken(token);
  if (decoded) {
    const profile = getMockProfile(decoded.l);
    return buildPublicParentPayload(profile, {
      label: decoded.n,
      expires_at: decoded.e,
      scopes: decoded.s
    });
  }
  throw new ApiError(404, "PARENT_LINK_NOT_FOUND", "Link not found");
}

export async function getMapRooms() {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/map/rooms");
  }
  return { floors: [2, 3], rooms: clone(MOCK_ROOMS) };
}

export async function askAssistant(question, lang = "ru") {
  if (!APP_CONFIG.USE_MOCK) {
    return fetchJson("/api/me/assistant", {
      method: "POST",
      body: JSON.stringify({ question, lang })
    });
  }
  await sleep(110);
  const p = requireMockProfile();
  return mockAssistantAnswer(p, question, lang);
}

export function getDemoAccountsList() {
  if (!APP_CONFIG.USE_MOCK) return [];
  return MOCK_DEMO_ACCOUNTS.map((acc) => ({
    learner_id: acc.learner_id,
    username: acc.username,
    display_name: acc.display_name,
    demo_hint: t(`demoProfileTags.${acc.learner_id}`)
  }));
}

/* Mock-only helper: returns credential for self-check switcher without logging or exposing in production */
export function fillDemoAccountCredentials(learnerId) {
  if (!APP_CONFIG.USE_MOCK) return null;
  const acc = MOCK_DEMO_ACCOUNTS.find((a) => a.learner_id === learnerId);
  if (!acc) return null;
  return {
    username: acc.username,
    password: mockCustomPasswords.get(acc.learner_id) || acc.password_mock
  };
}
