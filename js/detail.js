// The pip detail view. One element, placed by CSS: on desktop it covers the
// left column; on phone it is a bottom sheet that replaces the bottom widget
// and can be dragged up (or scrolled) to see more.

import { h, placeholderImage } from "./ui.js";

export function createDetail(root, { onBack, onStreetView, isPhone }) {
  const backLabel = h("span", {});
  const backButton = h("button", { type: "button", class: "btn ghost back", onclick: () => onBack() },
    h("span", { "aria-hidden": "true" }, "← "), backLabel);
  const grip = h("div", { class: "sheet-grip", "aria-hidden": "true" }, h("span", { class: "grip-bar" }));
  const scroll = h("div", { class: "detail-scroll" });
  root.replaceChildren(grip, h("div", { class: "detail-top" }, backButton), scroll);

  // ---- Phone sheet: drag the grip / top bar to resize ------------------------
  const COLLAPSED = 0.46; // fraction of the viewport height
  const EXPANDED = 0.9;
  let drag = null;

  function setExpanded(on) {
    root.classList.toggle("expanded", on);
    root.style.height = "";
  }

  function onDown(e) {
    if (!isPhone() || e.target.closest("button")) return;
    drag = { y: e.clientY, h: root.getBoundingClientRect().height, moved: false, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    root.classList.add("dragging");
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) > 4) drag.moved = true;
    const vh = window.innerHeight;
    root.style.height = `${Math.min(vh * EXPANDED, Math.max(vh * 0.2, drag.h + dy))}px`;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    root.classList.remove("dragging");
    const vh = window.innerHeight;
    const hNow = root.getBoundingClientRect().height;
    const wasMoved = drag.moved;
    drag = null;
    if (!wasMoved) { setExpanded(!root.classList.contains("expanded")); return; } // a tap toggles
    if (hNow < vh * 0.3) { root.style.height = ""; onBack(); return; }           // flicked down: close
    setExpanded(hNow > vh * (COLLAPSED + EXPANDED) / 2);
  }
  for (const handle of [grip, root.querySelector(".detail-top")]) {
    handle.addEventListener("pointerdown", onDown);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
  }
  // Scrolling the content of a collapsed sheet grows it.
  scroll.addEventListener("scroll", () => {
    if (isPhone() && scroll.scrollTop > 24 && !root.classList.contains("expanded")) setExpanded(true);
  }, { passive: true });

  return {
    show(entry, back) {
      const { pip, narrative, stop } = entry;
      backLabel.textContent = back;
      const facts = pip.facts || [];
      const description = [].concat(pip.description || []);
      scroll.replaceChildren(
        placeholderImage(pip.id, "Placeholder image"),
        h("p", { class: "kicker" }, narrative.title, stop ? ` · ${stop.title}` : "",
          pip.year != null ? ` · ${pip.year}` : ""),
        h("h2", { id: "detail-title", tabindex: "-1" }, pip.name),
        pip.summary ? h("p", { class: "summary" }, pip.summary) : null,
        h("button", { type: "button", class: "btn primary wide", onclick: () => onStreetView(entry) },
          "View from the street"),
        description.map((p) => h("p", {}, p)),
        facts.length
          ? h("section", { class: "facts" }, h("h3", {}, "Factoids"), h("ul", {}, facts.map((f) => h("li", {}, f))))
          : null,
        h("section", { class: "gallery" }, h("h3", {}, "Pictures"),
          h("div", { class: "gallery-grid" },
            [1, 2, 3, 4].map((n) => placeholderImage(`${pip.id}-${n}`, `Placeholder picture ${n}`)))),
      );
      scroll.scrollTop = 0;
      setExpanded(false);
      root.hidden = false;
      document.body.classList.add("detail-open");
      root.querySelector("#detail-title").focus({ preventScroll: true });
    },
    hide() {
      root.hidden = true;
      document.body.classList.remove("detail-open");
      setExpanded(false);
    },
    get open() {
      return !root.hidden;
    },
  };
}
