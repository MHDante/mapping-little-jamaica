// Things that open on top of the map (the phone menu view, a pip's detail,
// Street View) are "layers". Each open layer adds a browser history entry, so
// the browser's back button closes the top one. Closing from the UI goes
// through history too, so the two never disagree.

const stack = []; // [{ name, close }]

// A traversal we started (history.go) completes asynchronously. Until its
// popstate arrives, `target` is the depth we are heading to, and new layers
// wait, otherwise pushState would race the pending back.
let target = null;
let settling = null;
let settle = null;

// A reload can land on an entry we pushed earlier; start clean.
if (history.state && history.state.ljDepth) history.replaceState(null, "");

window.addEventListener("popstate", (event) => {
  const depth = (event.state && event.state.ljDepth) || 0;
  while (stack.length > depth) stack.pop().close();
  target = null;
  if (settle) { const s = settle; settle = null; settling = null; s(); }
});

const depthNow = () => (target ?? stack.length);

// Open and not already on its way out.
export function isOpen(name) {
  const i = stack.findIndex((layer) => layer.name === name);
  return i >= 0 && i < depthNow();
}

export function top() {
  const d = depthNow();
  return d ? stack[d - 1].name : null;
}

export function openLayer(name, close) {
  if (settling) { settling.then(() => openLayer(name, close)); return; }
  stack.push({ name, close });
  history.pushState({ ljDepth: stack.length }, "");
}

// Swap the top layer for another without touching history length (used when
// a tap in the phone menu opens a pip: the menu goes, the detail comes).
export function replaceTop(name, close) {
  if (settling) { settling.then(() => replaceTop(name, close)); return; }
  const old = stack.pop();
  if (old) old.close();
  stack.push({ name, close });
  history.replaceState({ ljDepth: stack.length }, "");
}

// Close a layer and everything above it. The close callbacks run on the
// resulting popstate.
export function closeLayer(name) {
  const i = stack.findIndex((layer) => layer.name === name);
  const d = depthNow();
  if (i < 0 || i >= d) return; // not open, or already closing
  if (!settling) settling = new Promise((resolve) => { settle = resolve; });
  target = i;
  history.go(i - d);
}

export function closeTop() {
  const name = top();
  if (name) closeLayer(name);
}
