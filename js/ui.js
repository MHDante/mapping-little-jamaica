// Small DOM helpers and the pieces of UI every narrative shares.

// h("button", { class: "x", onclick: fn }, "text", child, ...)
export function h(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2), value);
    else if (key === "class") node.className = value;
    else if (key === "style" && typeof value === "object") {
      // Custom properties ("--at") are ignored by Object.assign; use setProperty.
      for (const [prop, v] of Object.entries(value)) {
        if (v == null) continue;
        if (prop.startsWith("--")) node.style.setProperty(prop, String(v));
        else node.style[prop] = v;
      }
    }
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (value === true) node.setAttribute(key, "");
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

let uid = 0;
export const nextId = (prefix) => `${prefix}-${++uid}`;

// Links to pictures and sources on other sites: [{ label, url }]. They open
// in a new tab; nothing from those sites is embedded here.
export function linkList(links, className = "links") {
  if (!links || !links.length) return null;
  return h("ul", { class: className },
    links.map((l) => h("li", {},
      h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer" },
        l.label, h("span", { class: "visually-hidden" }, " (opens in a new tab)")))));
}

// Dated entries with no place on the map: [{ year, yearLabel, title, text, links }].
// Each folds open on click.
export function eventList(events, label) {
  if (!events || !events.length) return null;
  return h("section", { class: "events" },
    h("h3", {}, label, " ", h("span", { class: "count" }, `(${events.length})`)),
    h("ul", {}, events.map((e) => h("li", {},
      h("details", {},
        h("summary", {},
          h("span", { class: "event-year" }, e.yearLabel || (e.year != null ? String(e.year) : "")),
          h("span", { class: "event-title" }, e.title)),
        e.text ? h("p", {}, e.text) : null,
        linkList(e.links))))));
}

// Searchable list of pips.
//   entries   [{ pip, narrative, stopIndex }]
//   sort      "alpha" (default) or a compare function
//   meta      optional (entry) => small text shown beside the name
//   onOpen    (entry) => void
//   label     visible heading for the list
//   searchable  false to leave out the search box (History has one for all eras)
export function pipList({ entries, sort = "alpha", meta, onOpen, label = "Places", dotColor, searchable = true }) {
  const sorted = [...entries].sort(
    sort === "alpha" ? (a, b) => a.pip.name.localeCompare(b.pip.name) : sort
  );
  const searchId = nextId("search");
  const listId = nextId("list");
  const items = sorted.map((entry) =>
    h("li", { dataset: { name: entry.pip.name.toLowerCase(), pip: entry.pip.id } },
      h("button", {
        type: "button",
        class: "pip-row",
        style: { "--dot": dotColor ? dotColor(entry) : "var(--pip)" },
        onclick: () => onOpen(entry),
      },
        h("span", { class: "dot", "aria-hidden": "true" }),
        h("span", { class: "pip-name" }, entry.pip.name),
        meta ? h("span", { class: "pip-meta" }, meta(entry)) : null,
      ))
  );
  const empty = h("p", { class: "empty", hidden: true }, "No places match.");
  const list = h("ul", { class: "pip-list", id: listId }, items);
  const input = h("input", {
    type: "search", id: searchId, class: "search",
    placeholder: "Search places", autocomplete: "off", "aria-controls": listId,
  });
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    for (const li of items) {
      const match = !q || li.dataset.name.includes(q);
      li.hidden = !match;
      if (match) shown++;
    }
    empty.hidden = shown > 0;
  });
  return h("section", { class: "pip-list-wrap" },
    h("div", { class: "list-head" },
      h("h3", {}, label, " ", h("span", { class: "count" }, `(${entries.length})`)),
    ),
    searchable ? h("label", { class: "visually-hidden", for: searchId }, `Search ${label.toLowerCase()}`) : null,
    searchable ? input : null,
    list,
    empty,
  );
}

let toastTimer = 0;
export function toast(text) {
  const node = document.getElementById("toast");
  node.textContent = text;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 3200);
}
