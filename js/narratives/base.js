// Base mode: outside any narrative. Logo, bio, an invitation to start the
// tour, and every pip on the map and in one searchable list.

import { h, pipList, linkList } from "../ui.js";
import { SITE } from "../../data/site.js";

export const base = {
  column(ctx) {
    const first = ctx.narratives[0];
    return h("div", { class: "base-column" },
      h("div", { class: "wordmark big", role: "img", "aria-label": SITE.wordmark.join(" ") },
        SITE.wordmark.map((line) => h("span", {}, line))),
      h("p", { class: "tagline" }, SITE.tagline),
      SITE.bio.map((p) => h("p", { class: "bio" }, p)),
      SITE.credit
        ? h("section", { class: "credit" },
            h("p", {}, SITE.credit.text),
            linkList(SITE.credit.links))
        : null,

      h("section", { class: "card invite" },
        h("h2", {}, SITE.invitation.title),
        h("p", {}, SITE.invitation.text),
        h("ol", { class: "tour-order" },
          ctx.narratives.map((n) => h("li", { style: { "--dot": ctx.paletteOf(n).pip } },
            h("span", { class: "dot", "aria-hidden": "true" }), n.title))),
        h("button", { type: "button", class: "btn primary wide", onclick: ctx.actions.startTour },
          `${SITE.invitation.button}: ${first.title}`),
      ),

      pipList({
        label: "All places",
        entries: ctx.allEntries,
        meta: (e) => e.narrative.title,
        dotColor: ctx.pipColor,
        onOpen: ctx.actions.openPip,
      }),
    );
  },

  slot(ctx) {
    return h("div", { class: "slot-base" },
      h("button", { type: "button", class: "btn primary wide", onclick: ctx.actions.startTour },
        SITE.startButton, h("span", { "aria-hidden": "true" }, " →")));
  },

  caption() {
    return { title: SITE.wordmark.join(" "), subtitle: "Explore the neighbourhood" };
  },

  // A place with pips in several narratives is drawn once (its first pip).
  pipStyle(entry) {
    return { show: entry.primary !== false, emphasis: "normal" };
  },
};
