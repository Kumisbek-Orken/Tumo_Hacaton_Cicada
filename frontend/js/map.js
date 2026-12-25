/* Interactive SVG map engine for TUMO Astana Floors 2 & 3 (viewBox 1000x1000).
 * Uses safe <img> for base SVG floor plans + interactive SVG overlay zones using
 * exact cx, cy, w, h, angle from rooms.csv — zero innerHTML, 100% click/keyboard accessible.
 */

import { getLang, t } from "./i18n.js";
import { badge, clear, el, icon, svgEl } from "./render.js";

const FLOOR_ASSETS = {
  2: "/assets/map_floor2.svg",
  3: "/assets/map_floor3.svg"
};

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
  if (raw === "SL") return "Зона SL";
  if (raw === "SL2") return "Зона SL2";
  if (raw === "Robotics") return "Robotics";
  return raw;
}

function roomKindLabel(room) {
  if (isSlRoom(room)) return t("roomKindSl");
  if (isWorkshopRoom(room)) return t("roomKindWs");
  return t("roomKindCafe");
}

function roomRouteText(room) {
  if (getLang() === "kk" && room.how_to_get_kk) return room.how_to_get_kk;
  return room.how_to_get || "";
}

export function createInteractiveMap({ rooms = [], sessions = [], initialFloor = 3, initialRoom = null, onSelect = null }) {
  let currentFloor = initialFloor === 2 ? 2 : 3;
  let selectedRoomKey = null;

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

  const baseImg = el("img", {
    class: "map-base-img",
    src: FLOOR_ASSETS[currentFloor],
    alt: currentFloor === 2 ? t("floor2") : t("floor3")
  });

  const overlaySvg = svgEl("svg", {
    class: "map-overlay-svg",
    viewBox: "0 0 1000 1000",
    role: "group",
    "aria-label": t("mapTitle")
  });

  const mapStage = el("div", { class: "map-stage" }, baseImg, overlaySvg);
  const infoCard = el("div", { class: "card", id: "map-room-info" });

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
        selectedRoomKey = key;
        renderOverlay();
        renderInfo();
        if (typeof onSelect === "function") onSelect(room);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectedRoomKey = key;
          renderOverlay();
          renderInfo();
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
  });

  floor3Btn.addEventListener("click", () => {
    currentFloor = 3;
    renderFloorButtons();
    renderOverlay();
  });

  renderFloorButtons();
  renderOverlay();
  renderInfo();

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
        el("span", { class: "field-hint" }, t("mapHint"))
      ),
      mapStage,
      el(
        "div",
        { class: "map-legend" },
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "#c084fc" } }), t("mapLegendWs")),
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "#8bf57a" } }), t("mapLegendSl")),
        el("span", null, el("span", { class: "map-legend-dot", style: { background: "#0f1b20" } }), t("mapLegendSelected"))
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
      mapStage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (typeof onSelect === "function") onSelect(found);
    return true;
  }

  return { root, selectRoom };
}
