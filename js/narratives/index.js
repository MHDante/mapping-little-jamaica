// Narrative personalities.
//
// Every narrative shares the layout, the caption box, the bottom slot (same
// place and size), the pip detail view and a searchable pip list. What a
// narrative owns is its "personality": an object with these members.
//
//   column(ctx)    -> Node   the left column (phone: the menu view) contents
//   slot(ctx)      -> Node   the control inside the bottom slot
//   caption(ctx)   -> { title, subtitle }   text of the floating caption box
//   pipStyle(entry, ctx) -> { show, emphasis }   how a pip is drawn on the map
//                  emphasis is "active", "normal" or "dim"
//   update(ctx)    optional. Called instead of re-rendering column and slot
//                  when only the stop changed (lets History keep its scroll).
//   backLabel(ctx) optional. Text of the detail view's back button
//                  (default "Back to <narrative>, stop N").
//   mounted(ctx)   optional. Called after column and slot are in the page.
//   destroy()      optional. Called when leaving the narrative.
//
// A narrative in data/narratives.js names its personality. To give a
// narrative its own behaviour, add a file next to this one, register it
// below, and point the narrative at it. Its palette lives in data/site.js.
//
// ctx (built in js/main.js) carries:
//   narrative, narrativeIndex, narratives, stop, stopIndex,
//   entries(stopIndex)   pips of a stop of this narrative, as entries
//   allEntries           every pip of every narrative
//   nextNarrative        the narrative after this one, or null
//   pipColor(entry)      the pip colour of the entry's own narrative
//   scroller             the scrolling element of the column
//   actions              startTour, enterNarrative(id, stopIndex), goStop(i),
//                        next(), prev(), exitTour(), openPip(entry)

import { base } from "./base.js";
import { steps } from "./steps.js";
import { historyEras } from "./history.js";

const PERSONALITIES = { base, steps, history: historyEras };

export function personalityFor(narrative) {
  if (!narrative) return PERSONALITIES.base;
  const p = PERSONALITIES[narrative.personality];
  if (!p) console.warn(`Unknown personality "${narrative.personality}" for ${narrative.id}; using steps.`);
  return p || PERSONALITIES.steps;
}
