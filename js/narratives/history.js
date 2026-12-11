// History: stops are eras. The bottom slot is a timeline scrubber instead of
// previous / next. Dragging the scrubber scrolls the eras in the column in
// step; clicking an era moves the scrubber. Pips are listed in time order.

import { h, pipList, nextId, eventList } from "../ui.js";
import { narrativeHeader, endOffer } from "./shared.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// DOM nodes kept between renders so update() can patch instead of rebuild.
let els = {};
let dragging = false;

function eraTop(scroller, i) {
  const section = scroller.querySelector(`.era[data-stop="${i}"]`);
  if (!section) return 0;
  const offset = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  return Math.max(0, scroller.scrollTop + offset - 8);
}

// v is a fractional era index: 1.5 is half way between era 2 and era 3.
function scrollToEra(scroller, v, smooth) {
  const i = Math.floor(v);
  const f = v - i;
  const a = eraTop(scroller, i);
  const b = f > 0 ? eraTop(scroller, i + 1) : a;
  scroller.scrollTo({ top: a + (b - a) * f, behavior: smooth && !reducedMotion.matches ? "smooth" : "auto" });
}

function markActive(i) {
  if (!els.column) return;
  for (const section of els.column.querySelectorAll(".era")) {
    const on = Number(section.dataset.stop) === i;
    section.classList.toggle("current", on);
    section.querySelector(".era-head").setAttribute("aria-current", on ? "step" : "false");
  }
}

const byYear = (a, b) => (a.pip.year ?? 0) - (b.pip.year ?? 0) || a.pip.name.localeCompare(b.pip.name);

export const historyEras = {
  column(ctx) {
    const searchId = nextId("search");
    const eras = ctx.narrative.stops.map((era, i) =>
      h("section", { class: "era" + (i === ctx.stopIndex ? " current" : ""), dataset: { stop: i } },
        h("button", {
          type: "button", class: "era-head",
          "aria-current": i === ctx.stopIndex ? "step" : "false",
          onclick: () => ctx.actions.goStop(i),
        },
          h("span", { class: "era-title" }, era.title),
          era.years ? h("span", { class: "era-years" }, era.years) : null),
        h("p", {}, era.text),
        pipList({
          label: `Places, ${era.title}`,
          entries: ctx.entries(i),
          sort: byYear,
          meta: (e) => e.pip.yearLabel || (e.pip.year != null ? String(e.pip.year) : ""),
          onOpen: ctx.actions.openPip,
          searchable: false,
        }),
        eventList(era.events, "Also in this era, not on the map"),
      ));

    // One search box across all eras.
    const input = h("input", { type: "search", id: searchId, class: "search", placeholder: "Search places", autocomplete: "off" });
    const empty = h("p", { class: "empty", hidden: true }, "No places match.");
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      for (const li of els.column.querySelectorAll(".pip-list li")) {
        const match = !q || li.dataset.name.includes(q);
        li.hidden = !match;
        if (match) shown++;
      }
      empty.hidden = shown > 0;
    });

    els.column = h("div", { class: "narrative-column history-column" },
      narrativeHeader(ctx),
      h("label", { class: "visually-hidden", for: searchId }, "Search places in History"),
      input,
      empty,
      eras,
      h("div", { class: "era-spacer", "aria-hidden": "true" }),
    );
    return els.column;
  },

  mounted(ctx) {
    scrollToEra(ctx.scroller, ctx.stopIndex, false);
  },

  slot(ctx) {
    const n = ctx.narrative.stops.length;
    const id = nextId("timeline");
    const range = h("input", {
      type: "range", id, class: "scrubber",
      min: 0, max: n - 1, step: "0.01", value: ctx.stopIndex,
      "aria-valuetext": ctx.stop.title,
    });
    range.addEventListener("pointerdown", () => { dragging = true; });
    range.addEventListener("pointerup", () => { dragging = false; });
    range.addEventListener("pointercancel", () => { dragging = false; });
    range.addEventListener("input", () => {
      const v = Number(range.value);
      scrollToEra(ctx.scroller, v, false);
      markActive(Math.round(v));
    });
    range.addEventListener("change", () => {
      dragging = false;
      const i = Math.round(Number(range.value));
      range.value = i;
      ctx.actions.goStop(i);
    });
    // Arrow keys jump a whole era rather than 0.01.
    range.addEventListener("keydown", (e) => {
      const i = ctx.stopIndex;
      const to = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: n - 1, PageUp: i + 1, PageDown: i - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      ctx.actions.goStop(Math.min(n - 1, Math.max(0, to)));
    });

    const ticks = ctx.narrative.stops.map((era, i) =>
      h("button", {
        type: "button", class: "tick", style: { "--at": n > 1 ? i / (n - 1) : 0 },
        onclick: () => ctx.actions.goStop(i),
        "aria-label": `Go to ${era.title}`,
      }, h("span", { "aria-hidden": "true" }, era.title)));

    els.range = range;
    els.ticks = ticks;
    els.offer = h("div", { class: "timeline-offer" });
    const slot = h("div", { class: "timeline" },
      h("div", { class: "timeline-top" },
        h("label", { for: id, class: "kicker" }, "History · timeline"),
        h("span", { class: "timeline-era", "aria-live": "polite" }, ctx.stop.title)),
      h("div", { class: "scrubber-wrap" }, range, h("div", { class: "ticks" }, ticks)),
      els.offer,
    );
    els.eraLabel = slot.querySelector(".timeline-era");
    fillOffer(ctx);
    return slot;
  },

  update(ctx) {
    markActive(ctx.stopIndex);
    if (els.range && !dragging) els.range.value = ctx.stopIndex;
    if (els.range) els.range.setAttribute("aria-valuetext", ctx.stop.title);
    if (els.eraLabel) els.eraLabel.textContent = ctx.stop.title;
    els.ticks?.forEach((t, i) => t.classList.toggle("current", i === ctx.stopIndex));
    fillOffer(ctx);
    scrollToEra(ctx.scroller, ctx.stopIndex, true);
  },

  destroy() {
    els = {};
    dragging = false;
  },

  backLabel(ctx) {
    return `Back to History, ${ctx.stop.title}`;
  },

  caption(ctx) {
    return { title: ctx.stop.title, subtitle: `History${ctx.stop.years ? " · " + ctx.stop.years : ""}` };
  },

  pipStyle(entry, ctx) {
    if (entry.narrative !== ctx.narrative) return { show: false };
    return { show: true, emphasis: entry.stopIndex === ctx.stopIndex ? "active" : "dim" };
  },
};

// At the last era, offer the next narrative under the scrubber.
function fillOffer(ctx) {
  if (!els.offer) return;
  const last = ctx.stopIndex === ctx.narrative.stops.length - 1;
  els.offer.replaceChildren(last ? endOffer(ctx, { compact: true }) : "");
  els.ticks?.forEach((t, i) => t.classList.toggle("current", i === ctx.stopIndex));
}
