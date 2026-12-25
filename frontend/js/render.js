/* Safe DOM rendering helpers — STRICTLY no innerHTML / inline handlers / unsafe URLs */

const SVG_NS = "http://www.w3.org/2000/svg";

export function safeUrl(url) {
  if (typeof url !== "string") return "#";
  const trimmed = url.trim();
  if (!trimmed) return "#";
  if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../") || trimmed.startsWith("?") || trimmed.startsWith("#")) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9._-]+\.html(\?.*)?(#.*)?$/.test(trimmed)) {
    return trimmed;
  }
  if (/^assets\/[a-zA-Z0-9._/-]+$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    return "#";
  }
  return "#";
}

function appendChildren(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === true) continue;
    if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

export function el(tag, attrs = null, ...children) {
  const node = document.createElement(tag);
  if (attrs && typeof attrs === "object") {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key.toLowerCase().startsWith("on")) {
        if (typeof value === "function") {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        }
        continue;
      }
      if (key === "class" || key === "className") {
        node.className = String(value);
      } else if (key === "dataset" && typeof value === "object") {
        for (const [dk, dv] of Object.entries(value)) {
          if (dv != null) node.dataset[dk] = String(dv);
        }
      } else if (key === "style" && typeof value === "object") {
        for (const [sk, sv] of Object.entries(value)) {
          if (sv != null) node.style.setProperty(sk, String(sv));
        }
      } else if (key === "href" || key === "src") {
        node.setAttribute(key, safeUrl(String(value)));
      } else if (value === true) {
        if (key === "checked" || key === "disabled" || key === "required" || key === "selected" || key === "readOnly") {
          node[key] = true;
        }
        node.setAttribute(key, key === "aria-expanded" ? "true" : "");
      } else if (key === "value") {
        node.value = String(value);
      } else if (key === "checked" || key === "disabled" || key === "required" || key === "selected" || key === "readOnly") {
        node[key] = Boolean(value);
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

export function svgEl(tag, attrs = null, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs && typeof attrs === "object") {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key.toLowerCase().startsWith("on")) continue;
      node.setAttribute(key, String(value));
    }
  }
  appendChildren(node, children);
  return node;
}

export function clear(node) {
  if (node) node.replaceChildren();
}

/* Crisp offline vector icons built via svgEl (zero innerHTML) */
const ICON_PATHS = {
  brand: [
    ["circle", { cx: 12, cy: 12, r: 9, fill: "none", stroke: "currentColor", "stroke-width": 2.4 }],
    ["circle", { cx: 12, cy: 12, r: 3.4, fill: "currentColor" }]
  ],
  home: [
    ["path", { d: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" }]
  ],
  workshops: [
    ["rect", { x: 3, y: 4, width: 18, height: 14, rx: 2.5 }],
    ["path", { d: "M8 21h8M12 18v3M8 10h8M8 14h5" }]
  ],
  attendance: [
    ["rect", { x: 3, y: 4, width: 18, height: 17, rx: 2.5 }],
    ["path", { d: "M8 2v4M16 2v4M3 9h18M9 14l2 2 4-4" }]
  ],
  map: [
    ["path", { d: "M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z" }],
    ["path", { d: "M9 3v15M15 6v15" }]
  ],
  friends: [
    ["circle", { cx: 9, cy: 8, r: 3.5 }],
    ["path", { d: "M2.5 20a6.5 6.5 0 0 1 13 0" }],
    ["circle", { cx: 17, cy: 9, r: 2.5 }],
    ["path", { d: "M16 14.2a5 5 0 0 1 5.5 4.8" }]
  ],
  shield: [
    ["path", { d: "M12 2l8 3.5v6c0 5.2-3.4 9.1-8 10.5-4.6-1.4-8-5.3-8-10.5v-6L12 2z" }],
    ["path", { d: "M9 12l2 2 4-4" }]
  ],
  assistant: [
    ["path", { d: "M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" }],
    ["path", { d: "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" }]
  ],
  logout: [
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }],
    ["path", { d: "M16 17l5-5-5-5M21 12H9" }]
  ],
  eye: [
    ["path", { d: "M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" }],
    ["circle", { cx: 12, cy: 12, r: 3 }]
  ],
  eyeOff: [
    ["path", { d: "M3 3l18 18" }],
    ["path", { d: "M10.6 10.6a3 3 0 0 0 4 4" }],
    ["path", { d: "M9.4 5.2A10.7 10.7 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3.2 4.1" }],
    ["path", { d: "M6.5 6.6A17.7 17.7 0 0 0 2 12s3.8 7 10 7a9.8 9.8 0 0 0 4.6-1.1" }]
  ],
  copy: [
    ["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }],
    ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]
  ],
  check: [
    ["path", { d: "M5 12.5l4.5 4.5L19 7.5" }]
  ],
  alert: [
    ["path", { d: "M10.3 3.9L1.8 18.5a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" }],
    ["path", { d: "M12 9v4M12 17h.01" }]
  ],
  info: [
    ["circle", { cx: 12, cy: 12, r: 9 }],
    ["path", { d: "M12 11v5M12 8h.01" }]
  ],
  lock: [
    ["rect", { x: 4, y: 11, width: 16, height: 10, rx: 2 }],
    ["path", { d: "M8 11V7a4 4 0 0 1 8 0v4" }]
  ],
  pin: [
    ["path", { d: "M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z" }],
    ["circle", { cx: 12, cy: 10, r: 2.5 }]
  ],
  chevronRight: [
    ["path", { d: "M9 6l6 6-6 6" }]
  ],
  menu: [
    ["circle", { cx: 6, cy: 12, r: 1.4, fill: "currentColor" }],
    ["circle", { cx: 12, cy: 12, r: 1.4, fill: "currentColor" }],
    ["circle", { cx: 18, cy: 12, r: 1.4, fill: "currentColor" }]
  ],
  send: [
    ["path", { d: "M22 2L11 13" }],
    ["path", { d: "M22 2l-7 20-4-9-9-4 20-7z" }]
  ],
  link: [
    ["path", { d: "M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11 4.9" }],
    ["path", { d: "M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1L13 19.1" }]
  ],
  clock: [
    ["circle", { cx: 12, cy: 12, r: 9 }],
    ["path", { d: "M12 7v5l3.5 2" }]
  ],
  close: [
    ["path", { d: "M6 6l12 12M18 6L6 18" }]
  ],
  ban: [
    ["circle", { cx: 12, cy: 12, r: 9 }],
    ["path", { d: "M5.7 5.7l12.6 12.6" }]
  ],
  plus: [
    ["path", { d: "M12 5v14M5 12h14" }]
  ]
};

export function icon(name, size = 20) {
  const defs = ICON_PATHS[name] || ICON_PATHS.info;
  const svg = svgEl("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  });
  for (const [tag, attrs] of defs) {
    svg.appendChild(svgEl(tag, attrs));
  }
  return svg;
}

export function badge(text, variant = "neutral", withDot = false, title = "") {
  return el(
    "span",
    { class: `badge badge-${variant}`, title: title || null },
    withDot ? el("span", { class: "status-dot", "aria-hidden": "true" }) : null,
    String(text)
  );
}

export function banner({ variant = "info", title = "", text = "", action = null }) {
  const ic = variant === "danger" || variant === "warning" ? "alert" : "info";
  return el(
    "div",
    { class: `banner banner-${variant}`, role: variant === "danger" ? "alert" : "status" },
    el("div", { class: "banner-icon" }, icon(ic, 20)),
    el(
      "div",
      { class: "banner-body" },
      title ? el("p", { class: "banner-title" }, title) : null,
      text ? el("p", { class: "banner-text" }, text) : null,
      action ? el("div", { style: { "margin-top": "10px" } }, action) : null
    )
  );
}

export function emptyState(title, desc, iconName = "info") {
  return el(
    "div",
    { class: "empty-state" },
    icon(iconName, 28),
    el("p", { class: "empty-title" }, title),
    desc ? el("p", { class: "empty-desc" }, desc) : null
  );
}

export function attendanceRing(pct, caption = "", options = {}) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const threshold = options.threshold ?? 70;
  const freezeRisk = Boolean(options.freezeRisk);
  const size = 132;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  let color = "#8bf57a";
  if (freezeRisk || clamped < 50) {
    color = "#ef4444";
  } else if (clamped < threshold) {
    color = "#f59e0b";
  }

  /* Position threshold tick marker at 70% clockwise starting from 12 o'clock (-90deg) */
  const angleRad = ((threshold / 100) * 360 - 90) * (Math.PI / 180);
  const innerR = radius - stroke / 2 - 2;
  const outerR = radius + stroke / 2 + 2;
  const cx = size / 2;
  const cy = size / 2;

  const svg = svgEl(
    "svg",
    {
      width: size,
      height: size,
      viewBox: `0 0 ${size} ${size}`,
      role: "img",
      "aria-label": `${clamped}%`
    },
    svgEl("circle", {
      cx, cy, r: radius,
      fill: "none",
      stroke: "#e2e8e5",
      "stroke-width": stroke
    }),
    svgEl("circle", {
      cx, cy, r: radius,
      fill: "none",
      stroke: color,
      "stroke-width": stroke,
      "stroke-linecap": "round",
      "stroke-dasharray": circumference.toFixed(2),
      "stroke-dashoffset": dashOffset.toFixed(2),
      transform: `rotate(-90 ${cx} ${cy})`
    }),
    svgEl("line", {
      x1: (cx + innerR * Math.cos(angleRad)).toFixed(2),
      y1: (cy + innerR * Math.sin(angleRad)).toFixed(2),
      x2: (cx + outerR * Math.cos(angleRad)).toFixed(2),
      y2: (cy + outerR * Math.sin(angleRad)).toFixed(2),
      stroke: "#0f1b20",
      "stroke-width": 3,
      "stroke-linecap": "round"
    })
  );

  return el(
    "div",
    { class: "ring-wrap" },
    svg,
    el(
      "div",
      { class: "ring-center" },
      el("span", { class: "ring-pct tabular" }, `${clamped}%`),
      caption ? el("span", { class: "ring-caption" }, caption) : null
    )
  );
}

export function langSwitcher(currentLang, onSwitch, isLight = false) {
  return el(
    "div",
    {
      class: isLight ? "lang-switch lang-switch--light" : "lang-switch",
      role: "group",
      "aria-label": "Language"
    },
    el(
      "button",
      {
        type: "button",
        class: `lang-btn ${currentLang === "ru" ? "is-active" : ""}`,
        "aria-pressed": currentLang === "ru" ? "true" : "false",
        onClick: () => onSwitch("ru")
      },
      "RU"
    ),
    el(
      "button",
      {
        type: "button",
        class: `lang-btn ${currentLang === "kk" ? "is-active" : ""}`,
        "aria-pressed": currentLang === "kk" ? "true" : "false",
        onClick: () => onSwitch("kk")
      },
      "KZ"
    )
  );
}

export function brandLogo(title, subtitle) {
  return el(
    "div",
    { class: "brand" },
    el("span", { class: "brand-mark" }, icon("brand", 20)),
    el(
      "span",
      { class: "brand-text" },
      el("span", { class: "brand-title" }, title),
      subtitle ? el("span", { class: "brand-sub" }, subtitle) : null
    )
  );
}

export function showToast(message, isError = false) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const item = el(
    "div",
    { class: isError ? "toast toast--error" : "toast", role: isError ? "alert" : "status" },
    String(message)
  );
  region.appendChild(item);
  window.setTimeout(() => {
    item.remove();
  }, 3200);
}

let activeModalCleanup = null;

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (root) clear(root);
  if (typeof activeModalCleanup === "function") {
    const fn = activeModalCleanup;
    activeModalCleanup = null;
    fn();
  }
}

export function openModal({ title, body, actions = [], onClose = null }) {
  closeModal();
  const root = document.getElementById("modal-root");
  if (!root) return;

  const prevFocus = document.activeElement;
  const onKeyDown = (e) => {
    if (e.key === "Escape") closeModal();
  };
  document.addEventListener("keydown", onKeyDown);

  const panel = el(
    "div",
    { class: "modal-panel", role: "dialog", "aria-modal": "true", "aria-label": title },
    el(
      "div",
      { class: "row-between" },
      el("h2", { class: "modal-title" }, title),
      el(
        "button",
        {
          type: "button",
          class: "icon-btn icon-btn--light",
          "aria-label": "Close",
          onClick: () => closeModal()
        },
        icon("close", 20)
      )
    ),
    body,
    actions.length ? el("div", { class: "row", style: { "justify-content": "flex-end" } }, actions) : null
  );

  const backdrop = el(
    "div",
    {
      class: "modal-backdrop",
      onClick: (e) => {
        if (e.target === backdrop) closeModal();
      }
    },
    panel
  );

  root.appendChild(backdrop);

  activeModalCleanup = () => {
    document.removeEventListener("keydown", onKeyDown);
    if (prevFocus && typeof prevFocus.focus === "function") {
      try {
        prevFocus.focus();
      } catch {
        /* ignore */
      }
    }
    if (typeof onClose === "function") onClose();
  };
}

export async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(String(text));
      return true;
    } catch {
      /* fallback below */
    }
  }
  try {
    const area = document.createElement("textarea");
    area.value = String(text);
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

export function initials(fullName) {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "T";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function workshopStatusBadgeVariant(status) {
  switch (status) {
    case "Complete":
      return "lime-soft";
    case "Ongoing":
      return "violet-solid";
    case "Subscribed":
      return "violet";
    case "Participated":
      return "info";
    case "Incomplete":
      return "warning";
    case "Withdrawn":
      return "neutral";
    default:
      return "neutral";
  }
}

export function attendanceStatusBadgeVariant(status) {
  switch (status) {
    case "present":
      return "lime-soft";
    case "late":
      return "warning";
    case "absent":
      return "danger";
    case "excused":
      return "info";
    default:
      return "neutral";
  }
}
