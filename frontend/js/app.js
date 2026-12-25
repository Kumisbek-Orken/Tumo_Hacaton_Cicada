/* Main Student Cabinet App — Pure Vanilla JS ES Modules (Offline & FastAPI-ready) */

import { APP_CONFIG } from "./config.js";
import * as api from "./api.js";
import {
  formatShortDate,
  getLang,
  loadSavedLang,
  localizeCycle,
  localizeDays,
  localizeSkill,
  localizeStage,
  setLang,
  t,
  tList,
  translateError,
  workshopStatusInfo
} from "./i18n.js";
import {
  attendanceRing,
  attendanceStatusBadgeVariant,
  badge,
  banner,
  brandLogo,
  clear,
  closeModal,
  copyText,
  el,
  emptyState,
  icon,
  initials,
  langSwitcher,
  openModal,
  showToast,
  workshopStatusBadgeVariant
} from "./render.js";
import { createInteractiveMap } from "./map.js";

const ALL_SCOPES = ["summary", "attendance", "workshops", "prerequisites", "coach", "schedule"];
const NAV_ITEMS = [
  { key: "dashboard", icon: "home" },
  { key: "workshops", icon: "workshops" },
  { key: "attendance", icon: "attendance" },
  { key: "map", icon: "map" },
  { key: "friends", icon: "friends" },
  { key: "parent", icon: "shield" },
  { key: "assistant", icon: "assistant" }
];
const MORE_KEYS = ["attendance", "parent", "assistant"];

const state = {
  user: null,
  bootError: null,
  route: "dashboard",
  loginError: null,
  loginBusy: false,
  loginPasswordVisible: false,
  loginUsername: "",
  cache: {},
  prereqFilter: "all",
  attFilter: "all",
  pendingMapTarget: null,
  selectedScheduleId: null,
  chatMessages: []
};

const appRoot = document.getElementById("app");

function resetSessionState() {
  state.user = null;
  state.cache = {};
  state.route = "dashboard";
  state.prereqFilter = "all";
  state.attFilter = "all";
  state.pendingMapTarget = null;
  state.selectedScheduleId = null;
  state.chatMessages = [];
}

function handleApiError(err, fallbackBanner = false) {
  if (err && err.status === 401 && state.user) {
    resetSessionState();
    state.loginError = translateError("UNAUTHORIZED");
    render();
    return;
  }
  const msg = translateError(err && err.error_code, err && err.message);
  if (!fallbackBanner) {
    showToast(msg, true);
  }
  return msg;
}

function switchLanguage(lang) {
  const next = setLang(lang);
  delete state.cache.weeklySummary;
  if (state.user && state.cache.settings) {
    state.cache.settings.language = next;
  }
  if (state.chatMessages.length === 1 && state.chatMessages[0].role === "bot") {
    state.chatMessages = [{ role: "bot", text: t("assistantWelcome") }];
  }
  render();
}

function goToRoute(route, opts = {}) {
  state.route = route;
  if (opts.mapTarget) {
    state.pendingMapTarget = opts.mapTarget;
  }
  closeModal();
  render();
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* =========================================================
 * BOOTSTRAP
 * ========================================================= */
async function bootstrap() {
  loadSavedLang();
  state.bootError = null;

  if (APP_CONFIG.USE_MOCK) {
    render();
    return;
  }

  try {
    const res = await api.getMe();
    state.user = res && res.user ? res.user : null;
  } catch (err) {
    if (err && err.status === 401) {
      state.user = null;
    } else {
      state.bootError = translateError(err && err.error_code, err && err.message);
    }
  }
  render();
}

/* =========================================================
 * RENDER DISPATCH
 * ========================================================= */
function render() {
  clear(appRoot);
  if (state.bootError) {
    appRoot.appendChild(renderBootErrorView());
    return;
  }
  if (!state.user) {
    appRoot.appendChild(renderLoginView());
    return;
  }
  appRoot.appendChild(renderAppShell());
}

function renderBootErrorView() {
  return el(
    "main",
    { class: "login-page" },
    el(
      "div",
      { class: "login-shell", style: { "grid-template-columns": "minmax(0, 1fr)", "max-width": "520px" } },
      el(
        "div",
        { class: "card stack" },
        el("div", { class: "row-between" }, el("strong", null, t("brandTitle")), langSwitcher(getLang(), switchLanguage, true)),
        banner({ variant: "danger", title: t("appName"), text: state.bootError }),
        el(
          "button",
          {
            type: "button",
            class: "btn btn-dark",
            onClick: () => bootstrap()
          },
          t("retry")
        )
      )
    )
  );
}

/* =========================================================
 * LOGIN VIEW
 * ========================================================= */
function renderLoginView() {
  const usernameInput = el("input", {
    id: "login-username",
    class: "input",
    type: "text",
    name: "username",
    autocomplete: "username",
    required: true,
    value: state.loginUsername,
    placeholder: t("usernamePlaceholder")
  });
  usernameInput.addEventListener("input", () => {
    state.loginUsername = usernameInput.value;
  });

  const passwordInput = el("input", {
    id: "login-password",
    class: "input",
    type: state.loginPasswordVisible ? "text" : "password",
    name: "password",
    autocomplete: "current-password",
    required: true,
    placeholder: t("passwordPlaceholder")
  });

  const togglePwdBtn = el(
    "button",
    {
      type: "button",
      class: "input-addon",
      "aria-label": state.loginPasswordVisible ? t("hidePassword") : t("showPassword"),
      onClick: () => {
        state.loginPasswordVisible = !state.loginPasswordVisible;
        passwordInput.type = state.loginPasswordVisible ? "text" : "password";
        togglePwdBtn.setAttribute(
          "aria-label",
          state.loginPasswordVisible ? t("hidePassword") : t("showPassword")
        );
        clear(togglePwdBtn);
        togglePwdBtn.appendChild(icon(state.loginPasswordVisible ? "eyeOff" : "eye", 20));
      }
    },
    icon(state.loginPasswordVisible ? "eyeOff" : "eye", 20)
  );

  const errorBox = state.loginError
    ? banner({ variant: "danger", text: state.loginError })
    : null;

  const submitBtn = el(
    "button",
    { type: "submit", class: "btn btn-primary btn-block", disabled: state.loginBusy },
    state.loginBusy ? t("signingIn") : t("signInBtn")
  );

  const form = el(
    "form",
    {
      class: "stack",
      noValidate: true,
      onSubmit: async (e) => {
        e.preventDefault();
        if (state.loginBusy) return;
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        if (!username || !password) {
          state.loginError = translateError("INVALID_CREDENTIALS");
          render();
          return;
        }
        state.loginBusy = true;
        state.loginError = null;
        submitBtn.disabled = true;
        submitBtn.textContent = t("signingIn");
        try {
          const res = await api.login(username, password);
          state.user = res.user;
          state.cache = {};
          state.route = "dashboard";
          state.loginError = null;
          state.loginPasswordVisible = false;
        } catch (err) {
          state.loginError = translateError(err && err.error_code, err && err.message);
        } finally {
          state.loginBusy = false;
          render();
        }
      }
    },
    errorBox,
    el(
      "div",
      { class: "field" },
      el("label", { class: "label", for: "login-username" }, t("usernameLabel")),
      usernameInput
    ),
    el(
      "div",
      { class: "field" },
      el("label", { class: "label", for: "login-password" }, t("passwordLabel")),
      el("div", { class: "input-wrap" }, passwordInput, togglePwdBtn)
    ),
    submitBtn
  );

  const demoBox = APP_CONFIG.USE_MOCK
    ? el(
        "div",
        { class: "demo-box" },
        el(
          "div",
          { class: "demo-box-header" },
          badge(t("demoMode"), "violet-solid", true),
          el("span", { class: "field-hint" }, t("demoProfilesTitle"))
        ),
        el("p", { class: "field-hint", style: { margin: "0", color: "var(--color-text-secondary)" } }, t("demoHint")),
        el(
          "div",
          { class: "demo-profiles" },
          api.getDemoAccountsList().map((acc) =>
            el(
              "button",
              {
                type: "button",
                class: "demo-profile-btn",
                onClick: async () => {
                  const creds = api.fillDemoAccountCredentials(acc.learner_id);
                  if (!creds) return;
                  state.loginUsername = creds.username;
                  state.loginBusy = true;
                  state.loginError = null;
                  try {
                    const res = await api.login(creds.username, creds.password);
                    state.user = res.user;
                    state.cache = {};
                    state.route = "dashboard";
                  } catch (err) {
                    state.loginError = translateError(err && err.error_code, err && err.message);
                  } finally {
                    state.loginBusy = false;
                    render();
                  }
                }
              },
              el(
                "div",
                { class: "demo-profile-main" },
                el("span", { class: "demo-profile-name" }, `${acc.display_name}`),
                el("span", { class: "demo-profile-meta" }, `${acc.learner_id} · ${acc.username} · ${acc.demo_hint}`)
              ),
              icon("chevronRight", 18)
            )
          )
        )
      )
    : null;

  return el(
    "main",
    { class: "login-page" },
    el(
      "div",
      { class: "login-shell" },
      el(
        "section",
        { class: "login-brand-panel" },
        el(
          "div",
          { class: "row-between" },
          brandLogo(t("brandTitle"), t("brandSub")),
          langSwitcher(getLang(), switchLanguage, false)
        ),
        el(
          "div",
          null,
          el("h1", { class: "login-headline" }, t("loginHeadline")),
          el("p", { class: "login-lead" }, t("loginLead"))
        ),
        el(
          "div",
          { class: "login-highlights" },
          badge(t("loginTag1"), "lime"),
          badge(t("loginTag2"), "dark"),
          badge(t("loginTag3"), "violet")
        )
      ),
      el(
        "section",
        { class: "login-card" },
        el(
          "div",
          null,
          el("h2", { class: "login-card-title" }, t("loginTitle")),
          el("p", { class: "card-subtitle", style: { "font-size": "0.875rem" } }, t("loginSubtitle"))
        ),
        form,
        demoBox
      )
    )
  );
}

/* =========================================================
 * AUTHENTICATED SHELL
 * ========================================================= */
async function performLogout() {
  try {
    await api.logout();
  } catch {
    /* clear local view state regardless */
  }
  resetSessionState();
  state.loginError = null;
  render();
}

function openMoreSheet() {
  const sheetBody = el(
    "div",
    { class: "sheet-menu" },
    MORE_KEYS.map((key) => {
      const def = NAV_ITEMS.find((i) => i.key === key);
      return el(
        "button",
        {
          type: "button",
          class: `sheet-item ${state.route === key ? "is-active" : ""}`,
          onClick: () => goToRoute(key)
        },
        icon(def.icon, 20),
        el("span", null, t(`nav.${key}`))
      );
    })
  );
  openModal({ title: t("moreSheetTitle"), body: sheetBody });
}

function renderAppShell() {
  const fullName = `${state.user.first_name || ""} ${state.user.last_name || ""}`.trim() || state.user.username;

  /* Mobile sticky topbar (< 768px) */
  const mobileHeader = el(
    "header",
    { class: "mobile-header" },
    brandLogo(t("brandTitle"), APP_CONFIG.USE_MOCK ? "DEMO" : t("brandSub")),
    el(
      "div",
      { class: "mobile-header-actions" },
      langSwitcher(getLang(), switchLanguage, false),
      el(
        "button",
        {
          type: "button",
          class: "icon-btn",
          "aria-label": t("logout"),
          onClick: performLogout
        },
        icon("logout", 20)
      )
    )
  );

  /* Desktop sidebar (>= 768px) */
  const sidebar = el(
    "aside",
    { class: "sidebar", "aria-label": t("appName") },
    el(
      "div",
      { class: "sidebar-top" },
      brandLogo(t("brandTitle"), t("brandSub")),
      APP_CONFIG.USE_MOCK ? el("span", { class: "mock-ribbon", style: { background: "rgba(192,132,252,0.18)", color: "#e9d5ff", "border-color": "rgba(192,132,252,0.38)", "align-self": "flex-start" } }, t("demoMode")) : null,
      el(
        "nav",
        { class: "nav-list" },
        NAV_ITEMS.map((item) =>
          el(
            "button",
            {
              type: "button",
              class: `nav-btn ${state.route === item.key ? "is-active" : ""}`,
              "aria-current": state.route === item.key ? "page" : null,
              onClick: () => goToRoute(item.key)
            },
            icon(item.icon, 20),
            el("span", null, t(`nav.${item.key}`))
          )
        )
      )
    ),
    el(
      "div",
      { class: "sidebar-bottom" },
      el(
        "div",
        { class: "row-between" },
        langSwitcher(getLang(), switchLanguage, false),
        el(
          "button",
          {
            type: "button",
            class: "icon-btn",
            "aria-label": t("logout"),
            title: t("logout"),
            onClick: performLogout
          },
          icon("logout", 20)
        )
      ),
      el(
        "div",
        { class: "sidebar-user" },
        el("div", { class: "avatar", style: { width: "38px", height: "38px" } }, initials(fullName)),
        el(
          "div",
          { style: { "min-width": "0", flex: "1" } },
          el("div", { class: "sidebar-user-name" }, fullName),
          el("div", { class: "sidebar-user-meta" }, localizeStage(state.user.stage || ""))
        )
      )
    )
  );

  /* Mobile bottom bar (< 768px) — 5 spacious tap targets >= 44px */
  const bottomItems = [
    { key: "dashboard", icon: "home", label: t("navShort.dashboard"), active: state.route === "dashboard", onClick: () => goToRoute("dashboard") },
    { key: "workshops", icon: "workshops", label: t("navShort.workshops"), active: state.route === "workshops", onClick: () => goToRoute("workshops") },
    { key: "map", icon: "map", label: t("navShort.map"), active: state.route === "map", onClick: () => goToRoute("map") },
    { key: "friends", icon: "friends", label: t("navShort.friends"), active: state.route === "friends", onClick: () => goToRoute("friends") },
    { key: "more", icon: "menu", label: t("navShort.more"), active: MORE_KEYS.includes(state.route), onClick: openMoreSheet }
  ];

  const bottomNav = el(
    "nav",
    { class: "bottom-nav", "aria-label": t("moreSheetTitle") },
    bottomItems.map((b) =>
      el(
        "button",
        {
          type: "button",
          class: `bottom-nav-btn ${b.active ? "is-active" : ""}`,
          "aria-current": b.active && b.key !== "more" ? "page" : null,
          onClick: b.onClick
        },
        icon(b.icon, 20),
        el("span", null, b.label)
      )
    )
  );

  const mainInner = el("div", { class: "main-inner" });
  const mainArea = el("main", { class: "main-area" }, mainInner);

  renderCurrentPageInto(mainInner);

  return el("div", { class: "app-shell" }, mobileHeader, sidebar, mainArea, bottomNav);
}

function renderLoadingInto(container) {
  clear(container);
  container.appendChild(
    el("div", { class: "loading-wrap" }, el("div", { class: "spinner", "aria-hidden": "true" }), el("span", null, t("loading")))
  );
}

function renderErrorInto(container, message, retryFn) {
  clear(container);
  container.appendChild(
    el(
      "div",
      { class: "card stack" },
      banner({ variant: "danger", title: t("appName"), text: message }),
      retryFn ? el("div", null, el("button", { type: "button", class: "btn btn-dark", onClick: retryFn }, t("retry"))) : null
    )
  );
}

function renderPageHeader(title, subtitle, extraNode = null) {
  return el(
    "header",
    { class: "page-header" },
    el(
      "div",
      { class: "row-between" },
      el(
        "div",
        { style: { "min-width": "0" } },
        el("h1", { class: "page-title" }, title),
        subtitle ? el("p", { class: "page-subtitle" }, subtitle) : null
      ),
      extraNode
    )
  );
}

function renderCurrentPageInto(container) {
  const route = state.route;
  if (route === "dashboard") {
    loadDashboardPage(container);
  } else if (route === "workshops") {
    loadWorkshopsPage(container);
  } else if (route === "attendance") {
    loadAttendancePage(container);
  } else if (route === "map") {
    loadMapPage(container);
  } else if (route === "friends") {
    loadFriendsPage(container);
  } else if (route === "parent") {
    loadParentLinksPage(container);
  } else if (route === "assistant") {
    loadAssistantPage(container);
  }
}

/* =========================================================
 * PAGE 1: DASHBOARD
 * ========================================================= */
async function copyWeeklySummaryAction() {
  try {
    const res = await api.getWeeklySummary(getLang());
    const ok = await copyText(res.text || "");
    showToast(ok ? t("copied") : t("copyFailed"), !ok);
  } catch (err) {
    handleApiError(err);
  }
}

function renderWorkshopStatusBadge(status) {
  const info = workshopStatusInfo(status);
  return badge(info.label, workshopStatusBadgeVariant(status), false, info.title);
}

async function loadDashboardPage(container) {
  renderLoadingInto(container);
  try {
    const data = await api.getDashboard();
    if (state.route !== "dashboard") return;
    state.cache.dashboard = data;
    renderDashboardView(container, data);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadDashboardPage(container));
  }
}

function renderDashboardView(container, data) {
  clear(container);
  const learner = data.learner || state.user;
  const att = data.attendance_summary || {};
  const prereq = data.prerequisites_summary || { done: 0, total: 0, blocked: 0 };
  const blocked = Array.isArray(data.blocked_activities) ? data.blocked_activities : [];
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const isFreeze = data.status === "Freeze";
  const freezeRisk = Boolean(data.freeze_risk);

  const statusBadgeNode = isFreeze
    ? badge(t("statusFreeze"), "danger", true)
    : freezeRisk
      ? badge(t("statusFreezeRisk"), "warning", true)
      : badge(t("statusActive"), "lime", true);

  const hero = el(
    "section",
    { class: "card card-hero" },
    el(
      "div",
      { class: "row-between" },
      el(
        "div",
        null,
        el("h1", { class: "hero-greeting" }, t("dashGreeting", { name: learner.first_name || learner.username })),
        el("p", { class: "card-subtitle" }, t("dashSub"))
      ),
      statusBadgeNode
    ),
    el(
      "div",
      { class: "hero-meta-grid" },
      el(
        "div",
        { class: "hero-meta-item" },
        el("span", { class: "hero-meta-label" }, t("coachLabel")),
        el("span", { class: "hero-meta-value" }, data.coach || "—"),
        data.coach_assigned_date
          ? el("span", { class: "hero-meta-label", style: { "margin-top": "2px" } }, t("coachSince", { date: formatShortDate(data.coach_assigned_date) }))
          : null
      ),
      el(
        "div",
        { class: "hero-meta-item" },
        el("span", { class: "hero-meta-label" }, t("pairScheduleLabel")),
        el("span", { class: "hero-meta-value tabular" }, `${localizeDays(data.pair_days || "")} · ${data.pair_time || ""}`),
        el("span", { class: "hero-meta-label", style: { "margin-top": "2px" } }, t("scheduleUpdated", { date: formatShortDate(data.schedule_updated_at) }))
      ),
      el(
        "div",
        { class: "hero-meta-item" },
        el("span", { class: "hero-meta-label" }, t("stageLabel")),
        el("span", { class: "hero-meta-value" }, localizeStage(learner.stage || "")),
        el("span", { class: "hero-meta-label", style: { "margin-top": "2px" } }, t("todayLabel"))
      )
    ),
    el(
      "div",
      { class: "row", style: { "margin-top": "18px" } },
      el(
        "button",
        { type: "button", class: "btn btn-primary", onClick: copyWeeklySummaryAction },
        icon("copy", 18),
        t("copyWeeklyBtn")
      ),
      el(
        "button",
        {
          type: "button",
          class: "btn btn-secondary",
          style: { background: "rgba(255,255,255,0.1)", color: "#fff", "border-color": "rgba(255,255,255,0.22)" },
          onClick: () => goToRoute("map")
        },
        icon("map", 18),
        t("nav.map")
      )
    )
  );

  const alerts = [];
  if (isFreeze) {
    alerts.push(banner({ variant: "danger", title: t("freezeActiveTitle"), text: t("freezeActiveBody") }));
  } else if (freezeRisk) {
    alerts.push(banner({ variant: "warning", title: t("freezeRiskTitle"), text: t("freezeRiskBody") }));
  }
  if (blocked.length > 0) {
    const b = blocked[0];
    alerts.push(
      banner({
        variant: "danger",
        title: t("blockedBannerTitle"),
        text: t("blockedBannerBody", { code: b.activity_id, title: b.title }),
        action: el("button", { type: "button", class: "btn btn-danger-solid btn-sm", onClick: () => goToRoute("workshops") }, t("goToWorkshops"))
      })
    );
  }

  /* Attendance card */
  const pct = Number(att.percentage) || 0;
  const attCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      { class: "card-header", style: { "margin-bottom": "0" } },
      el(
        "div",
        null,
        el("h2", { class: "card-title" }, t("attendanceCardTitle")),
        el("p", { class: "card-subtitle" }, t("attendanceCardSub"))
      ),
      badge(pct < 70 ? t("belowThreshold") : t("aboveThreshold"), pct < 70 ? "warning" : "lime-soft")
    ),
    el(
      "div",
      { class: "ring-layout" },
      attendanceRing(pct, t("thresholdLabel"), { threshold: 70, freezeRisk }),
      el(
        "div",
        { class: "stack-sm", style: { flex: "1", "min-width": "140px" } },
        el(
          "div",
          { class: "stat-tile" },
          el("div", { class: "stat-value tabular", style: { color: (att.dec_absences || 0) > 0 ? "var(--color-danger-ink)" : "var(--color-text)" } }, String(att.dec_absences ?? 0)),
          el("div", { class: "stat-label" }, t("decAbsencesLabel")),
          el("div", { class: "field-hint" }, t("decAbsencesHint"))
        ),
        el(
          "button",
          { type: "button", class: "btn btn-secondary btn-sm", onClick: () => goToRoute("attendance") },
          t("nav.attendance"),
          icon("chevronRight", 16)
        )
      )
    )
  );

  /* Skills OR Onboarding card (S25) */
  const skillsOrOnboardingCard =
    skills.length === 0 && data.onboarding
      ? (() => {
          const ob = data.onboarding;
          const obPct = ob.target_orientation > 0 ? Math.min(100, Math.round((ob.completed_orientation / ob.target_orientation) * 100)) : 0;
          return el(
            "section",
            { class: "card card-lime-soft stack" },
            el(
              "div",
              { class: "card-header", style: { "margin-bottom": "0" } },
              el(
                "div",
                null,
                el("h2", { class: "card-title" }, t("onboardingTitle")),
                el("p", { class: "card-subtitle" }, t("onboardingSubtitle"))
              ),
              badge("Path", "dark")
            ),
            el(
              "div",
              { class: "stack-sm" },
              el("strong", { class: "tabular", style: { "font-size": "0.9375rem" } }, t("onboardingProgressText", { done: ob.completed_orientation, target: ob.target_orientation })),
              el("div", { class: "progress-track" }, el("div", { class: "progress-fill", style: { width: `${obPct}%` } }))
            ),
            el("p", { style: { margin: "0", "font-size": "0.875rem", color: "var(--color-text-secondary)" } }, t("onboardingNote")),
            Array.isArray(ob.completed_activities) && ob.completed_activities.length
              ? el(
                  "div",
                  { class: "chip-row" },
                  ob.completed_activities.map((a) => badge(`${a.activity_id} · ${a.title}`, "lime-soft", true))
                )
              : null
          );
        })()
      : el(
          "section",
          { class: "card stack" },
          el(
            "div",
            { class: "card-header", style: { "margin-bottom": "0" } },
            el(
              "div",
              null,
              el("h2", { class: "card-title" }, t("skillsTitle")),
              el("p", { class: "card-subtitle" }, t("skillsSubtitle"))
            ),
            badge(`${skills.length} / 4`, "violet")
          ),
          el(
            "div",
            { class: "skills-grid" },
            skills.map((s, i) =>
              el("div", { class: "skill-chip" }, el("span", { class: "skill-num tabular" }, String(i + 1)), el("span", null, localizeSkill(s)))
            )
          )
        );

  /* Current & Next Workshop cards */
  const renderMiniWsCard = (ws, label, emptyLabel, isOngoing) =>
    el(
      "section",
      { class: isOngoing ? "card card-violet-soft stack-sm" : "card stack-sm" },
      el(
        "div",
        { class: "row-between" },
        el("span", { class: "card-subtitle", style: { "font-weight": "700", margin: "0" } }, label),
        ws ? renderWorkshopStatusBadge(ws.status) : null
      ),
      ws
        ? el(
            "div",
            { class: "stack-sm" },
            el("h3", { class: "card-title", style: { "font-size": "1.125rem" } }, ws.title),
            el("p", { class: "card-subtitle" }, `${localizeDays(ws.days)} · ${ws.time} · ${t("wsFloorRoom", { floor: ws.floor, room: ws.room })}`),
            el("p", { class: "card-subtitle" }, `${formatShortDate(ws.start_date)} – ${formatShortDate(ws.end_date)} · ${ws.workshop_leader}`),
            el(
              "div",
              { class: "row", style: { "margin-top": "6px" } },
              el(
                "button",
                {
                  type: "button",
                  class: "btn btn-secondary btn-sm",
                  onClick: () => goToRoute("map", { mapTarget: { room: ws.room, floor: ws.floor } })
                },
                icon("pin", 16),
                t("showOnMap")
              ),
              isOngoing
                ? el(
                    "button",
                    {
                      type: "button",
                      class: "btn btn-secondary btn-sm",
                      onClick: () => goToRoute("workshops")
                    },
                    t("showPrerequisites"),
                    icon("chevronRight", 16)
                  )
                : null
            )
          )
        : el("p", { class: "card-subtitle" }, emptyLabel)
    );

  /* Prerequisites progress summary */
  const prPct = prereq.total > 0 ? Math.round((prereq.done / prereq.total) * 100) : 0;
  const prereqCard = el(
    "section",
    { class: "card stack-sm" },
    el(
      "div",
      { class: "row-between" },
      el(
        "div",
        null,
        el("h2", { class: "card-title" }, t("prereqSummaryTitle")),
        el("p", { class: "card-subtitle" }, t("prereqSummarySub"))
      ),
      prereq.blocked > 0 ? badge(t("prereqBlockedBadge"), "danger") : badge(`${prPct}%`, "violet")
    ),
    prereq.total > 0
      ? el(
          "div",
          { class: "stack-sm" },
          el("div", { class: "row-between" }, el("strong", { class: "tabular" }, t("prereqDoneCount", { done: prereq.done, total: prereq.total })), el("span", { class: "field-hint" }, t("prereqOptionalHint"))),
          el("div", { class: "progress-track" }, el("div", { class: `progress-fill ${prereq.blocked > 0 ? "progress-fill--danger" : "progress-fill--violet"}`, style: { width: `${prPct}%` } }))
        )
      : el("p", { class: "card-subtitle" }, t("prereqOptionalHint")),
    el(
      "div",
      { style: { "margin-top": "6px" } },
      el("button", { type: "button", class: "btn btn-secondary btn-sm", onClick: () => goToRoute("workshops") }, t("goToWorkshops"), icon("chevronRight", 16))
    )
  );

  /* Quick access tiles */
  const quickCard = el(
    "section",
    { class: "stack-sm" },
    el("h2", { class: "card-title", style: { "padding-left": "4px" } }, t("quickActionsTitle")),
    el(
      "div",
      { class: "quick-links" },
      [
        { route: "attendance", iconName: "attendance", title: t("nav.attendance"), desc: t("quickAttendanceDesc"), bg: "var(--color-lime-soft)", fg: "var(--color-lime-ink)" },
        { route: "parent", iconName: "shield", title: t("nav.parent"), desc: t("quickParentDesc"), bg: "var(--color-surface-subtle)", fg: "var(--color-graphite)" },
        { route: "assistant", iconName: "assistant", title: t("nav.assistant"), desc: t("quickAssistantDesc"), bg: "var(--color-violet-soft)", fg: "var(--color-violet-ink)" }
      ].map((q) =>
        el(
          "button",
          { type: "button", class: "quick-link", onClick: () => goToRoute(q.route) },
          el(
            "div",
            { class: "quick-link-left" },
            el("span", { class: "quick-link-icon", style: { background: q.bg, color: q.fg } }, icon(q.iconName, 20)),
            el(
              "div",
              { style: { "min-width": "0" } },
              el("div", { style: { "font-weight": "800", "font-size": "0.9375rem" } }, q.title),
              el("div", { class: "field-hint" }, q.desc)
            )
          ),
          icon("chevronRight", 18)
        )
      )
    )
  );

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      hero,
      ...alerts,
      el("div", { class: "grid grid-2" }, attCard, skillsOrOnboardingCard),
      el(
        "div",
        { class: "grid grid-2" },
        renderMiniWsCard(data.current_workshop, t("currentWorkshopLabel"), t("noCurrentWorkshop"), true),
        data.next_workshop && data.next_workshop.workshop_id !== data.current_workshop?.workshop_id
          ? renderMiniWsCard(data.next_workshop, t("nextWorkshopLabel"), t("noNextWorkshop"), false)
          : null
      ),
      prereqCard,
      quickCard
    )
  );
}

/* =========================================================
 * PAGE 2: WORKSHOPS & PREREQUISITES
 * ========================================================= */
async function loadWorkshopsPage(container) {
  renderLoadingInto(container);
  try {
    const data = await api.getWorkshops();
    if (state.route !== "workshops") return;
    state.cache.workshops = data;
    renderWorkshopsView(container, data);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadWorkshopsPage(container));
  }
}

function renderWorkshopsView(container, data) {
  clear(container);
  const blocked = Array.isArray(data.blocked_activities) ? data.blocked_activities : [];
  const history = Array.isArray(data.history) ? data.history : [];
  const prereqs = Array.isArray(data.prerequisites) ? data.prerequisites : [];
  const legendKeys = Array.isArray(data.status_legend) && data.status_legend.length
    ? data.status_legend
    : ["Complete", "Participated", "Incomplete", "Withdrawn", "Ongoing", "Subscribed"];

  const renderWsDetail = (ws, title, emptyText, accent, fullWidth = false) =>
    el(
      "section",
      {
        class: accent ? "card card-violet-soft stack-sm" : "card stack-sm",
        style: fullWidth ? { "grid-column": "1 / -1" } : null
      },
      el(
        "div",
        { class: "row-between" },
        el("h2", { class: "card-title" }, title),
        ws ? renderWorkshopStatusBadge(ws.status) : null
      ),
      ws
        ? el(
            "div",
            { class: "stack-sm" },
            el("div", { style: { "font-size": "1.125rem", "font-weight": "800" } }, ws.title),
            el("div", { class: "card-subtitle" }, `${localizeSkill(ws.skill)} · ${localizeCycle(ws.cycle)}`),
            el("div", { class: "card-subtitle" }, `${localizeDays(ws.days)} · ${ws.time} · ${formatShortDate(ws.start_date)} – ${formatShortDate(ws.end_date)}`),
            el("div", { class: "card-subtitle" }, `${t("wsLeaderLabel")}: ${ws.workshop_leader} · ${t("wsFloorRoom", { floor: ws.floor, room: ws.room })}`),
            el(
              "div",
              { style: { "margin-top": "6px" } },
              el(
                "button",
                {
                  type: "button",
                  class: "btn btn-dark btn-sm",
                  onClick: () => goToRoute("map", { mapTarget: { room: ws.room, floor: ws.floor } })
                },
                icon("pin", 16),
                t("showOnMap")
              )
            )
          )
        : el("p", { class: "card-subtitle" }, emptyText)
    );

  /* Blocked activity card (S14) */
  const blockedSection = blocked.length
    ? el(
        "div",
        { class: "stack" },
        blocked.map((b) =>
          el(
            "section",
            { class: "card card-danger stack-sm" },
            el(
              "div",
              { class: "row-between" },
              el("h2", { class: "card-title" }, `${t("blockedCardTitle")}: ${b.activity_id} — ${b.title}`),
              badge(t("prereqBlockedBadge"), "danger", true)
            ),
            el("p", { style: { margin: "0", "font-size": "0.875rem", "font-weight": "600" } }, t("blockedCardAdvice", { coach: data.coach || "Learning Coach" })),
            el("div", { class: "field-hint", style: { color: "var(--color-danger-ink)" } }, `${localizeSkill(b.skill)} · ${b.branch} · ${t("attemptsCount", { n: b.attempts || 3 })}${b.last_date ? ` · ${t("latestAttempt", { date: formatShortDate(b.last_date) })}` : ""}`),
            b.wl_feedback
              ? el(
                  "div",
                  { class: "feedback-quote feedback-quote--danger" },
                  el("strong", null, `${t("wlFeedbackLabel")}: `),
                  b.wl_feedback
                )
              : null
          )
        )
      )
    : null;

  /* History responsive table */
  const historyCard = el(
    "section",
    { class: "card stack" },
    el("h2", { class: "card-title" }, t("wsHistoryTitle")),
    history.length
      ? el(
          "table",
          { class: "data-table" },
          el(
            "thead",
            null,
            el(
              "tr",
              null,
              el("th", null, t("wsColTitle")),
              el("th", null, t("wsColCycle")),
              el("th", null, t("wsColRoom")),
              el("th", null, t("wsColDates")),
              el("th", null, t("wsColStatus")),
              el("th", null, "")
            )
          ),
          el(
            "tbody",
            null,
            history.map((ws) =>
              el(
                "tr",
                null,
                el("td", { dataset: { label: t("wsColTitle") } }, el("strong", null, ws.title)),
                el("td", { dataset: { label: t("wsColCycle") } }, localizeCycle(ws.cycle)),
                el("td", { dataset: { label: t("wsColRoom") } }, t("wsFloorRoom", { floor: ws.floor, room: ws.room })),
                el("td", { dataset: { label: t("wsColDates") }, class: "tabular" }, `${formatShortDate(ws.start_date)} – ${formatShortDate(ws.end_date)}`),
                el("td", { dataset: { label: t("wsColStatus") } }, renderWorkshopStatusBadge(ws.status)),
                el(
                  "td",
                  { class: "cell-actions" },
                  el(
                    "button",
                    {
                      type: "button",
                      class: "btn btn-secondary btn-sm",
                      onClick: () => goToRoute("map", { mapTarget: { room: ws.room, floor: ws.floor } })
                    },
                    icon("pin", 14),
                    t("showOnMap")
                  )
                )
              )
            )
          )
        )
      : emptyState(t("emptyHistory"), t("emptyHistoryDesc"), "workshops")
  );

  /* Legend of all 6 statuses (S24) */
  const legendCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      null,
      el("h2", { class: "card-title" }, t("wsLegendTitle")),
      el("p", { class: "card-subtitle" }, t("wsLegendSub"))
    ),
    el(
      "div",
      { class: "legend-grid" },
      legendKeys.map((key) => {
        const info = workshopStatusInfo(key);
        return el(
          "div",
          { class: `legend-item ${key === "Participated" ? "is-highlight" : ""}` },
          el("div", null, badge(info.label, workshopStatusBadgeVariant(key), false, info.title)),
          el("p", { style: { margin: "0", "font-size": "0.8125rem", color: "var(--color-text-secondary)" } }, info.desc)
        );
      })
    )
  );

  /* Prerequisites checklist */
  const filterDefs = [
    { id: "all", label: t("prereqFilterAll") },
    { id: "blocked", label: t("prereqFilterBlocked") },
    { id: "award", label: t("prereqFilterAward") },
    { id: "todo", label: t("prereqFilterTodo") }
  ];

  const filteredPrereqs = prereqs.filter((p) => {
    if (state.prereqFilter === "blocked") return p.state === "blocked" || (p.reject_count >= 3 && p.state !== "award");
    if (state.prereqFilter === "award") return p.state === "award";
    if (state.prereqFilter === "todo") return p.state !== "award";
    return true;
  });

  const prereqCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      null,
      el("h2", { class: "card-title" }, t("prereqTitle")),
      el("p", { class: "card-subtitle" }, t("prereqSubtitle"))
    ),
    banner({ variant: "info", text: t("prereqOptionalBanner") }),
    el(
      "div",
      { class: "chip-row" },
      filterDefs.map((f) =>
        el(
          "button",
          {
            type: "button",
            class: `chip ${state.prereqFilter === f.id ? "is-active" : ""}`,
            onClick: () => {
              state.prereqFilter = f.id;
              renderWorkshopsView(container, data);
            }
          },
          f.label
        )
      )
    ),
    filteredPrereqs.length
      ? el(
          "div",
          { class: "stack-sm" },
          filteredPrereqs.map((p) => {
            const isBlocked = p.state === "blocked" || (p.reject_count >= 3 && p.state !== "award");
            const isAward = p.state === "award";
            const stateBadge = isBlocked
              ? badge(t("prereqBlockedBadge"), "danger", true)
              : isAward
                ? badge(t("prereqAward"), "lime-soft", true)
                : p.state === "pending"
                  ? badge(t("prereqPending"), "info")
                  : p.reject_count > 0
                    ? badge(t("prereqReject", { n: p.reject_count }), "warning")
                    : badge(t("prereqNotStarted"), "neutral");

            return el(
              "div",
              { class: `prereq-item ${isBlocked ? "is-blocked" : isAward ? "is-award" : ""}` },
              el(
                "div",
                { class: "row-between" },
                el(
                  "div",
                  { style: { "min-width": "0" } },
                  el("strong", null, `${p.activity_id} · ${p.title}`),
                  el("div", { class: "field-hint" }, `${localizeSkill(p.skill)} · ${p.branch} · ${t("prereqRequiredTag", { level: p.prerequisite_for })}${p.last_date ? ` · ${formatShortDate(p.last_date)}` : ""}`)
                ),
                stateBadge
              ),
              p.wl_feedback
                ? el(
                    "div",
                    { class: isBlocked ? "feedback-quote feedback-quote--danger" : "feedback-quote" },
                    el("strong", null, `${t("wlFeedbackLabel")}: `),
                    p.wl_feedback
                  )
                : null
            );
          })
        )
      : emptyState(t("prereqEmpty"), "", "workshops")
  );

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("workshopsTitle"), t("workshopsSubtitle")),
      blockedSection,
      el(
        "div",
        { class: "grid grid-2" },
        renderWsDetail(data.current, t("wsCurrentTitle"), t("noCurrentWorkshop"), true, !data.next),
        data.next ? renderWsDetail(data.next, t("wsNextTitle"), t("noNextWorkshop"), false) : null
      ),
      historyCard,
      legendCard,
      prereqCard
    )
  );
}

/* =========================================================
 * PAGE 3: ATTENDANCE
 * ========================================================= */
async function loadAttendancePage(container) {
  renderLoadingInto(container);
  try {
    const data = await api.getAttendance();
    if (state.route !== "attendance") return;
    state.cache.attendance = data;
    renderAttendanceView(container, data);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadAttendancePage(container));
  }
}

function renderAttendanceView(container, data) {
  clear(container);
  const s = data.summary || {};
  const records = Array.isArray(data.records) ? data.records : [];
  const filtered = state.attFilter === "dec" ? records.filter((r) => String(r.date).startsWith("2026-12")) : records;
  const pct = Number(s.percentage) || 0;

  const formulaCard = el(
    "section",
    { class: "card stack-sm" },
    el(
      "div",
      { class: "row-between" },
      el("h2", { class: "card-title" }, t("attFormulaTitle")),
      badge(`${pct}%`, pct < 70 ? "warning" : "lime-soft")
    ),
    el("div", { class: "summary-box", style: { "font-weight": "700" } }, t("attFormulaText")),
    el("p", { style: { margin: "0", "font-size": "0.875rem", color: "var(--color-text-secondary)" } }, t("attFormulaNote")),
    el("div", { class: "badge badge-dark tabular", style: { "align-self": "flex-start" } }, t("attFormulaLive", {
      present: s.present ?? 0,
      late: s.late ?? 0,
      total: s.total ?? 0,
      excused: s.excused ?? 0,
      pct
    }))
  );

  const counters = el(
    "div",
    { class: "grid grid-4" },
    [
      { val: s.present ?? 0, label: t("attPresent"), color: "var(--color-lime-ink)" },
      { val: s.late ?? 0, label: t("attLate"), color: "var(--color-warning-ink)" },
      { val: s.absent ?? 0, label: t("attAbsent"), color: "var(--color-danger-ink)" },
      { val: s.excused ?? 0, label: t("attExcused"), color: "var(--color-info-ink)" }
    ].map((c) =>
      el(
        "div",
        { class: "card", style: { padding: "16px" } },
        el("div", { class: "stat-value tabular", style: { color: c.color } }, String(c.val)),
        el("div", { class: "stat-label" }, c.label)
      )
    )
  );

  const freezeBanner = s.freeze_risk
    ? banner({ variant: "danger", title: t("attFreezeWindowTitle"), text: t("attFreezeWindowRisk") })
    : banner({ variant: "lime", title: t("attFreezeWindowTitle"), text: t("attFreezeWindowOk", { n: s.freeze_window_present_or_late ?? 0 }) });

  const decDates = Array.isArray(s.dec_absence_dates) ? s.dec_absence_dates : [];
  const decCard = el(
    "section",
    { class: "card stack-sm" },
    el(
      "div",
      { class: "row-between" },
      el("h2", { class: "card-title" }, t("attDecAbsencesTitle")),
      badge(String(s.dec_absences ?? 0), (s.dec_absences || 0) > 0 ? "danger" : "lime-soft")
    ),
    decDates.length
      ? el("div", { class: "chip-row" }, decDates.map((d) => badge(formatShortDate(d), "danger")))
      : el("p", { class: "card-subtitle" }, t("attDecNone"))
  );

  const tableCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      { class: "row-between" },
      el("h2", { class: "card-title" }, t("attTitle")),
      el(
        "div",
        { class: "chip-row" },
        el(
          "button",
          {
            type: "button",
            class: `chip ${state.attFilter === "all" ? "is-active" : ""}`,
            onClick: () => {
              state.attFilter = "all";
              renderAttendanceView(container, data);
            }
          },
          t("attFilterAll")
        ),
        el(
          "button",
          {
            type: "button",
            class: `chip ${state.attFilter === "dec" ? "is-active" : ""}`,
            onClick: () => {
              state.attFilter = "dec";
              renderAttendanceView(container, data);
            }
          },
          t("attFilterDec")
        )
      )
    ),
    filtered.length
      ? el(
          "table",
          { class: "data-table" },
          el(
            "thead",
            null,
            el(
              "tr",
              null,
              el("th", null, t("attColDate")),
              el("th", null, t("attColKind")),
              el("th", null, t("attColStatus")),
              el("th", null, t("attColNote"))
            )
          ),
          el(
            "tbody",
            null,
            filtered.map((row) =>
              el(
                "tr",
                null,
                el("td", { dataset: { label: t("attColDate") }, class: "tabular" }, el("strong", null, formatShortDate(row.date))),
                el("td", { dataset: { label: t("attColKind") } }, t(`attKinds.${row.kind}`) || row.kind || "—"),
                el("td", { dataset: { label: t("attColStatus") } }, badge(t(`attStatusLabels.${row.status}`) || row.status, attendanceStatusBadgeVariant(row.status))),
                el("td", { dataset: { label: t("attColNote") } }, row.note || "—")
              )
            )
          )
        )
      : emptyState(t("attEmpty"), "", "attendance")
  );

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("attTitle"), t("attSubtitle")),
      freezeBanner,
      counters,
      el("div", { class: "grid grid-2" }, formulaCard, decCard),
      tableCard
    )
  );
}

/* =========================================================
 * PAGE 4: SCHEDULE & INTERACTIVE SVG MAP
 * ========================================================= */
async function loadMapPage(container) {
  renderLoadingInto(container);
  try {
    const [scheduleRes, roomsRes] = await Promise.all([api.getSchedule(), api.getMapRooms()]);
    if (state.route !== "map") return;
    state.cache.schedule = scheduleRes;
    state.cache.rooms = roomsRes.rooms || [];
    renderMapView(container, scheduleRes, state.cache.rooms);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadMapPage(container));
  }
}

function renderMapView(container, scheduleData, rooms) {
  clear(container);
  const entries = Array.isArray(scheduleData.entries) ? scheduleData.entries : [];
  const pending = state.pendingMapTarget;
  state.pendingMapTarget = null;

  const firstEntry = entries[0] || null;
  const initFloor = pending ? Number(pending.floor) : firstEntry ? Number(firstEntry.floor) : 3;
  const initRoom = pending ? String(pending.room) : firstEntry ? String(firstEntry.room) : "SL";

  const scheduleCard = el("section", { class: "card stack" });
  let mapInstance = null;

  function renderScheduleList() {
    clear(scheduleCard);
    scheduleCard.appendChild(
      el(
        "div",
        null,
        el("h2", { class: "card-title" }, t("scheduleListTitle")),
        el(
          "p",
          { class: "card-subtitle" },
          t("scheduleFreshNote", {
            date: formatShortDate(scheduleData.updated_at),
            days: localizeDays(scheduleData.pair_days || ""),
            time: scheduleData.pair_time || ""
          })
        )
      )
    );
    const list = el(
      "div",
      { class: "stack-sm" },
      entries.map((entry) => {
        const isActive = state.selectedScheduleId === entry.id;
        return el(
          "div",
          { class: `schedule-item ${isActive ? "is-selected" : ""}` },
          el(
            "div",
            { class: "row-between" },
            el(
              "div",
              { style: { "min-width": "0" } },
              el("strong", null, entry.title),
              el("div", { class: "field-hint" }, `${localizeDays(entry.days)} · ${entry.time} · ${t("wsFloorRoom", { floor: entry.floor, room: entry.room })}`)
            ),
            entry.type === "sl" ? badge(entry.status, "lime-soft") : renderWorkshopStatusBadge(entry.status)
          ),
          el("p", { style: { margin: "0", "font-size": "0.8125rem", color: "var(--color-text-secondary)" } }, getLang() === "kk" && entry.note_kk ? entry.note_kk : entry.note_ru || ""),
          el(
            "div",
            null,
            el(
              "button",
              {
                type: "button",
                class: "btn btn-dark btn-sm",
                onClick: () => {
                  state.selectedScheduleId = entry.id;
                  renderScheduleList();
                  if (mapInstance) mapInstance.selectRoom(entry.room, entry.floor, true);
                }
              },
              icon("pin", 15),
              t("showOnMap")
            )
          )
        );
      })
    );
    scheduleCard.appendChild(list);
  }

  mapInstance = createInteractiveMap({
    rooms,
    sessions: entries,
    initialFloor: initFloor,
    initialRoom: initRoom,
    onSelect: (room) => {
      const match = entries.find((e) => String(e.room) === String(room.room) && Number(e.floor) === Number(room.floor));
      state.selectedScheduleId = match ? match.id : null;
      renderScheduleList();
    }
  });

  if (firstEntry && !pending) {
    state.selectedScheduleId = firstEntry.id;
  } else if (pending) {
    const match = entries.find((e) => String(e.room) === String(pending.room) && Number(e.floor) === Number(pending.floor));
    state.selectedScheduleId = match ? match.id : null;
  }
  renderScheduleList();

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("mapTitle"), t("mapSubtitle")),
      el("div", { class: "map-layout" }, mapInstance.root, scheduleCard)
    )
  );
}

/* =========================================================
 * PAGE 5: FRIENDS & PRIVACY
 * ========================================================= */
async function loadFriendsPage(container) {
  renderLoadingInto(container);
  try {
    const [friendsData, settingsData] = await Promise.all([api.getFriends(), api.getSettings()]);
    if (state.route !== "friends") return;
    state.cache.friends = friendsData;
    state.cache.settings = settingsData;
    renderFriendsView(container, friendsData, settingsData);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadFriendsPage(container));
  }
}

function renderFriendsView(container, data, settings) {
  clear(container);
  const accepted = Array.isArray(data.accepted) ? data.accepted : [];
  const incoming = Array.isArray(data.incoming_pending) ? data.incoming_pending : [];
  const outgoing = Array.isArray(data.outgoing_pending) ? data.outgoing_pending : [];
  const blockedList = Array.isArray(data.blocked) ? data.blocked : [];

  const reload = () => loadFriendsPage(container);

  const confirmBlock = (person) => {
    openModal({
      title: t("blockConfirmTitle"),
      body: el("p", { style: { margin: "0", "font-size": "0.9375rem" } }, t("blockConfirmBody", { name: person.name })),
      actions: [
        el("button", { type: "button", class: "btn btn-secondary", onClick: () => closeModal() }, t("cancel")),
        el(
          "button",
          {
            type: "button",
            class: "btn btn-danger-solid",
            onClick: async () => {
              closeModal();
              try {
                await api.blockUser(person.learner_id);
                showToast(t("actionBlocked"));
                reload();
              } catch (err) {
                handleApiError(err);
              }
            }
          },
          t("blockBtn")
        )
      ]
    });
  };

  /* Privacy settings card */
  const makeToggleRow = (id, label, desc, checked, onChange) => {
    const input = el("input", { id, type: "checkbox", checked });
    input.addEventListener("change", () => onChange(input.checked, input));
    return el(
      "div",
      { class: "toggle-row" },
      el("label", { class: "toggle-info", for: id }, el("span", { class: "toggle-label" }, label), el("span", { class: "toggle-desc" }, desc)),
      el("label", { class: "switch" }, input, el("span", { class: "switch-track", "aria-hidden": "true" }))
    );
  };

  const privacyCard = el(
    "section",
    { class: "card stack-sm" },
    el("h2", { class: "card-title" }, t("privacySettingsTitle")),
    makeToggleRow(
      "toggle-hide-strangers",
      t("hideFromStrangersLabel"),
      t("hideFromStrangersDesc"),
      Boolean(settings.hide_from_strangers),
      async (val, input) => {
        try {
          const updated = await api.updateSettings({ ...settings, hide_from_strangers: val, language: getLang() });
          settings.hide_from_strangers = updated.hide_from_strangers;
          showToast(t("saved"));
        } catch (err) {
          input.checked = !val;
          handleApiError(err);
        }
      }
    ),
    makeToggleRow(
      "toggle-hide-absences",
      t("hideAbsencesLabel"),
      t("hideAbsencesDesc"),
      Boolean(settings.hide_absences_from_friends),
      async (val, input) => {
        try {
          const updated = await api.updateSettings({ ...settings, hide_absences_from_friends: val, language: getLang() });
          settings.hide_absences_from_friends = updated.hide_absences_from_friends;
          showToast(t("saved"));
        } catch (err) {
          input.checked = !val;
          handleApiError(err);
        }
      }
    )
  );

  /* Accepted friends — STRICTLY no attendance, absences, or Freeze status! */
  const acceptedCard = el(
    "section",
    { class: "card stack" },
    el("h2", { class: "card-title" }, t("friendsAcceptedTitle", { n: accepted.length })),
    accepted.length
      ? el(
          "div",
          { class: "stack-sm" },
          accepted.map((f) =>
            el(
              "div",
              { class: "friend-card" },
              el(
                "div",
                { class: "friend-main" },
                el("div", { class: "avatar" }, initials(f.name)),
                el(
                  "div",
                  { style: { "min-width": "0" } },
                  el("div", { class: "friend-name" }, f.name),
                  el("div", { class: "friend-meta" }, `${localizeStage(f.stage || "Self-learning")} · ${localizeDays(f.pair_days || "")} ${f.pair_time || ""}`)
                )
              ),
              el(
                "div",
                { class: "row" },
                f.same_day ? badge(t("sameDayBadge"), "lime-soft", true) : null,
                el(
                  "button",
                  { type: "button", class: "btn btn-ghost btn-sm", onClick: () => confirmBlock(f), "aria-label": t("blockBtn") },
                  icon("ban", 15),
                  t("blockBtn")
                )
              )
            )
          )
        )
      : emptyState(t("friendsAcceptedEmpty"), "", "friends")
  );

  /* Incoming pending */
  const incomingCard = el(
    "section",
    { class: "card stack" },
    el("h2", { class: "card-title" }, t("friendsIncomingTitle", { n: incoming.length })),
    incoming.length
      ? el(
          "div",
          { class: "stack-sm" },
          incoming.map((f) =>
            el(
              "div",
              { class: "friend-card" },
              el(
                "div",
                { class: "friend-main" },
                el("div", { class: "avatar avatar--violet" }, initials(f.name)),
                el(
                  "div",
                  { style: { "min-width": "0" } },
                  el("div", { class: "friend-name" }, f.name),
                  el("div", { class: "friend-meta" }, `${localizeStage(f.stage || "")} · ${t("pendingSince", { date: formatShortDate(f.since) })}`)
                )
              ),
              el(
                "div",
                { class: "row" },
                el(
                  "button",
                  {
                    type: "button",
                    class: "btn btn-primary btn-sm",
                    onClick: async () => {
                      try {
                        await api.acceptFriendRequest(f.learner_id);
                        showToast(t("actionAccepted"));
                        reload();
                      } catch (err) {
                        handleApiError(err);
                      }
                    }
                  },
                  t("acceptBtn")
                ),
                el(
                  "button",
                  {
                    type: "button",
                    class: "btn btn-secondary btn-sm",
                    onClick: async () => {
                      try {
                        await api.declineFriendRequest(f.learner_id);
                        showToast(t("actionDeclined"));
                        reload();
                      } catch (err) {
                        handleApiError(err);
                      }
                    }
                  },
                  t("declineBtn")
                ),
                el(
                  "button",
                  { type: "button", class: "btn btn-danger btn-sm", onClick: () => confirmBlock(f) },
                  t("blockBtn")
                )
              )
            )
          )
        )
      : emptyState(t("friendsIncomingEmpty"), "", "info")
  );

  /* Outgoing & Blocked */
  const outgoingCard = el(
    "section",
    { class: "card stack-sm" },
    el("h2", { class: "card-title" }, t("friendsOutgoingTitle", { n: outgoing.length })),
    outgoing.length
      ? outgoing.map((f) =>
          el(
            "div",
            { class: "friend-card" },
            el(
              "div",
              { class: "friend-main" },
              el("div", { class: "avatar avatar--violet" }, initials(f.name)),
              el(
                "div",
                null,
                el("div", { class: "friend-name" }, f.name),
                el("div", { class: "friend-meta" }, t("sentSince", { date: formatShortDate(f.since) }))
              )
            ),
            badge("Pending", "neutral")
          )
        )
      : emptyState(t("friendsOutgoingEmpty"), "", "clock")
  );

  const blockedCard = el(
    "section",
    { class: "card stack-sm" },
    el("h2", { class: "card-title" }, t("friendsBlockedTitle", { n: blockedList.length })),
    blockedList.length
      ? blockedList.map((f) =>
          el(
            "div",
            { class: "friend-card" },
            el(
              "div",
              { class: "friend-main" },
              el("div", { class: "avatar", style: { background: "var(--color-danger-soft)", color: "var(--color-danger-ink)" } }, initials(f.name)),
              el("div", { class: "friend-name" }, f.name)
            ),
            el(
              "button",
              {
                type: "button",
                class: "btn btn-secondary btn-sm",
                onClick: async () => {
                  try {
                    await api.unblockUser(f.learner_id);
                    showToast(t("actionUnblocked"));
                    reload();
                  } catch (err) {
                    handleApiError(err);
                  }
                }
              },
              t("unblockBtn")
            )
          )
        )
      : emptyState(t("friendsBlockedEmpty"), "", "shield")
  );

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("friendsTitle"), t("friendsSubtitle")),
      banner({ variant: "lime", text: t("friendsPrivacyNote") }),
      el("div", { class: "grid grid-2" }, acceptedCard, privacyCard),
      incomingCard,
      el("div", { class: "grid grid-2" }, outgoingCard, blockedCard)
    )
  );
}

/* =========================================================
 * PAGE 6: PARENTS & SECURITY
 * ========================================================= */
async function loadParentLinksPage(container) {
  renderLoadingInto(container);
  try {
    const [linksRes, summaryRes] = await Promise.all([
      api.getParentLinks(),
      api.getWeeklySummary(getLang())
    ]);
    if (state.route !== "parent") return;
    state.cache.parentLinks = linksRes.links || [];
    state.cache.weeklySummary = summaryRes;
    renderParentLinksView(container, state.cache.parentLinks, summaryRes);
  } catch (err) {
    const msg = handleApiError(err, true);
    if (state.user) renderErrorInto(container, msg, () => loadParentLinksPage(container));
  }
}

function renderParentLinksView(container, links, weeklySummary) {
  clear(container);
  const reload = () => loadParentLinksPage(container);

  /* Create parent link form */
  const labelInput = el("input", {
    id: "pl-label",
    type: "text",
    class: "input",
    maxLength: 60,
    placeholder: t("linkLabelPlaceholder")
  });
  const expirySelect = el(
    "select",
    { id: "pl-expiry", class: "select" },
    el("option", { value: "7" }, t("expiryDays", { n: 7 })),
    el("option", { value: "14", selected: true }, t("expiryDays", { n: 14 })),
    el("option", { value: "30" }, t("expiryDays", { n: 30 }))
  );

  const scopeCheckboxes = ALL_SCOPES.map((scope) => {
    const cb = el("input", {
      type: "checkbox",
      value: scope,
      checked: ["summary", "attendance", "workshops", "coach"].includes(scope)
    });
    return { scope, cb, node: el("label", { class: "check-tile" }, cb, el("span", null, t(`scopes.${scope}`))) };
  });

  const createErrorSlot = el("div");
  const createForm = el(
    "form",
    {
      class: "stack",
      onSubmit: async (e) => {
        e.preventDefault();
        clear(createErrorSlot);
        const label = labelInput.value.trim();
        const scopes = scopeCheckboxes.filter((s) => s.cb.checked).map((s) => s.scope);
        if (!label) {
          createErrorSlot.appendChild(banner({ variant: "warning", text: t("enterLinkLabel") }));
          return;
        }
        if (!scopes.length) {
          createErrorSlot.appendChild(banner({ variant: "warning", text: t("selectAtLeastOneScope") }));
          return;
        }
        try {
          const res = await api.createParentLink({
            label,
            expires_in_days: Number(expirySelect.value),
            scopes
          });
          const fullUrl = res.url
            ? /^https?:\/\//i.test(res.url)
              ? res.url
              : new URL(res.url, window.location.href).href
            : new URL(`parent.html?token=${encodeURIComponent(res.raw_token || "")}`, window.location.href).href;

          labelInput.value = "";
          openModal({
            title: t("onceModalTitle"),
            body: el(
              "div",
              { class: "stack" },
              banner({ variant: "warning", text: t("onceModalWarn") }),
              el("div", { class: "once-url-box" }, fullUrl)
            ),
            actions: [
              el(
                "a",
                {
                  class: "btn btn-secondary",
                  href: res.url || `parent.html?token=${encodeURIComponent(res.raw_token || "")}`,
                  target: "_blank",
                  rel: "noopener noreferrer"
                },
                icon("link", 16),
                t("openPreviewBtn")
              ),
              el(
                "button",
                {
                  type: "button",
                  class: "btn btn-primary",
                  onClick: async () => {
                    const ok = await copyText(fullUrl);
                    showToast(ok ? t("copied") : t("copyFailed"), !ok);
                  }
                },
                icon("copy", 16),
                t("copyLinkBtn")
              ),
              el("button", { type: "button", class: "btn btn-dark", onClick: () => closeModal() }, t("close"))
            ],
            onClose: reload
          });
        } catch (err) {
          const msg = handleApiError(err, true);
          createErrorSlot.appendChild(banner({ variant: "danger", text: msg }));
        }
      }
    },
    createErrorSlot,
    el(
      "div",
      { class: "grid grid-2" },
      el("div", { class: "field" }, el("label", { class: "label", for: "pl-label" }, t("linkLabelField")), labelInput),
      el("div", { class: "field" }, el("label", { class: "label", for: "pl-expiry" }, t("linkExpiryField")), expirySelect)
    ),
    el(
      "div",
      { class: "field" },
      el("span", { class: "label" }, t("scopesLabel")),
      el("div", { class: "checks-grid" }, scopeCheckboxes.map((s) => s.node))
    ),
    el("div", null, el("button", { type: "submit", class: "btn btn-primary" }, icon("plus", 18), t("createLinkBtn")))
  );

  const createCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      null,
      el("h2", { class: "card-title" }, t("createLinkTitle")),
      el("p", { class: "card-subtitle" }, t("createLinkSubtitle"))
    ),
    createForm
  );

  /* Existing links responsive table */
  const linksCard = el(
    "section",
    { class: "card stack" },
    el("h2", { class: "card-title" }, t("linksListTitle")),
    links.length
      ? el(
          "table",
          { class: "data-table" },
          el(
            "thead",
            null,
            el(
              "tr",
              null,
              el("th", null, t("linksColLabel")),
              el("th", null, t("linksColStatus")),
              el("th", null, t("linksColExpires")),
              el("th", null, t("linksColViews")),
              el("th", null, t("linksColScopes")),
              el("th", null, "")
            )
          ),
          el(
            "tbody",
            null,
            links.map((lk) => {
              const statusVar = lk.status === "active" ? "lime-soft" : lk.status === "revoked" ? "danger" : "neutral";
              return el(
                "tr",
                null,
                el("td", { dataset: { label: t("linksColLabel") } }, el("strong", null, lk.label)),
                el("td", { dataset: { label: t("linksColStatus") } }, badge(t(`linkStatuses.${lk.status}`) || lk.status, statusVar)),
                el("td", { dataset: { label: t("linksColExpires") }, class: "tabular" }, formatShortDate(lk.expires_at)),
                el("td", { dataset: { label: t("linksColViews") }, class: "tabular" }, String(lk.views ?? 0)),
                el(
                  "td",
                  { dataset: { label: t("linksColScopes") } },
                  el("div", { class: "chip-row" }, (lk.scopes || []).map((sc) => badge(sc, "violet")))
                ),
                el(
                  "td",
                  { class: "cell-actions" },
                  lk.status === "active"
                    ? el(
                        "button",
                        {
                          type: "button",
                          class: "btn btn-danger btn-sm",
                          onClick: () => {
                            openModal({
                              title: t("revokeConfirmTitle"),
                              body: el("p", { style: { margin: "0" } }, t("revokeConfirmBody", { label: lk.label })),
                              actions: [
                                el("button", { type: "button", class: "btn btn-secondary", onClick: () => closeModal() }, t("cancel")),
                                el(
                                  "button",
                                  {
                                    type: "button",
                                    class: "btn btn-danger-solid",
                                    onClick: async () => {
                                      closeModal();
                                      try {
                                        await api.revokeParentLink(lk.link_id);
                                        showToast(t("linkRevokedToast"));
                                        reload();
                                      } catch (err) {
                                        handleApiError(err);
                                      }
                                    }
                                  },
                                  t("revokeBtn")
                                )
                              ]
                            });
                          }
                        },
                        t("revokeBtn")
                      )
                    : el("span", { class: "field-hint" }, "—")
                )
              );
            })
          )
        )
      : emptyState(t("linksEmpty"), "", "link")
  );

  /* Weekly summary card (S22) */
  const summaryCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      { class: "row-between" },
      el(
        "div",
        null,
        el("h2", { class: "card-title" }, t("weeklyCardTitle")),
        el("p", { class: "card-subtitle" }, t("weeklyCardSub"))
      ),
      badge(weeklySummary.period || t("todayLabel"), "dark")
    ),
    el("pre", { class: "summary-box" }, weeklySummary.text || ""),
    el(
      "div",
      null,
      el(
        "button",
        {
          type: "button",
          class: "btn btn-dark",
          onClick: async () => {
            const ok = await copyText(weeklySummary.text || "");
            showToast(ok ? t("copied") : t("copyFailed"), !ok);
          }
        },
        icon("copy", 18),
        t("copyWeeklyBtn")
      )
    )
  );

  /* Change password form (S19) */
  const curPwd = el("input", { id: "pwd-cur", type: "password", class: "input", autocomplete: "current-password", required: true });
  const newPwd = el("input", { id: "pwd-new", type: "password", class: "input", autocomplete: "new-password", minLength: 8, required: true });
  const repPwd = el("input", { id: "pwd-rep", type: "password", class: "input", autocomplete: "new-password", minLength: 8, required: true });
  const pwdFeedback = el("div");

  const pwdCard = el(
    "section",
    { class: "card stack" },
    el(
      "div",
      null,
      el("h2", { class: "card-title" }, t("changePwdTitle")),
      el("p", { class: "card-subtitle" }, t("changePwdSub"))
    ),
    el(
      "form",
      {
        class: "stack",
        onSubmit: async (e) => {
          e.preventDefault();
          clear(pwdFeedback);
          if (newPwd.value.length < 8) {
            pwdFeedback.appendChild(banner({ variant: "warning", text: t("pwdTooShort") }));
            return;
          }
          if (newPwd.value !== repPwd.value) {
            pwdFeedback.appendChild(banner({ variant: "warning", text: t("pwdMismatch") }));
            return;
          }
          try {
            await api.changePassword(curPwd.value, newPwd.value);
            curPwd.value = "";
            newPwd.value = "";
            repPwd.value = "";
            pwdFeedback.appendChild(banner({ variant: "lime", text: t("pwdUpdated") }));
            showToast(t("pwdUpdated"));
          } catch (err) {
            const msg = handleApiError(err, true);
            pwdFeedback.appendChild(banner({ variant: "danger", text: msg }));
          }
        }
      },
      pwdFeedback,
      el("div", { class: "field" }, el("label", { class: "label", for: "pwd-cur" }, t("currentPwdLabel")), curPwd),
      el(
        "div",
        { class: "grid grid-2" },
        el("div", { class: "field" }, el("label", { class: "label", for: "pwd-new" }, t("newPwdLabel")), newPwd),
        el("div", { class: "field" }, el("label", { class: "label", for: "pwd-rep" }, t("repeatPwdLabel")), repPwd)
      ),
      el("div", null, el("button", { type: "submit", class: "btn btn-dark" }, icon("lock", 16), t("changePwdBtn")))
    )
  );

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("parentTitle"), t("parentSubtitle")),
      createCard,
      linksCard,
      summaryCard,
      pwdCard
    )
  );
}

/* =========================================================
 * PAGE 7: SMART ASSISTANT (0 API keys)
 * ========================================================= */
function loadAssistantPage(container) {
  clear(container);

  if (state.chatMessages.length === 0) {
    state.chatMessages.push({ role: "bot", text: t("assistantWelcome") });
  }

  const messagesBox = el("div", { class: "chat-messages", role: "log", "aria-live": "polite" });
  const input = el("input", {
    type: "text",
    class: "input",
    placeholder: t("assistantInputPlaceholder"),
    maxLength: 300,
    "aria-label": t("assistantInputPlaceholder")
  });
  const sendBtn = el("button", { type: "submit", class: "btn btn-violet" }, icon("send", 18), t("assistantSend"));

  function renderMessages() {
    clear(messagesBox);
    for (const msg of state.chatMessages) {
      messagesBox.appendChild(
        el("div", { class: msg.role === "user" ? "chat-bubble chat-bubble--user" : "chat-bubble chat-bubble--bot" }, msg.text)
      );
    }
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  async function submitQuestion(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    state.chatMessages.push({ role: "user", text: clean });
    input.value = "";
    sendBtn.disabled = true;
    renderMessages();
    try {
      const res = await api.askAssistant(clean, getLang());
      state.chatMessages.push({ role: "bot", text: res.answer || "—" });
    } catch (err) {
      const msg = handleApiError(err, true);
      state.chatMessages.push({ role: "bot", text: msg });
    } finally {
      sendBtn.disabled = false;
      renderMessages();
    }
  }

  const chips = el(
    "div",
    { class: "chip-row" },
    tList("assistantChips").map((q) =>
      el(
        "button",
        {
          type: "button",
          class: "chip chip--violet",
          onClick: () => submitQuestion(q)
        },
        q
      )
    )
  );

  const form = el(
    "form",
    {
      class: "chat-form",
      onSubmit: (e) => {
        e.preventDefault();
        submitQuestion(input.value);
      }
    },
    input,
    sendBtn
  );

  renderMessages();

  container.appendChild(
    el(
      "div",
      { class: "stack" },
      renderPageHeader(t("assistantTitle"), t("assistantSubtitle"), badge("0 API keys", "violet")),
      el("section", { class: "card chat-card" }, chips, messagesBox, form)
    )
  );
}

bootstrap();
