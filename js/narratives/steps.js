// The default personality: a fixed sequence of stops walked with previous /
// next. Blocks, Community Spaces and Barriers use it for now.

import { h, pipList, eventList } from "../ui.js";
import { narrativeHeader, stepper } from "./shared.js";

export const steps = {
  column(ctx) {
    const stops = ctx.narrative.stops.map((stop, i) => {
      const current = i === ctx.stopIndex;
      return h("li", { class: "stop" + (current ? " current" : ""), dataset: { stop: i } },
        h("button", {
          type: "button", class: "stop-head",
          "aria-current": current ? "step" : null,
          "aria-expanded": current ? "true" : "false",
          onclick: () => ctx.actions.goStop(i),
        },
          h("span", { class: "stop-num", "aria-hidden": "true" }, i + 1),
          h("span", {}, h("span", { class: "visually-hidden" }, `Stop ${i + 1}: `), stop.title)),
        current
          ? h("div", { class: "stop-body" },
              h("p", {}, stop.text),
              pipList({
                label: "Places in this stop",
                entries: ctx.entries(i),
                onOpen: ctx.actions.openPip,
              }),
              eventList(stop.events, "From the archive, not on the map"))
          : null,
      );
    });
    return h("div", { class: "narrative-column" },
      narrativeHeader(ctx),
      h("ol", { class: "stops" }, stops),
    );
  },

  // Bring the current stop to the top of the column (the first stop keeps
  // the narrative's heading in view).
  mounted(ctx) {
    const scroller = ctx.scroller;
    if (ctx.stopIndex === 0) { scroller.scrollTop = 0; return; }
    const node = scroller.querySelector(".stop.current");
    if (!node) return;
    const offset = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    scroller.scrollTop += offset - 8;
  },

  slot(ctx) {
    return stepper(ctx);
  },

  caption(ctx) {
    return {
      title: ctx.stop.title,
      subtitle: `${ctx.narrative.title} · stop ${ctx.stopIndex + 1} of ${ctx.narrative.stops.length}`,
    };
  },

  // This narrative's pips only: the current stop's stand out, the rest recede.
  pipStyle(entry, ctx) {
    if (entry.narrative !== ctx.narrative) return { show: false };
    return { show: true, emphasis: entry.stopIndex === ctx.stopIndex ? "active" : "dim" };
  },
};
