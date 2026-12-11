// Mapping Little Jamaica: Google's photorealistic 3D tiles, rendered with
// CesiumJS and clipped so only the project area is drawn.

// Project boundary as [lng, lat] pairs, from the team's "Lil jamaica" My Map.
const BOUNDARY = [
  [-79.4317901, 43.6996875],
  [-79.4384918, 43.7036886],
  [-79.4637054, 43.6992010],
  [-79.4748016, 43.6944674],
  [-79.4760650, 43.6904483],
  [-79.4684844, 43.6721743],
  [-79.4176727, 43.6824492],
];

const lngs = BOUNDARY.map((p) => p[0]);
const lats = BOUNDARY.map((p) => p[1]);
const EXTENT = {
  west: Math.min(...lngs), east: Math.max(...lngs),
  south: Math.min(...lats), north: Math.max(...lats),
};
const CENTER = {
  lng: (EXTENT.west + EXTENT.east) / 2,
  lat: (EXTENT.south + EXTENT.north) / 2,
  height: 120, // roughly ground level here, in metres above the ellipsoid
};

const HOME = { headingDeg: 20, pitchDeg: -40, range: 5200 };
const MAX_CAMERA_HEIGHT = 7000; // metres
const ROAM_MARGIN_DEG = 0.035;  // how far past the area the camera may sit

const msg = document.getElementById("msg");
function fail(text) {
  msg.textContent = text;
  msg.style.display = "flex";
}

async function init() {
  const key = window.LJ_CONFIG && window.LJ_CONFIG.googleMapsKey;
  if (!key || key === "PASTE_KEY_HERE") {
    fail("No Google Maps key set. Add one in config.js.");
    return;
  }
  if (!window.Cesium) {
    fail("The map library failed to load. Check your connection and try again.");
    return;
  }

  Cesium.GoogleMaps.defaultApiKey = key;

  const viewer = new Cesium.Viewer("map", {
    globe: false, // no base globe: only the clipped tiles exist
    skyBox: false,
    skyAtmosphere: false,
    animation: false,
    timeline: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    requestRenderMode: true, // draw only when something changes
  });
  const { scene, camera } = viewer;
  scene.backgroundColor = Cesium.Color.fromCssColorString("#101410");
  if (scene.sun) scene.sun.show = false;
  if (scene.moon) scene.moon.show = false;

  let tileset;
  try {
    tileset = await Cesium.createGooglePhotorealistic3DTileset({
      onlyUsingWithGoogleGeocoder: true,
    });
  } catch (err) {
    console.error(err);
    fail("Google's 3D tiles could not be loaded. Check the API key and that the Map Tiles API is enabled.");
    return;
  }

  // Keep only what lies inside the boundary.
  if (Cesium.ClippingPolygonCollection.isSupported(scene)) {
    tileset.clippingPolygons = new Cesium.ClippingPolygonCollection({
      polygons: [
        new Cesium.ClippingPolygon({
          positions: Cesium.Cartesian3.fromDegreesArray(BOUNDARY.flat()),
        }),
      ],
      inverse: true,
    });
  } else {
    console.warn("Clipping polygons are not supported on this device; showing unclipped tiles.");
  }
  scene.primitives.add(tileset);

  const controller = scene.screenSpaceCameraController;
  controller.minimumZoomDistance = 80;
  controller.maximumZoomDistance = MAX_CAMERA_HEIGHT;

  const target = Cesium.Cartesian3.fromDegrees(CENTER.lng, CENTER.lat, CENTER.height);
  const homeOffset = new Cesium.HeadingPitchRange(
    Cesium.Math.toRadians(HOME.headingDeg),
    Cesium.Math.toRadians(HOME.pitchDeg),
    HOME.range
  );
  function goHome(duration) {
    camera.flyToBoundingSphere(new Cesium.BoundingSphere(target, 0), {
      offset: homeOffset,
      duration,
    });
  }

  camera.lookAt(target, homeOffset);
  camera.lookAtTransform(Cesium.Matrix4.IDENTITY); // release the lock so gestures work

  // If a gesture leaves the camera far from the area, bring it back.
  camera.moveEnd.addEventListener(() => {
    const c = Cesium.Cartographic.fromCartesian(camera.position);
    if (!c) return;
    const lng = Cesium.Math.toDegrees(c.longitude);
    const lat = Cesium.Math.toDegrees(c.latitude);
    const outside =
      c.height > MAX_CAMERA_HEIGHT * 1.2 ||
      lng < EXTENT.west - ROAM_MARGIN_DEG || lng > EXTENT.east + ROAM_MARGIN_DEG ||
      lat < EXTENT.south - ROAM_MARGIN_DEG || lat > EXTENT.north + ROAM_MARGIN_DEG;
    if (outside) goHome(0.8);
  });

  document.getElementById("recenter").addEventListener("click", () => goHome(1.2));

  window.ljViewer = viewer; // handy for debugging from the console
}

init().catch((err) => {
  console.error(err);
  fail("The map failed to load. Check your connection and try again.");
});
