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

// A neutral placeholder picture: blocks in the current palette's colours.
export function placeholderImage(seed, label = "Placeholder image") {
  let n = 0;
  for (const ch of String(seed)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  const r = (i) => ((n >>> (i * 3)) & 7) / 7;
  const svg = `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="320" height="180" style="fill:var(--raised)"/>
      <rect x="${20 + r(1) * 40}" y="${60 + r(2) * 30}" width="${70 + r(3) * 30}" height="200" style="fill:var(--line)"/>
      <rect x="${130 + r(4) * 30}" y="${30 + r(5) * 40}" width="${60 + r(6) * 30}" height="200" style="fill:var(--surface)"/>
      <rect x="${220 + r(7) * 20}" y="${80 + r(8) * 20}" width="80" height="200" style="fill:var(--line)"/>
      <circle cx="${250 - r(9) * 30}" cy="40" r="16" style="fill:var(--accent)" opacity=".7"/>
    </svg>`;
  const fig = h("div", { class: "ph-image", role: "img", "aria-label": label });
  fig.innerHTML = svg;
  fig.append(h("span", { class: "ph-label" }, label));
  return fig;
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
