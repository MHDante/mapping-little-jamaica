// The pip detail view. One element, placed by CSS: on desktop it covers the
// left column; on phone it is a bottom sheet that replaces the bottom widget
// and can be dragged up (or scrolled) to see more.

import { h, linkList } from "./ui.js";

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

  // Handles: the grip and the header bar (including the back button: a press
  // that moves drags the sheet, a press that doesn't is an ordinary click).
  // With a mouse, the content of a collapsed sheet is a handle too, so a
  // press-and-drag there grows the sheet instead of selecting text. Touch on
  // the content scrolls natively; the scroll listener below expands it.
  const MOVE_THRESHOLD = 5;
  const top = root.querySelector(".detail-top");

  function onDown(e) {
    if (!isPhone() || drag) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const inContent = scroll.contains(e.target);
    if (inContent) {
      if (e.pointerType !== "mouse" || root.classList.contains("expanded")) return;
      if (e.target.closest("button, a, input, select, textarea, label")) return;
    }
    const onButton = !!e.target.closest("button");
    // Stop the browser starting a text selection (or a native image drag).
    if (!onButton) e.preventDefault();
    drag = {
      y: e.clientY, h: root.getBoundingClientRect().height, moved: false, id: e.pointerId,
      handle: e.currentTarget, onButton, inContent,
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - e.clientY;
    if (!drag.moved) {
      if (Math.abs(dy) < MOVE_THRESHOLD) return;
      drag.moved = true;
      root.classList.add("dragging");
      document.body.classList.add("sheet-dragging");
      window.getSelection()?.removeAllRanges();
      try { drag.handle.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    }
    e.preventDefault();
    const vh = window.innerHeight;
    // Never taller than the expanded height (the space above the sheet's bottom edge).
    const maxH = Math.min(vh * EXPANDED, root.getBoundingClientRect().bottom - 48);
    root.style.height = `${Math.min(maxH, Math.max(vh * 0.2, drag.h + dy))}px`;
  }
  function endDrag() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    root.classList.remove("dragging");
    document.body.classList.remove("sheet-dragging");
    const d = drag;
    drag = null;
    return d;
  }
  function onCancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag();
    if (d.moved) setExpanded(root.classList.contains("expanded"));
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag();
    if (!d.moved) {
      // A tap on the grip or bar toggles; a tap on a button is its own click;
      // a click in the content is just a click.
      if (!d.onButton && !d.inContent) setExpanded(!root.classList.contains("expanded"));
      return;
    }
    // A drag that started on a button must not also click it.
    if (d.onButton) {
      const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      root.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => root.removeEventListener("click", swallow, { capture: true }), 300);
    }
    const vh = window.innerHeight;
    const hNow = root.getBoundingClientRect().height;
    if (hNow < vh * 0.3) { root.style.height = ""; onBack(); return; } // dragged down: close
    setExpanded(hNow > vh * (COLLAPSED + EXPANDED) / 2);
  }
  for (const handle of [grip, top, scroll]) handle.addEventListener("pointerdown", onDown);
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
      const when = pip.yearLabel || (pip.year != null ? String(pip.year) : "");
      // replaceChildren would print a null as the text "null": filter them out.
      scroll.replaceChildren(...[
        h("p", { class: "kicker" }, narrative.title, stop ? ` · ${stop.title}` : "",
          when ? ` · ${when}` : ""),
        h("h2", { id: "detail-title", tabindex: "-1" }, pip.name),
        pip.summary ? h("p", { class: "summary" }, pip.summary) : null,
        h("button", { type: "button", class: "btn primary wide", onclick: () => onStreetView(entry) },
          "View from the street"),
        // replaceChildren does not flatten arrays (it would print
        // "[object HTMLParagraphElement]"), so spread them in.
        ...description.map((p) => h("p", {}, p)),
        facts.length
          ? h("section", { class: "facts" }, h("h3", {}, "Factoids"), h("ul", {}, facts.map((f) => h("li", {}, f))))
          : null,
        // Pictures and sources live on other sites: links only, never embedded.
        pip.links && pip.links.length
          ? h("section", { class: "sources" }, h("h3", {}, "Pictures and sources"),
              h("p", { class: "sources-note" }, "These open on other websites."),
              linkList(pip.links))
          : null,
      ].filter(Boolean));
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
