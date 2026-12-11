// Mapping Little Jamaica: the layout shell.
//
// State is small: which narrative (none = base mode), which stop, and which
// pip's detail is open. Everything on screen is drawn from it by render().
// What differs between narratives lives in js/narratives/ ("personalities");
// the words and colours live in data/.

import { SITE, PALETTES } from "../data/site.js";
import { NARRATIVES } from "../data/narratives.js";
import { createMap } from "./map.js";
import { createDetail } from "./detail.js";
import { showStreetView, hideStreetView } from "./streetview.js";
import { personalityFor } from "./narratives/index.js";
import { openLayer, replaceTop, closeLayer, closeTop, isOpen, top } from "./layers.js";
import { h, toast } from "./ui.js";

const $ = (id) => document.getElementById(id);
const phoneQuery = window.matchMedia("(max-width: 899.98px)");
const isPhone = () => phoneQuery.matches;

// ---- Data -------------------------------------------------------------------

// Every pip as an "entry": the pip plus where it belongs.
const ENTRIES = [];
NARRATIVES.forEach((narrative) => {
  narrative.stops.forEach((stop, stopIndex) => {
    for (const pip of stop.pips || []) ENTRIES.push({ pip, narrative, stop, stopIndex });
  });
});
// The first entry of each place (pips share a place through `place` in
// data/narratives.js) is its "primary": base mode draws only that one.
const seenPlaces = new Set();
for (const e of ENTRIES) {
  const key = e.pip.place;
  e.primary = !key || !seenPlaces.has(key);
  if (key) seenPlaces.add(key);
}
const ENTRY_BY_ID = new Map();
for (const e of ENTRIES) {
  if (ENTRY_BY_ID.has(e.pip.id)) console.warn(`Duplicate pip id "${e.pip.id}" in data/narratives.js`);
  ENTRY_BY_ID.set(e.pip.id, e);
}

const paletteOf = (narrative) => PALETTES[narrative ? narrative.palette : "base"] || PALETTES.base;

// ---- State ------------------------------------------------------------------

const state = {
  narrativeIndex: -1, // -1 is base mode
  stopIndex: 0,
  detailId: null,
};

const narrative = () => NARRATIVES[state.narrativeIndex] || null;

// One context object handed to personalities. Getters keep it current, so
// handlers created in an earlier render still see the latest state.
const ctx = {
  get narrative() { return narrative(); },
  get narrativeIndex() { return state.narrativeIndex; },
  get narratives() { return NARRATIVES; },
  get stopIndex() { return state.stopIndex; },
  get stop() { const n = narrative(); return n ? n.stops[state.stopIndex] : null; },
  get nextNarrative() { return NARRATIVES[state.narrativeIndex + 1] || null; },
  get scroller() { return $("panel-main"); },
  get allEntries() { return ENTRIES; },
  entries(stopIndex) {
    const n = narrative();
    return ENTRIES.filter((e) => e.narrative === n && e.stopIndex === stopIndex);
  },
  paletteOf,
  pipColor: (entry) => paletteOf(entry.narrative).pip,
  actions: null, // filled in below
};

// ---- DOM --------------------------------------------------------------------

const panelMain = $("panel-main");
const slot = $("slot");
const caption = $("caption");
const captionTitle = $("caption-title");
const captionSub = $("caption-sub");
const tourNav = $("tour-nav");
const street = $("street");
const streetStatus = $("street-status");

const map = createMap($("map"), {
  onPick: (id) => { const e = ENTRY_BY_ID.get(id); if (e) actions.openPip(e); },
  onEmptyClick: () => { if (isOpen("detail")) closeLayer("detail"); },
  onError: (text) => { const m = $("msg"); m.textContent = text; m.hidden = false; },
});

const detail = createDetail($("detail"), {
  onBack: () => closeLayer("detail"),
  onStreetView: (entry) => actions.openStreetView(entry),
  isPhone,
});

// ---- Rendering --------------------------------------------------------------

let rendered = { narrativeIndex: null, personality: null };

function applyPalette() {
  const name = narrative() ? narrative().palette : "base";
  const p = paletteOf(narrative());
  const root = document.documentElement.style;
  const vars = {
    bg: p.bg, surface: p.surface, raised: p.raised, line: p.line, ink: p.ink, muted: p.muted,
    accent: p.accent, "accent-ink": p.accentInk, pip: p.pip, "map-bg": p.mapBg,
  };
  for (const [k, v] of Object.entries(vars)) root.setProperty(`--${k}`, v);
  document.body.dataset.palette = name;
  document.querySelector('meta[name="theme-color"]').setAttribute("content", p.bg);
  map.setBackground(p.mapBg);
}

function renderTourNav() {
  const inTour = state.narrativeIndex >= 0;
  tourNav.hidden = !inTour;
  $("leave-tour").hidden = !inTour;
  if (!inTour) return;
  tourNav.querySelector("ol").replaceChildren(...NARRATIVES.map((n, i) =>
    h("li", {}, h("button", {
      type: "button", class: "tour-pill",
      style: { "--dot": paletteOf(n).pip },
      "aria-current": i === state.narrativeIndex ? "true" : null,
      onclick: () => actions.enterNarrative(n.id, 0),
    }, h("span", { class: "dot", "aria-hidden": "true" }), n.title))));
}

function renderCaption(personality) {
  const c = personality.caption(ctx);
  captionTitle.textContent = c.title;
  captionSub.textContent = c.subtitle || "";
}

function updatePips() {
  const personality = personalityFor(narrative());
  const p = paletteOf(narrative());
  map.setPips(ENTRIES.map((entry) => {
    const selected = entry.pip.id === state.detailId;
    const s = selected ? { show: true, emphasis: "selected" } : personality.pipStyle(entry, ctx);
    return {
      pip: entry.pip,
      style: { show: s.show, emphasis: s.emphasis || "normal", color: ctx.pipColor(entry), labelBg: p.bg, labelInk: p.ink },
    };
  }));
}

// Full render when the narrative changes; a cheap update when only the stop does.
function render() {
  const personality = personalityFor(narrative());
  const sameNarrative = rendered.narrativeIndex === state.narrativeIndex;
  if (sameNarrative && personality.update) {
    personality.update(ctx);
  } else {
    if (!sameNarrative && rendered.personality && rendered.personality.destroy) rendered.personality.destroy();
    applyPalette();
    renderTourNav();
    panelMain.replaceChildren(personality.column(ctx));
    slot.replaceChildren(personality.slot(ctx));
    if (!sameNarrative) panelMain.scrollTop = 0;
    if (personality.mounted) personality.mounted(ctx);
  }
  rendered = { narrativeIndex: state.narrativeIndex, personality };
  renderCaption(personality);
  updatePips();
}

// ---- Layers: menu (phone), detail, street view ------------------------------

let savedCamera = null; // camera before a pip was opened, to return to
let lastOpener = null;  // element focused when the detail opened

function hideDetailUI() {
  if (state.detailId == null) return;
  detail.hide();
  $("panel").inert = false;
  state.detailId = null;
  updatePips();
  if (savedCamera) map.restoreCamera(savedCamera);
  savedCamera = null;
  if (lastOpener && lastOpener.isConnected && !isPhone()) lastOpener.focus({ preventScroll: true });
  lastOpener = null;
}

// Leave the detail because the tour is moving on: don't fly the camera back.
function leaveDetail() {
  if (state.detailId == null) return;
  savedCamera = null;
  lastOpener = null;
  hideDetailUI();
  closeLayer("detail");
}

function showMenu() {
  if (isOpen("menu")) return;
  document.body.dataset.view = "menu";
  openLayer("menu", () => { document.body.dataset.view = "map"; });
  requestAnimationFrame(() => $("panel-main").focus({ preventScroll: true }));
}

function toMapOnPhone() {
  if (isOpen("menu")) closeLayer("menu");
}

// ---- Actions ----------------------------------------------------------------

const actions = {
  startTour() {
    actions.enterNarrative(NARRATIVES[0].id, 0);
  },

  enterNarrative(id, stopIndex = 0) {
    const i = NARRATIVES.findIndex((n) => n.id === id);
    if (i < 0) return;
    leaveDetail();
    toMapOnPhone();
    state.narrativeIndex = i;
    state.stopIndex = stopIndex;
    render();
    map.flyToStop(ctx.stop);
    if (!isPhone()) panelMain.querySelector(".narrative-title")?.focus({ preventScroll: true });
  },

  goStop(i) {
    const n = narrative();
    if (!n || i < 0 || i >= n.stops.length) return;
    leaveDetail();
    toMapOnPhone();
    state.stopIndex = i;
    render();
    map.flyToStop(ctx.stop);
  },

  next() { actions.goStop(state.stopIndex + 1); },
  prev() { actions.goStop(state.stopIndex - 1); },

  exitTour() {
    leaveDetail();
    toMapOnPhone();
    state.narrativeIndex = -1;
    state.stopIndex = 0;
    render();
    map.home();
  },

  openPip(entry) {
    const already = state.detailId != null;
    if (!already) {
      savedCamera = map.saveCamera();
      lastOpener = document.activeElement;
    }
    state.detailId = entry.pip.id;
    const personality = personalityFor(narrative());
    detail.show(entry, personality.backLabel ? personality.backLabel(ctx) : defaultBackLabel());
    $("panel").inert = !isPhone(); // on desktop the detail covers the column
    map.flyToPip(entry.pip);
    updatePips();

    if (already && isOpen("detail")) {
      toMapOnPhone(); // menu was above the open detail
    } else if (top() === "menu") {
      replaceTop("detail", hideDetailUI);
      document.body.dataset.view = "map";
    } else {
      openLayer("detail", hideDetailUI);
    }
  },

  openStreetView(entry) {
    if (isOpen("street")) return;
    street.hidden = false;
    document.body.classList.add("street-open");
    streetStatus.textContent = "Loading the view from the street…";
    streetStatus.hidden = false;
    $("street-title").textContent = entry.pip.name;
    openLayer("street", () => {
      street.hidden = true;
      document.body.classList.remove("street-open");
      hideStreetView();
      $("detail").querySelector(".btn.primary")?.focus({ preventScroll: true });
    });
    $("street-close").focus({ preventScroll: true });
    showStreetView($("street-pano"), entry.pip)
      .then(() => { streetStatus.hidden = true; })
      .catch((err) => {
        console.warn(err);
        streetStatus.textContent = err.message || "The view from the street could not be loaded.";
      });
  },
};
ctx.actions = actions;

function defaultBackLabel() {
  const n = narrative();
  if (!n) return "Back to all places";
  return `Back to ${n.title}, stop ${state.stopIndex + 1}`;
}

// ---- Wiring -----------------------------------------------------------------

// The caption opens the menu view on phone; on desktop it is just a label.
function syncCaptionRole() {
  if (isPhone()) {
    caption.removeAttribute("tabindex");
    caption.setAttribute("aria-label", `${captionTitle.textContent}. Open the menu`);
    caption.disabled = false;
  } else {
    caption.setAttribute("tabindex", "-1");
    caption.removeAttribute("aria-label");
  }
}
caption.addEventListener("click", () => { if (isPhone()) showMenu(); });
new MutationObserver(syncCaptionRole).observe(captionTitle, { childList: true, characterData: true, subtree: true });
phoneQuery.addEventListener("change", () => {
  syncCaptionRole();
  $("panel").inert = !isPhone() && state.detailId != null;
});

$("show-map").addEventListener("click", () => closeLayer("menu"));
$("leave-tour").addEventListener("click", () => actions.exitTour());
$("street-close").addEventListener("click", () => closeLayer("street"));
$("recentre").addEventListener("click", () => map.home());
$("add-place").addEventListener("click", () => toast("Adding places is coming soon."));

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented) return;
  if (top()) { e.preventDefault(); closeTop(); }
});

// Wordmark in the column header.
$("panel-wordmark").replaceChildren(...SITE.wordmark.map((line) => h("span", {}, line)));
$("panel-wordmark").setAttribute("aria-label", SITE.wordmark.join(" "));

document.body.dataset.view = "map"; // phone opens on the map view
render();
syncCaptionRole();

// If the tour started before the 3D tiles were ready, catch the camera up.
map.ready.then(() => {
  if (state.detailId != null) {
    const e = ENTRY_BY_ID.get(state.detailId);
    if (e) map.flyToPip(e.pip);
  } else if (narrative()) {
    map.flyToStop(ctx.stop);
  }
}).catch(() => {});
