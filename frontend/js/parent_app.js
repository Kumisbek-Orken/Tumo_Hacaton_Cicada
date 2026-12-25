/* Read-only Public Parent Viewer (parent.html).
 * Security:
 * - Reads token strictly from /parent/{token} or ?token=... (never localStorage!).
 * - Zero usernames, learner IDs, friends, or edit controls.
 * - Mock preview buttons visible ONLY when APP_CONFIG.USE_MOCK === true.
 */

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
  el,
  icon,
  langSwitcher,
  openModal,
  workshopStatusBadgeVariant
} from "./render.js";

const root = document.getElementById("parent-app");

let activeToken = "";
let activePayload = null;
let activeError = null;
let isLoading = false;

function extractTokenFromLocation() {
  const pathMatch = /\/parent\/([^/?#]+)/.exec(window.location.pathname || "");
  if (pathMatch && pathMatch[1]) {
    try {
      return decodeURIComponent(pathMatch[1]);
    } catch {
      return pathMatch[1];
    }
  }
  const params = new URLSearchParams(window.location.search || "");
  return (params.get("token") || "").trim();
}

function parseUserLinkOrToken(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed, window.location.origin);
    const qp = parsed.searchParams.get("token");
    if (qp) return qp.trim();
    const pm = /\/parent\/([^/?#]+)/.exec(parsed.pathname);
    if (pm && pm[1]) return decodeURIComponent(pm[1]);
  } catch {
    /* treat as raw token below */
  }
  const clean = trimmed.replace(/\s+/g, "");
  return /^[a-zA-Z0-9._-]+$/.test(clean) ? clean : "";
}

function navigateToToken(token) {
  if (!token) return;
  if (APP_CONFIG.USE_MOCK) {
    const url = `parent.html?token=${encodeURIComponent(token)}`;
    window.history.replaceState({}, "", url);
    activeToken = token;
    loadView();
  } else {
    window.location.assign(`/parent/${encodeURIComponent(token)}`);
  }
}

function renderWorkshopStatusBadge(status) {
  const info = workshopStatusInfo(status);
  return badge(info.label, workshopStatusBadgeVariant(status), false, info.title);
}

function openAnotherChildModal() {
  const input = el("input", {
    type: "text",
    class: "input",
    placeholder: t("parentAnotherPlaceholder"),
    "aria-label": t("parentAnotherTitle")
  });
  const errBox = el("div");

  const form = el(
    "form",
    {
      class: "stack",
      onSubmit: (e) => {
        e.preventDefault();
        clear(errBox);
        const token = parseUserLinkOrToken(input.value);
        if (!token) {
          errBox.appendChild(banner({ variant: "warning", text: t("parentInvalidInput") }));
          return;
        }
        closeModal();
        navigateToToken(token);
      }
    },
    el("p", { style: { margin: "0", "font-size": "0.875rem", color: "var(--color-text-secondary)" } }, t("parentAnotherDesc")),
    errBox,
    input,
    el(
      "div",
      { class: "row", style: { "justify-content": "flex-end" } },
      el("button", { type: "button", class: "btn btn-secondary", onClick: () => closeModal() }, t("cancel")),
      el("button", { type: "submit", class: "btn btn-primary" }, t("parentAnotherSubmit"))
    )
  );

  openModal({ title: t("parentAnotherTitle"), body: form });
}

function switchLanguage(lang) {
  setLang(lang);
  render();
}

async function loadView() {
  activeError = null;
  activePayload = null;
  if (!activeToken) {
    if (APP_CONFIG.USE_MOCK) {
      activeToken = "demo-active-ta2018";
    } else {
      isLoading = false;
      render();
      return;
    }
  }
  isLoading = true;
  render();
  try {
    activePayload = await api.getPublicParentView(activeToken);
  } catch (err) {
    activeError = {
      status: err && err.status,
      code: err && err.error_code,
      message: translateError(err && err.error_code, err && err.message)
    };
  } finally {
    isLoading = false;
    render();
  }
}

function renderHeader() {
  return el(
    "header",
    { class: "parent-header" },
    el(
      "div",
      { class: "parent-header-inner" },
      el(
        "div",
        { class: "row", style: { gap: "10px" } },
        brandLogo(t("brandTitle"), t("parentReadOnlyBadge")),
        APP_CONFIG.USE_MOCK ? badge(t("demoMode"), "violet-solid") : null
      ),
      el(
        "div",
        { class: "row", style: { gap: "8px" } },
        el(
          "button",
          {
            type: "button",
            class: "btn btn-secondary btn-sm",
            style: { background: "rgba(255,255,255,0.1)", color: "#fff", "border-color": "rgba(255,255,255,0.22)" },
            onClick: openAnotherChildModal
          },
          icon("friends", 16),
          t("parentOpenAnotherBtn")
        ),
        langSwitcher(getLang(), switchLanguage, false)
      )
    )
  );
}

function renderMockPreviewBar() {
  if (!APP_CONFIG.USE_MOCK) return null;
  return el(
    "section",
    { class: "demo-box", style: { "margin-bottom": "16px" } },
    el(
      "div",
      { class: "row-between" },
      el("strong", { style: { "font-size": "0.8125rem" } }, t("parentMockPreviewTitle")),
      badge(t("demoMode"), "violet-solid")
    ),
    el(
      "div",
      { class: "chip-row" },
      el(
        "button",
        {
          type: "button",
          class: `chip ${activeToken === "demo-active-ta2018" ? "is-active" : ""}`,
          onClick: () => navigateToToken("demo-active-ta2018")
        },
        t("parentPreviewActive")
      ),
      el(
        "button",
        {
          type: "button",
          class: `chip ${activeToken === "demo-revoked" ? "is-active" : ""}`,
          onClick: () => navigateToToken("demo-revoked")
        },
        t("parentPreviewRevoked")
      ),
      el(
        "button",
        {
          type: "button",
          class: `chip ${activeToken === "demo-expired" ? "is-active" : ""}`,
          onClick: () => navigateToToken("demo-expired")
        },
        t("parentPreviewExpired")
      )
    )
  );
}

function renderContent() {
  if (isLoading) {
    return el("div", { class: "loading-wrap" }, el("div", { class: "spinner", "aria-hidden": "true" }), el("span", null, t("loading")));
  }
  if (!activeToken) {
    return el(
      "section",
      { class: "card stack" },
      banner({ variant: "info", title: t("parentNoTokenTitle"), text: t("parentNoTokenDesc") }),
      el("div", null, el("button", { type: "button", class: "btn btn-dark", onClick: openAnotherChildModal }, t("parentOpenAnotherBtn")))
    );
  }
  if (activeError) {
    return el(
      "section",
      { class: "card stack" },
      banner({
        variant: "danger",
        title: activeError.status ? `HTTP ${activeError.status} · ${activeError.code}` : activeError.code,
        text: activeError.message
      }),
      el("div", null, el("button", { type: "button", class: "btn btn-dark", onClick: openAnotherChildModal }, t("parentOpenAnotherBtn")))
    );
  }

  const p = activePayload;
  const scopes = Array.isArray(p.scopes) ? p.scopes : [];
  const has = (sc) => scopes.includes(sc);

  const hero = el(
    "section",
    { class: "card card-hero stack-sm" },
    el(
      "div",
      { class: "row-between" },
      el(
        "div",
        null,
        el("h1", { class: "hero-greeting" }, p.learner_display_name || "TUMO Learner"),
        el("p", { class: "card-subtitle" }, `${p.label || t("parentPageTitle")} · ${localizeStage(p.stage || "")}`)
      ),
      badge(t("parentReadOnlyBadge"), "lime", true)
    ),
    el(
      "div",
      { class: "row", style: { "margin-top": "6px" } },
      badge(t("parentExpiresLabel", { date: formatShortDate(p.expires_at) }), "dark"),
      badge(t("scheduleUpdated", { date: formatShortDate(p.updated_at) }), "dark")
    ),
    el("div", { class: "chip-row", style: { "margin-top": "6px" } }, scopes.map((sc) => badge(t(`scopes.${sc}`) || sc, "violet")))
  );

  const sections = [];

  if (has("summary") && p.summary) {
    const s = p.summary;
    sections.push(
      el(
        "section",
        { class: "card stack" },
        el(
          "div",
          { class: "row-between" },
          el("h2", { class: "card-title" }, t("scopes.summary")),
          s.status === "Freeze"
            ? badge(t("statusFreeze"), "danger", true)
            : s.freeze_risk
              ? badge(t("statusFreezeRisk"), "warning", true)
              : badge(t("statusActive"), "lime-soft", true)
        ),
        s.freeze_risk ? banner({ variant: "warning", title: t("freezeRiskTitle"), text: t("freezeRiskBody") }) : null,
        el(
          "div",
          { class: "grid grid-3" },
          el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, `${s.attendance_percentage ?? 0}%`), el("div", { class: "stat-label" }, t("attendanceCardTitle"))),
          el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(s.dec_absences ?? 0)), el("div", { class: "stat-label" }, t("decAbsencesLabel"))),
          el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(s.blocked_count ?? 0)), el("div", { class: "stat-label" }, t("blockedCardTitle")))
        ),
        s.onboarding
          ? el("div", { class: "stat-tile" }, el("strong", null, t("onboardingTitle")), el("div", { class: "stat-label" }, t("onboardingProgressText", { done: s.onboarding.completed_orientation, target: s.onboarding.target_orientation })))
          : Array.isArray(s.skills) && s.skills.length
            ? el("div", { class: "chip-row" }, s.skills.map((sk) => badge(localizeSkill(sk), "neutral")))
            : null
      )
    );
  }

  if (has("coach") && p.coach) {
    sections.push(
      el(
        "section",
        { class: "card stack-sm" },
        el("h2", { class: "card-title" }, t("scopes.coach")),
        el(
          "div",
          { class: "grid grid-2" },
          el("div", { class: "stat-tile" }, el("div", { class: "stat-label" }, t("coachLabel")), el("div", { style: { "font-weight": "800", "margin-top": "2px" } }, p.coach.name || "—"), p.coach.assigned_date ? el("div", { class: "field-hint" }, t("coachSince", { date: formatShortDate(p.coach.assigned_date) })) : null),
          el("div", { class: "stat-tile" }, el("div", { class: "stat-label" }, t("pairScheduleLabel")), el("div", { class: "tabular", style: { "font-weight": "800", "margin-top": "2px" } }, `${localizeDays(p.coach.pair_days || "")} · ${p.coach.pair_time || ""}`))
        )
      )
    );
  }

  if (has("attendance") && p.attendance) {
    const sum = p.attendance.summary || {};
    const recs = Array.isArray(p.attendance.records) ? p.attendance.records : [];
    sections.push(
      el(
        "section",
        { class: "card stack" },
        el("h2", { class: "card-title" }, t("scopes.attendance")),
        el(
          "div",
          { class: "ring-layout" },
          attendanceRing(sum.percentage ?? 0, t("thresholdLabel"), { threshold: 70, freezeRisk: Boolean(sum.freeze_risk) }),
          el(
            "div",
            { class: "grid grid-2", style: { flex: "1", "min-width": "180px" } },
            el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(sum.present ?? 0)), el("div", { class: "stat-label" }, t("attPresent"))),
            el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(sum.late ?? 0)), el("div", { class: "stat-label" }, t("attLate"))),
            el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(sum.absent ?? 0)), el("div", { class: "stat-label" }, t("attAbsent"))),
            el("div", { class: "stat-tile" }, el("div", { class: "stat-value tabular" }, String(sum.excused ?? 0)), el("div", { class: "stat-label" }, t("attExcused")))
          )
        ),
        recs.length
          ? el(
              "table",
              { class: "data-table" },
              el("thead", null, el("tr", null, el("th", null, t("attColDate")), el("th", null, t("attColKind")), el("th", null, t("attColStatus")))),
              el(
                "tbody",
                null,
                recs.map((r) =>
                  el(
                    "tr",
                    null,
                    el("td", { dataset: { label: t("attColDate") }, class: "tabular" }, el("strong", null, formatShortDate(r.date))),
                    el("td", { dataset: { label: t("attColKind") } }, t(`attKinds.${r.kind}`) || r.kind || "—"),
                    el("td", { dataset: { label: t("attColStatus") } }, badge(t(`attStatusLabels.${r.status}`) || r.status, attendanceStatusBadgeVariant(r.status)))
                  )
                )
              )
            )
          : null
      )
    );
  }

  if (has("workshops") && p.workshops) {
    const hist = Array.isArray(p.workshops.history) ? p.workshops.history : [];
    sections.push(
      el(
        "section",
        { class: "card stack" },
        el("h2", { class: "card-title" }, t("scopes.workshops")),
        hist.length
          ? el(
              "table",
              { class: "data-table" },
              el("thead", null, el("tr", null, el("th", null, t("wsColTitle")), el("th", null, t("wsColCycle")), el("th", null, t("wsColRoom")), el("th", null, t("wsColStatus")))),
              el(
                "tbody",
                null,
                hist.map((ws) =>
                  el(
                    "tr",
                    null,
                    el("td", { dataset: { label: t("wsColTitle") } }, el("strong", null, ws.title)),
                    el("td", { dataset: { label: t("wsColCycle") } }, localizeCycle(ws.cycle)),
                    el("td", { dataset: { label: t("wsColRoom") } }, t("wsFloorRoom", { floor: ws.floor, room: ws.room })),
                    el("td", { dataset: { label: t("wsColStatus") } }, renderWorkshopStatusBadge(ws.status))
                  )
                )
              )
            )
          : el("p", { class: "card-subtitle" }, t("emptyHistory"))
      )
    );
  }

  if (has("prerequisites") && p.prerequisites) {
    const ps = p.prerequisites.summary || { done: 0, total: 0 };
    const blocked = Array.isArray(p.prerequisites.blocked) ? p.prerequisites.blocked : [];
    const items = Array.isArray(p.prerequisites.items) ? p.prerequisites.items : [];
    sections.push(
      el(
        "section",
        { class: "card stack-sm" },
        el(
          "div",
          { class: "row-between" },
          el("h2", { class: "card-title" }, t("scopes.prerequisites")),
          badge(t("prereqDoneCount", { done: ps.done, total: ps.total }), "violet")
        ),
        blocked.map((b) =>
          banner({
            variant: "danger",
            title: `${t("blockedCardTitle")}: ${b.activity_id} — ${b.title}`,
            text: b.wl_feedback || t("blockedCardAdvice", { coach: p.coach ? p.coach.name : "Learning Coach" })
          })
        ),
        items.length
          ? el(
              "div",
              { class: "chip-row" },
              items.map((it) => {
                const isBlk = it.state === "blocked" || (it.reject_count >= 3 && it.state !== "award");
                const isDone = it.state === "award";
                return badge(
                  `${it.activity_id} · ${it.title}`,
                  isBlk ? "danger" : isDone ? "lime-soft" : "neutral",
                  isDone || isBlk
                );
              })
            )
          : null,
        el("p", { class: "field-hint" }, t("prereqOptionalHint"))
      )
    );
  }

  if (has("schedule") && p.schedule) {
    const entries = Array.isArray(p.schedule.entries) ? p.schedule.entries : [];
    sections.push(
      el(
        "section",
        { class: "card stack" },
        el("h2", { class: "card-title" }, t("scopes.schedule")),
        entries.map((e) =>
          el(
            "div",
            { class: "schedule-item" },
            el(
              "div",
              { class: "row-between" },
              el("strong", null, e.title),
              e.type === "sl" ? badge(e.status, "lime-soft") : renderWorkshopStatusBadge(e.status)
            ),
            el("div", { class: "field-hint" }, `${localizeDays(e.days)} · ${e.time} · ${t("wsFloorRoom", { floor: e.floor, room: e.room })}`)
          )
        )
      )
    );
  }

  return el("div", { class: "stack" }, hero, ...sections);
}

function render() {
  clear(root);
  root.appendChild(
    el(
      "div",
      null,
      renderHeader(),
      el("main", { class: "parent-main" }, renderMockPreviewBar(), renderContent()),
      el("footer", { class: "parent-footer" }, t("parentFooterNote"))
    )
  );
}

loadSavedLang();
activeToken = extractTokenFromLocation();
loadView();
