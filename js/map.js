// The 3D map: Google's photorealistic 3D tiles rendered with CesiumJS, clipped
// to the project boundary, plus the pips drawn on top.
//
// createMap() returns at once; the viewer loads in the background. Calls made
// before it is ready are remembered (pips, palette) or skipped (flights).

const C = window.Cesium;

// Project boundary as [lng, lat] pairs, from the team's "Lil jamaica" My Map.
export const BOUNDARY = [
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
const GROUND = 120; // roughly ground level here, metres above the ellipsoid
const CENTER = { lng: (EXTENT.west + EXTENT.east) / 2, lat: (EXTENT.south + EXTENT.north) / 2 };

const HOME = { headingDeg: 20, pitchDeg: -40, range: 5200 };
const MAX_CAMERA_HEIGHT = 7000; // metres
const ROAM_MARGIN_DEG = 0.035;  // how far past the area the camera may sit

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const flightTime = (seconds) => (reducedMotion.matches ? 0 : seconds);

// A white disc with a dark ring. Billboard colour multiplies it, so the disc
// takes the pip colour and the ring stays dark against the model.
const PIP_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">' +
  '<circle cx="24" cy="24" r="21" fill="#000" fill-opacity=".55"/>' +
  '<circle cx="24" cy="24" r="16" fill="#fff"/>' +
  '<circle cx="24" cy="24" r="6" fill="#000" fill-opacity=".35"/>' +
  "</svg>"
);

const pipPosition = (pip) => C.Cartesian3.fromDegrees(pip.lng, pip.lat, GROUND);

export function createMap(container, { onPick, onEmptyClick, onError }) {
  let viewer = null;
  let pipEntities = new Map(); // pip id -> entity
  let pendingPips = null;      // [{ pip, style }] waiting for the viewer
  let pendingBg = null;

  // "Loading the map" over the map area until the first tiles are drawn.
  const loading = document.createElement("div");
  loading.className = "map-loading";
  loading.setAttribute("role", "status");
  loading.innerHTML = '<span class="map-loading-spinner" aria-hidden="true"></span><span>Loading the map…</span>';
  container.append(loading);
  let loadingDone = false;
  const hideLoading = () => {
    if (loadingDone) return;
    loadingDone = true;
    loading.classList.add("done");
    setTimeout(() => loading.remove(), 400);
  };

  const api = {
    ready: null,
    setBackground(css) {
      pendingBg = css;
      if (!viewer) return;
      viewer.scene.backgroundColor = C.Color.fromCssColorString(css);
      viewer.scene.requestRender();
    },
    // items: [{ pip, style: { show, color, emphasis: "selected"|"active"|"normal"|"dim", label } }]
    setPips(items) {
      pendingPips = items;
      if (viewer) applyPips(items);
    },
    home(seconds = 1.2) {
      if (!viewer) return;
      flyToPoint(CENTER.lng, CENTER.lat, HOME.headingDeg, HOME.pitchDeg, HOME.range, seconds);
    },
    // Frame a stop: its explicit view if it has one, otherwise its pips.
    flyToStop(stop, seconds = 1.8) {
      if (!viewer) return;
      if (stop.view) {
        const v = stop.view;
        flyToPoint(v.lng, v.lat, v.heading ?? currentHeadingDeg(), v.pitch ?? -40, v.range ?? 1200, seconds);
        return;
      }
      if (!stop.pips || !stop.pips.length) return api.home(seconds);
      const sphere = C.BoundingSphere.fromPoints(stop.pips.map(pipPosition));
      const range = Math.min(Math.max(sphere.radius * 3.2, 650), 4500);
      viewer.camera.flyToBoundingSphere(new C.BoundingSphere(sphere.center, 0), {
        offset: new C.HeadingPitchRange(viewer.camera.heading, C.Math.toRadians(-42), range),
        duration: flightTime(seconds),
      });
    },
    flyToPip(pip, seconds = 1.4) {
      if (!viewer) return;
      viewer.camera.flyToBoundingSphere(new C.BoundingSphere(pipPosition(pip), 0), {
        offset: new C.HeadingPitchRange(viewer.camera.heading, C.Math.toRadians(-35), 380),
        duration: flightTime(seconds),
      });
    },
    saveCamera() {
      if (!viewer) return null;
      const cam = viewer.camera;
      return {
        destination: C.Cartesian3.clone(cam.positionWC),
        orientation: { heading: cam.heading, pitch: cam.pitch, roll: cam.roll },
      };
    },
    restoreCamera(saved, seconds = 1.2) {
      if (!viewer || !saved) return;
      viewer.camera.flyTo({ ...saved, duration: flightTime(seconds) });
    },
  };

  function currentHeadingDeg() {
    return viewer ? C.Math.toDegrees(viewer.camera.heading) : HOME.headingDeg;
  }

  function flyToPoint(lng, lat, headingDeg, pitchDeg, range, seconds) {
    const target = C.Cartesian3.fromDegrees(lng, lat, GROUND);
    viewer.camera.flyToBoundingSphere(new C.BoundingSphere(target, 0), {
      offset: new C.HeadingPitchRange(C.Math.toRadians(headingDeg), C.Math.toRadians(pitchDeg), range),
      duration: flightTime(seconds),
    });
  }

  function applyPips(items) {
    const seen = new Set();
    for (const { pip, style } of items) {
      seen.add(pip.id);
      let entity = pipEntities.get(pip.id);
      if (!entity) {
        entity = viewer.entities.add({
          position: pipPosition(pip),
          billboard: {
            image: PIP_IMAGE,
            width: 30, height: 30,
            verticalOrigin: C.VerticalOrigin.CENTER,
            heightReference: C.HeightReference.CLAMP_TO_3D_TILE,
            // Lift a little off the roof/ground so it is not cut by the mesh,
            // and never hide it behind buildings.
            eyeOffset: new C.Cartesian3(0, 0, -8),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new C.NearFarScalar(300, 1.15, 6000, 0.6),
          },
          label: {
            text: pip.name,
            font: "600 14px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            showBackground: true,
            backgroundPadding: new C.Cartesian2(8, 5),
            pixelOffset: new C.Cartesian2(0, -26),
            verticalOrigin: C.VerticalOrigin.BOTTOM,
            heightReference: C.HeightReference.CLAMP_TO_3D_TILE,
            eyeOffset: new C.Cartesian3(0, 0, -8),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        entity.ljPipId = pip.id;
        pipEntities.set(pip.id, entity);
      }
      const color = C.Color.fromCssColorString(style.color);
      const e = style.emphasis;
      entity.show = style.show !== false;
      const scale = e === "selected" ? 1.35 : e === "active" ? 1 : e === "dim" ? 0.6 : 0.85;
      entity.billboard.scale = scale;
      entity.billboard.color = color.withAlpha(e === "dim" ? 0.6 : 1);
      // Labels only up close (or always for the selected pip) so they don't pile up.
      const far = e === "selected" ? Number.POSITIVE_INFINITY : e === "active" ? 1600 : e === "dim" ? 0 : 700;
      entity.label.show = far > 0;
      entity.label.distanceDisplayCondition = new C.DistanceDisplayCondition(0, far);
      entity.label.fillColor = C.Color.fromCssColorString(style.labelInk || "#fff");
      entity.label.backgroundColor = C.Color.fromCssColorString(style.labelBg || "#000").withAlpha(0.85);
    }
    for (const [id, entity] of pipEntities) {
      if (!seen.has(id)) entity.show = false;
    }
    viewer.scene.requestRender();
  }

  api.ready = (async () => {
    const key = window.LJ_CONFIG && window.LJ_CONFIG.googleMapsKey;
    if (!key || key === "PASTE_KEY_HERE") throw new Error("No Google Maps key set. Add one in config.js.");
    if (!C) throw new Error("The map library failed to load. Check your connection and try again.");

    C.GoogleMaps.defaultApiKey = key;

    const v = new C.Viewer(container, {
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
    const { scene, camera } = v;
    scene.backgroundColor = C.Color.fromCssColorString(pendingBg || "#101410");
    if (scene.sun) scene.sun.show = false;
    if (scene.moon) scene.moon.show = false;

    let tileset;
    try {
      tileset = await C.createGooglePhotorealistic3DTileset({ onlyUsingWithGoogleGeocoder: true });
    } catch (err) {
      console.error(err);
      throw new Error("Google's 3D tiles could not be loaded. Check the API key and that the Map Tiles API is enabled.");
    }

    // Keep only what lies inside the boundary.
    if (C.ClippingPolygonCollection.isSupported(scene)) {
      tileset.clippingPolygons = new C.ClippingPolygonCollection({
        polygons: [new C.ClippingPolygon({ positions: C.Cartesian3.fromDegreesArray(BOUNDARY.flat()) })],
        inverse: true,
      });
    } else {
      console.warn("Clipping polygons are not supported on this device; showing unclipped tiles.");
    }
    scene.primitives.add(tileset);

    // With requestRenderMode on, Cesium does not always redraw when tiles or
    // the clipping texture arrive, which left the map blank until the first
    // gesture. Ask for a frame whenever tiles change, and for the first few
    // seconds regardless.
    const redraw = () => scene.requestRender();
    tileset.tileLoad.addEventListener(redraw);
    tileset.tileVisible.addEventListener(redraw);
    tileset.allTilesLoaded.addEventListener(redraw);
    tileset.initialTilesLoaded.addEventListener(redraw);
    const warmup = setInterval(redraw, 250);
    setTimeout(() => clearInterval(warmup), 8000);

    // Take the loading indication away once the first view has loaded, or a
    // moment after the first tiles are drawn, whichever comes first.
    tileset.initialTilesLoaded.addEventListener(hideLoading);
    const removeFirstVisible = tileset.tileVisible.addEventListener(() => {
      removeFirstVisible();
      setTimeout(hideLoading, 1500);
    });

    // Keep the floating UI (phone sheet, bottom widget) above the map
    // attribution: publish its height as --credits-h.
    const credits = v.cesiumWidget.creditContainer;
    if (credits && window.ResizeObserver) {
      const publish = () => document.documentElement.style.setProperty(
        "--credits-h", `${Math.ceil(credits.getBoundingClientRect().height)}px`);
      new ResizeObserver(publish).observe(credits);
      publish();
    }

    const controller = scene.screenSpaceCameraController;
    controller.minimumZoomDistance = 80;
    controller.maximumZoomDistance = MAX_CAMERA_HEIGHT;

    const target = C.Cartesian3.fromDegrees(CENTER.lng, CENTER.lat, GROUND);
    camera.lookAt(target, new C.HeadingPitchRange(
      C.Math.toRadians(HOME.headingDeg), C.Math.toRadians(HOME.pitchDeg), HOME.range));
    camera.lookAtTransform(C.Matrix4.IDENTITY); // release the lock so gestures work

    viewer = v;

    // If a gesture leaves the camera far from the area, bring it back.
    camera.moveEnd.addEventListener(() => {
      const c = C.Cartographic.fromCartesian(camera.position);
      if (!c) return;
      const lng = C.Math.toDegrees(c.longitude);
      const lat = C.Math.toDegrees(c.latitude);
      const outside =
        c.height > MAX_CAMERA_HEIGHT * 1.2 ||
        lng < EXTENT.west - ROAM_MARGIN_DEG || lng > EXTENT.east + ROAM_MARGIN_DEG ||
        lat < EXTENT.south - ROAM_MARGIN_DEG || lat > EXTENT.north + ROAM_MARGIN_DEG;
      if (outside) api.home(0.8);
    });

    // Clicks: a pip opens it, anywhere else is "outside".
    const handler = v.screenSpaceEventHandler;
    handler.removeInputAction(C.ScreenSpaceEventType.LEFT_DOUBLE_CLICK); // no entity tracking
    handler.setInputAction((event) => {
      const picked = scene.pick(event.position);
      const id = picked && picked.id && picked.id.ljPipId;
      if (id) onPick(id);
      else onEmptyClick();
    }, C.ScreenSpaceEventType.LEFT_CLICK);

    if (pendingPips) applyPips(pendingPips);
    window.ljViewer = v; // handy for debugging from the console
    return api;
  })();

  api.ready.catch((err) => {
    console.error(err);
    hideLoading();
    onError(err.message || "The map failed to load. Check your connection and try again.");
  });

  return api;
}
