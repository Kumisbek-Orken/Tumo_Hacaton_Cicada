/* Interactive SVG map engine for TUMO Astana Floors 2 & 3 (viewBox 1000x1000).
 * Uses safe <img> for base SVG floor plans + interactive SVG overlay zones using
 * exact cx, cy, w, h, angle from rooms.csv — zero innerHTML, 100% click/keyboard accessible.
 * Includes zoom (+ / - / Reset / Ctrl+wheel / double-click / pinch), clamped pan, and room focus.
 */

import { getLang, t } from "./i18n.js";
import { badge, clear, el, icon, svgEl } from "./render.js";

const FLOOR_ASSETS = {
  2: "/assets/map_floor2.svg",
  3: "/assets/map_floor3.svg"
};

const MIN_SCALE = 1;
const MAX_SCALE = 2.8;
const ZOOM_STEP = 0.3;

function isKk() {
  return getLang() === "kk";
}

function uiLabel(ru, kk) {
  return isKk() ? kk : ru;
}

function isSlRoom(room) {
  const k = String(room.kind || "").toLowerCase();
  const name = String(room.room || "").toUpperCase();
  return k.includes("самообуч") || k.includes("self") || name === "SL" || name === "SL2";
}

function isWorkshopRoom(room) {
  const k = String(room.kind || "").toLowerCase();
  return k.includes("workshop");
}

function roomDisplayName(room) {
  const raw = String(room.room || "");
  if (/^\d+$/.test(raw)) return `Workshop room ${raw}`;
  if (raw === "SL") return uiLabel("Зона SL", "SL аймағы");
  if (raw === "SL2") return uiLabel("Зона SL2", "SL2 аймағы");
  if (raw === "Robotics") return "Robotics";
  return raw;
}

function roomKindLabel(room) {
  if (isSlRoom(room)) return t("roomKindSl");
  if (isWorkshopRoom(room)) return t("roomKindWs");
  return t("roomKindCafe");
}

function roomRouteText(room) {
  if (isKk() && room.how_to_get_kk) return room.how_to_get_kk;
  return room.how_to_get || "";
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function createInteractiveMap({ rooms = [], sessions = [], initialFloor = 3, initialRoom = null, onSelect = null }) {
  let currentFloor = initialFloor === 2 ? 2 : 3;
  let selectedRoomKey = null;

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let suppressClickUntil = 0;

  const activePointers = new Map();
  let dragStart = null;
  let pinchState = null;

  if (initialRoom) {
    const found = findRoom(initialRoom, initialFloor);
    if (found) {
      currentFloor = Number(found.floor);
      selectedRoomKey = found.svg_id || String(found.room);
    }
  }

  function findRoom(ref, floorHint = null) {
    const clean = String(ref || "").trim().toLowerCase();
    if (!clean) return null;
    if (floorHint != null) {
      const exactFloor = rooms.find(
        (r) =>
          Number(r.floor) === Number(floorHint) &&
          (String(r.room).toLowerCase() === clean || String(r.svg_id || "").toLowerCase() === clean)
      );
      if (exactFloor) return exactFloor;
    }
    return (
      rooms.find(
        (r) =>
          String(r.room).toLowerCase() === clean || String(r.svg_id || "").toLowerCase() === clean
      ) || null
    );
  }

  function getSelectedRoom() {
    if (!selectedRoomKey) return null;
    return rooms.find((r) => (r.svg_id || String(r.room)) === selectedRoomKey) || null;
  }

  const floor2Btn = el("button", { type: "button", class: "segmented-btn" }, t("floor2"));
  const floor3Btn = el("button", { type: "button", class: "segmented-btn" }, t("floor3"));

  function makeZoomBtn(text, ariaLabel, extraStyle = {}) {
    return el(
      "button",
      {
        type: "button",
        "aria-label": ariaLabel,
        style: {
          "min-width": "44px",
          "min-height": "44px",
          padding: "0 12px",
          "border-radius": "var(--radius-md)",
          border: "1px solid var(--color-border-control)",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          "font-size": "0.9375rem",
          "font-weight": "700",
          cursor: "pointer",
          display: "inline-flex",
          "align-items": "center",
          "justify-content": "center",
          ...extraStyle
        }
      },
      text
    );
  }

  const zoomOutBtn = makeZoomBtn("−", uiLabel("Уменьшить карту", "Картаны кішірейту"), { "font-size": "1.25rem" });
  const zoomResetBtn = makeZoomBtn("100%", uiLabel("Сбросить масштаб", "Масштабты қалпына келтіру"), {
    "min-width": "64px",
    "font-size": "0.8125rem",
    background: "var(--color-surface-subtle)"
  });
  const zoomInBtn = makeZoomBtn("+", uiLabel("Приблизить карту", "Картаны үлкейту"), { "font-size": "1.25rem" });
  const focusRoomBtn = makeZoomBtn(
    uiLabel("К кабинету", "Кабинетке"),
    uiLabel("Приблизить к выбранному кабинету", "Таңдалған кабинетке жақындату"),
    { "font-size": "0.8125rem", background: "var(--color-accent)", color: "var(--color-surface)", border: "1px solid var(--color-accent)" }
  );

  const zoomBar = el(
    "div",
    {
      role: "group",
      "aria-label": uiLabel("Масштаб карты", "Карта масштабы"),
      style: {
        display: "flex",
        "align-items": "center",
        gap: "8px",
        "flex-wrap": "wrap"
      }
    },
    zoomOutBtn,
    zoomResetBtn,
    zoomInBtn,
    focusRoomBtn
  );

  const baseImg = el("img", {
    class: "map-base-img",
    src: FLOOR_ASSETS[currentFloor],
    alt: currentFloor === 2 ? t("floor2") : t("floor3"),
    draggable: "false",
    style: {
      "user-select": "none",
      "-webkit-user-drag": "none",
      "pointer-events": "none"
    }
  });

  const overlaySvg = svgEl("svg", {
    class: "map-overlay-svg",
    viewBox: "0 0 1000 1000",
    role: "group",
    "aria-label": t("mapTitle")
  });

  const mapStage = el(
    "div",
    {
      class: "map-stage",
      style: {
        width: "100%",
        margin: "0",
        "transform-origin": "0 0",
        "will-change": "transform",
        transition: "transform 0.2s ease-out"
      }
    },
    baseImg,
    overlaySvg
  );

  const mapViewport = el(
    "div",
    {
      style: {
        position: "relative",
        width: "100%",
        overflow: "hidden",
        "border-radius": "var(--radius-card)",
        border: "1px solid var(--color-border-control)",
        background: "var(--color-bg)",
        "touch-action": "pan-y",
        "user-select": "none",
        "-webkit-user-select": "none"
      }
    },
    mapStage
  );

  const infoCard = el("div", { class: "card", id: "map-room-info" });

  function clampPan() {
    const vw = mapViewport.clientWidth || mapStage.offsetWidth || 0;
    const vh = mapViewport.clientHeight || mapStage.offsetHeight || 0;
    if (vw <= 0 || vh <= 0 || scale <= 1.001) {
      scale = 1;
      tx = 0;
      ty = 0;
      return;
    }
    const minX = vw - vw * scale;
    const minY = vh - vh * scale;
    tx = clamp(tx, minX, 0);
    ty = clamp(ty, minY, 0);
  }

  function applyTransform(animate = true) {
    clampPan();
    mapStage.style.transition = animate ? "transform 0.2s ease-out" : "none";
    mapStage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    mapViewport.style.touchAction = scale > 1.01 ? "none" : "pan-y";
    mapViewport.style.cursor = scale > 1.01 ? (dragStart ? "grabbing" : "grab") : "default";

    zoomResetBtn.textContent = `${Math.round(scale * 100)}%`;
    zoomOutBtn.disabled = scale <= MIN_SCALE + 0.01;
    zoomInBtn.disabled = scale >= MAX_SCALE - 0.01;
    zoomOutBtn.style.opacity = zoomOutBtn.disabled ? "0.45" : "1";
    zoomInBtn.style.opacity = zoomInBtn.disabled ? "0.45" : "1";

    const selected = getSelectedRoom();
    focusRoomBtn.disabled = !selected;
    focusRoomBtn.style.opacity = focusRoomBtn.disabled ? "0.45" : "1";
  }

  function zoomAt(targetScale, originX, originY, animate = true) {
    const nextScale = clamp(targetScale, MIN_SCALE, MAX_SCALE);
    if (nextScale <= MIN_SCALE + 0.01) {
      scale = 1;
      tx = 0;
      ty = 0;
      applyTransform(animate);
      return;
    }
    const contentX = (originX - tx) / scale;
    const contentY = (originY - ty) / scale;
    scale = nextScale;
    tx = originX - contentX * scale;
    ty = originY - contentY * scale;
    applyTransform(animate);
  }

  function zoomByCenter(delta) {
    const vw = mapViewport.clientWidth || 0;
    const vh = mapViewport.clientHeight || 0;
    zoomAt(scale + delta, vw / 2, vh / 2, true);
  }

  function resetZoom(animate = true) {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform(animate);
  }

  function focusOnRoom(room, targetScale = 1.65) {
    if (!room) return;
    if (Number(room.floor) !== currentFloor) {
      currentFloor = Number(room.floor);
      renderFloorButtons();
      renderOverlay();
    }
    window.requestAnimationFrame(() => {
      const vw = mapViewport.clientWidth || mapStage.offsetWidth || 0;
      const vh = mapViewport.clientHeight || mapStage.offsetHeight || 0;
      if (vw <= 0 || vh <= 0) return;
      scale = clamp(Math.max(scale, targetScale), MIN_SCALE, MAX_SCALE);
      const rx = ((Number(room.cx) || 500) / 1000) * vw;
      const ry = ((Number(room.cy) || 500) / 1000) * vh;
      tx = vw / 2 - rx * scale;
      ty = vh / 2 - ry * scale;
      applyTransform(true);
    });
  }

  function localPoint(clientX, clientY) {
    const rect = mapViewport.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function getPinchMetrics() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return null;
    const [p1, p2] = pts;
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    return { dist: Math.max(dist, 1), midX, midY };
  }

  function onPointerMove(e) {
    if (!mapViewport.isConnected) {
      detachWindowPointers();
      return;
    }
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, localPoint(e.clientX, e.clientY));

    if (activePointers.size >= 2) {
      const metrics = getPinchMetrics();
      if (!metrics) return;
      if (!pinchState) {
        pinchState = { dist: metrics.dist, startScale: scale };
      } else {
        const nextScale = pinchState.startScale * (metrics.dist / pinchState.dist);
        suppressClickUntil = Date.now() + 300;
        zoomAt(nextScale, metrics.midX, metrics.midY, false);
      }
      dragStart = null;
      return;
    }

    if (dragStart && e.pointerId === dragStart.pointerId && scale > 1.01) {
      const pt = activePointers.get(e.pointerId);
      const dx = pt.x - dragStart.x;
      const dy = pt.y - dragStart.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStart.moved = true;
        suppressClickUntil = Date.now() + 260;
      }
      if (dragStart.moved) {
        tx = dragStart.startTx + dx;
        ty = dragStart.startTy + dy;
        applyTransform(false);
      }
    }
  }

  function onPointerUp(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;
    if (dragStart && e.pointerId === dragStart.pointerId) {
      dragStart = null;
      applyTransform(false);
    }
    if (activePointers.size === 0) {
      detachWindowPointers();
    }
  }

  let windowListenersAttached = false;
  function attachWindowPointers() {
    if (windowListenersAttached) return;
    windowListenersAttached = true;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  function detachWindowPointers() {
    if (!windowListenersAttached) return;
    windowListenersAttached = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
  }

  mapViewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const pt = localPoint(e.clientX, e.clientY);
    activePointers.set(e.pointerId, pt);
    attachWindowPointers();

    if (activePointers.size === 2) {
      const metrics = getPinchMetrics();
      pinchState = metrics ? { dist: metrics.dist, startScale: scale } : null;
      dragStart = null;
      return;
    }

    if (scale > 1.01) {
      dragStart = {
        pointerId: e.pointerId,
        x: pt.x,
        y: pt.y,
        startTx: tx,
        startTy: ty,
        moved: false
      };
      mapViewport.style.cursor = "grabbing";
    }
  });

  mapViewport.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const pt = localPoint(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      zoomAt(scale * factor, pt.x, pt.y, false);
    },
    { passive: false }
  );

  mapViewport.addEventListener("dblclick", (e) => {
    const pt = localPoint(e.clientX, e.clientY);
    if (scale > 1.05) {
      resetZoom(true);
    } else {
      zoomAt(2.0, pt.x, pt.y, true);
    }
  });

  zoomOutBtn.addEventListener("click", () => zoomByCenter(-ZOOM_STEP));
  zoomInBtn.addEventListener("click", () => zoomByCenter(ZOOM_STEP));
  zoomResetBtn.addEventListener("click", () => resetZoom(true));
  focusRoomBtn.addEventListener("click", () => {
    const room = getSelectedRoom();
    if (room) focusOnRoom(room, 1.85);
  });

  function renderFloorButtons() {
    floor2Btn.classList.toggle("is-active", currentFloor === 2);
    floor3Btn.classList.toggle("is-active", currentFloor === 3);
    floor2Btn.setAttribute("aria-pressed", currentFloor === 2 ? "true" : "false");
    floor3Btn.setAttribute("aria-pressed", currentFloor === 3 ? "true" : "false");
  }

  function renderOverlay() {
    baseImg.setAttribute("src", FLOOR_ASSETS[currentFloor]);
    baseImg.setAttribute("alt", currentFloor === 2 ? t("floor2") : t("floor3"));
    clear(overlaySvg);

    const floorRooms = rooms.filter((r) => Number(r.floor) === currentFloor);
    for (const room of floorRooms) {
      const cx = Number(room.cx) || 0;
      const cy = Number(room.cy) || 0;
      const w = Number(room.w) || 80;
      const h = Number(room.h) || 50;
      const angle = Number(room.angle) || 0;
      const rx = isSlRoom(room) ? 22 : 12;
      const key = room.svg_id || String(room.room);
      const isSelected = key === selectedRoomKey;
      const cls = [
        "map-zone",
        isSlRoom(room) ? "is-sl" : "",
        isWorkshopRoom(room) ? "is-workshop" : "",
        isSelected ? "is-selected" : ""
      ]
        .filter(Boolean)
        .join(" ");

      const group = svgEl(
        "g",
        {
          class: cls,
          transform: `rotate(${angle} ${cx} ${cy})`,
          tabindex: "0",
          role: "button",
          "aria-label": `${roomDisplayName(room)} · ${roomKindLabel(room)}`
        },
        svgEl("rect", {
          class: "map-zone-pulse",
          x: cx - w / 2 - 4,
          y: cy - h / 2 - 4,
          width: w + 8,
          height: h + 8,
          rx: rx + 3
        }),
        svgEl("rect", {
          class: "map-zone-shape",
          x: cx - w / 2,
          y: cy - h / 2,
          width: w,
          height: h,
          rx
        })
      );

      group.addEventListener("click", () => {
        if (Date.now() < suppressClickUntil) return;
        selectedRoomKey = key;
        renderOverlay();
        renderInfo();
        applyTransform(false);
        if (typeof onSelect === "function") onSelect(room);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectedRoomKey = key;
          renderOverlay();
          renderInfo();
          applyTransform(false);
          if (typeof onSelect === "function") onSelect(room);
        }
      });

      overlaySvg.appendChild(group);
    }
  }

  function renderInfo() {
    clear(infoCard);
    const room = getSelectedRoom();
    if (!room) {
      infoCard.appendChild(
        el(
          "div",
          { class: "stack-sm" },
          el("h3", { class: "card-title" }, t("roomSelectedTitle")),
          el("p", { class: "card-subtitle" }, t("roomNoSelection"))
        )
      );
      return;
    }

    const matching = sessions.filter(
      (s) => String(s.room) === String(room.room) && Number(s.floor) === Number(room.floor)
    );
    const kindVariant = isSlRoom(room) ? "lime-soft" : isWorkshopRoom(room) ? "violet" : "neutral";

    infoCard.appendChild(
      el(
        "div",
        { class: "stack-sm" },
        el(
          "div",
          { class: "row-between" },
          el("h3", { class: "card-title" }, roomDisplayName(room)),
          badge(t("roomFloorLabel", { floor: room.floor }), "dark")
        ),
        el("div", { class: "row" }, badge(roomKindLabel(room), kindVariant)),
        el(
          "div",
          { style: { "margin-top": "6px" } },
          el("span", { class: "field-hint", style: { display: "block", "font-weight": "700" } }, t("howToGetLabel")),
          el("p", { style: { margin: "4px 0 0", "font-size": "0.9375rem", "font-weight": "600" } }, roomRouteText(room))
        ),
        isSlRoom(room)
          ? el(
            "div",
            { class: "banner banner-lime", style: { "margin-top": "6px" } },
            el("div", { class: "banner-icon" }, icon("info", 18)),
            el("div", { class: "banner-body" }, el("p", { class: "banner-text" }, t("slFreeSeatingNote")))
          )
          : null,
        matching.length
          ? el(
            "div",
            { class: "stack-sm", style: { "margin-top": "6px" } },
            matching.map((m) =>
              el(
                "div",
                { class: "stat-tile" },
                el("div", { style: { "font-weight": "800", "font-size": "0.875rem" } }, t("roomSessionHere", { title: m.title })),
                el("div", { class: "stat-label" }, `${m.days} · ${m.time}${m.leader ? ` · ${m.leader}` : ""}`)
              )
            )
          )
          : null
      )
    );
  }

  floor2Btn.addEventListener("click", () => {
    currentFloor = 2;
    renderFloorButtons();
    renderOverlay();
    resetZoom(true);
  });

  floor3Btn.addEventListener("click", () => {
    currentFloor = 3;
    renderFloorButtons();
    renderOverlay();
    resetZoom(true);
  });

  renderFloorButtons();
  renderOverlay();
  renderInfo();
  applyTransform(false);

  const zoomHint = el(
    "span",
    { class: "field-hint" },
    uiLabel(
      "Масштаб: кнопки + / −, двойной клик или щипок двумя пальцами.",
      "Масштаб: + / − батырмалары, екі рет басу немесе екі саусақпен жақындату."
    )
  );

  const root = el(
    "div",
    { class: "stack" },
    el(
      "div",
      { class: "card stack" },
      el(
        "div",
        { class: "map-toolbar" },
        el("div", { class: "segmented", role: "group", "aria-label": t("mapTitle") }, floor2Btn, floor3Btn),
        zoomBar
      ),
      zoomHint,
      mapViewport,
      el(
        "div",
        { class: "map-legend" },
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "var(--color-accent-rare)" } }), t("mapLegendWs")),
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "var(--color-accent)" } }), t("mapLegendSl")),
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "var(--color-text)" } }), t("mapLegendSelected"))
      )
    ),
    infoCard
  );

  function selectRoom(roomRef, floorHint = null, scrollIntoView = false) {
    const found = findRoom(roomRef, floorHint);
    if (!found) return false;
    currentFloor = Number(found.floor);
    selectedRoomKey = found.svg_id || String(found.room);
    renderFloorButtons();
    renderOverlay();
    renderInfo();
    if (scrollIntoView) {
      mapViewport.scrollIntoView({ behavior: "smooth", block: "center" });
      focusOnRoom(found, 1.65);
    } else {
      applyTransform(false);
    }
    if (typeof onSelect === "function") onSelect(found);
    return true;
  }

  return { root, selectRoom };
}