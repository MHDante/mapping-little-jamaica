// Pieces of UI that narrative personalities can share.

import { h } from "../ui.js";

// Heading block at the top of a narrative's column.
export function narrativeHeader(ctx) {
  return h("header", { class: "narrative-head" },
    h("p", { class: "kicker" }, `Narrative ${ctx.narrativeIndex + 1} of ${ctx.narratives.length}`),
    h("h2", { tabindex: "-1", class: "narrative-title" }, ctx.narrative.title),
    ctx.narrative.intro ? h("p", { class: "intro" }, ctx.narrative.intro) : null,
  );
}

// "Next: History" at the end of a narrative, or "Finish the tour" after the last.
export function endOffer(ctx, { compact = false } = {}) {
  const next = ctx.nextNarrative;
  if (next) {
    return h("button", {
      type: "button", class: "btn primary" + (compact ? " compact" : ""),
      onclick: () => ctx.actions.enterNarrative(next.id, 0),
    }, h("span", {}, "Next: ", next.title), h("span", { "aria-hidden": "true" }, " →"));
  }
  return h("button", { type: "button", class: "btn primary" + (compact ? " compact" : ""), onclick: ctx.actions.exitTour },
    "Finish the tour");
}

// Previous / next control, used by "steps" narratives.
export function stepper(ctx) {
  const n = ctx.narrative.stops.length;
  const i = ctx.stopIndex;
  const last = i === n - 1;
  return h("div", { class: "stepper" },
    h("button", {
      type: "button", class: "btn icon", onclick: ctx.actions.prev, disabled: i === 0,
      "aria-label": "Previous stop",
    }, h("span", { "aria-hidden": "true" }, "←")),
    h("div", { class: "stepper-label", "aria-live": "polite" },
      h("span", { class: "kicker" }, `${ctx.narrative.title} · stop ${i + 1} of ${n}`),
      h("span", { class: "stepper-title" }, ctx.stop.title)),
    last
      ? endOffer(ctx, { compact: true })
      : h("button", { type: "button", class: "btn icon primary", onclick: ctx.actions.next, "aria-label": "Next stop" },
          h("span", { "aria-hidden": "true" }, "→")),
  );
}
