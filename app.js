// Mapping Little Jamaica: fenced photorealistic 3D map.

// Approximate project boundary, clockwise from the north-west corner.
// Lawrence Ave W (north), Allen Rd then an eastward jog to take in
// Oakwood-Vaughan (east), St. Clair Ave W (south), Keele St (west).
// These corners are eyeballed and need checking against the real streets.
const BOUNDARY = [
  { lat: 43.7085, lng: -79.4790 }, // Keele & Lawrence
  { lat: 43.7170, lng: -79.4460 }, // Allen & Lawrence
  { lat: 43.6990, lng: -79.4370 }, // Allen & Eglinton
  { lat: 43.6805, lng: -79.4300 }, // St. Clair, east of Oakwood-Vaughan
  { lat: 43.6705, lng: -79.4650 }, // Keele & St. Clair
];

// The camera may not leave this box (boundary plus a small margin).
const CAMERA_BOUNDS = { north: 43.7200, south: 43.6680, west: -79.4830, east: -79.4270 };

const HOME_VIEW = {
  center: { lat: 43.6950, lng: -79.4500, altitude: 150 }, // near Eglinton & Oakwood
  range: 2200,
  tilt: 60,
  heading: 20,
};

const msg = document.getElementById("msg");
function fail(text) {
  msg.textContent = text;
  msg.style.display = "flex";
}

function loadGoogleMaps(key) {
  return new Promise((resolve, reject) => {
    // The script's own load event fires before the API is usable, so wait
    // for Google's callback instead.
    window.__ljMapsReady = resolve;
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?loading=async&libraries=maps3d" +
      "&callback=__ljMapsReady&key=" + encodeURIComponent(key);
    s.async = true;
    s.onerror = () => reject(new Error("Google Maps script failed to load"));
    document.head.appendChild(s);
  });
}

async function init() {
  const key = window.LJ_CONFIG && window.LJ_CONFIG.googleMapsKey;
  if (!key || key === "PASTE_KEY_HERE") {
    fail("No Google Maps key set. Add one in config.js.");
    return;
  }

  // Google calls this when the key is rejected (bad key, referrer not allowed, billing off).
  window.gm_authFailure = () =>
    fail("Google Maps rejected the API key. Check the key's restrictions and billing.");

  await loadGoogleMaps(key);
  const { Map3DElement, Polygon3DElement, AltitudeMode } =
    await google.maps.importLibrary("maps3d");

  const map = new Map3DElement({
    ...HOME_VIEW,
    mode: "SATELLITE",       // photorealistic mesh without road and place labels
    defaultUIHidden: true,
    bounds: CAMERA_BOUNDS,
    minAltitude: 120,
    maxAltitude: 3500,
    maxTilt: 75,
  });
  map.addEventListener("gmp-error", () =>
    fail("The 3D map could not start on this device or browser."));

  const clamp = AltitudeMode ? AltitudeMode.CLAMP_TO_GROUND : "clamp-to-ground";

  // Dim everything outside the boundary: a large polygon with the project
  // area cut out as a hole.
  const world = [
    { lat: 44.3, lng: -80.3 }, { lat: 44.3, lng: -78.6 },
    { lat: 43.1, lng: -78.6 }, { lat: 43.1, lng: -80.3 },
  ];
  const mask = new Polygon3DElement({
    altitudeMode: clamp,
    fillColor: "rgba(16, 20, 16, 0.78)",
    strokeColor: "rgba(0, 0, 0, 0)",
    strokeWidth: 0,
  });
  // The property names changed between API versions; set whichever exists.
  if ("path" in mask) {
    mask.path = world;
    mask.innerPaths = [BOUNDARY];
  } else {
    mask.outerCoordinates = world;
    mask.innerCoordinates = [BOUNDARY];
  }
  map.append(mask);

  // Gold outline on the boundary itself.
  const outline = new Polygon3DElement({
    altitudeMode: clamp,
    fillColor: "rgba(0, 0, 0, 0)",
    strokeColor: "#f6c700",
    strokeWidth: 4,
    drawsOccludedSegments: true,
  });
  if ("path" in outline) outline.path = BOUNDARY;
  else outline.outerCoordinates = BOUNDARY;
  map.append(outline);

  document.getElementById("map").append(map);

  document.getElementById("recenter").addEventListener("click", () => {
    map.flyCameraTo({ endCamera: HOME_VIEW, durationMillis: 1200 });
  });
}

init().catch((err) => {
  console.error(err);
  fail("The map failed to load. Check your connection and try again.");
});
