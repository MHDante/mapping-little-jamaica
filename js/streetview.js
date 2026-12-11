// "View from the street": an interactive Street View panorama (Maps
// JavaScript API) looking toward a pip. The Maps script is loaded only the
// first time this opens.

let loading = null;
let panorama = null;
let service = null;

function loadMapsScript() {
  if (window.google && window.google.maps && window.google.maps.importLibrary) return Promise.resolve();
  if (loading) return loading;
  const key = window.LJ_CONFIG && window.LJ_CONFIG.googleMapsKey;
  loading = new Promise((resolve, reject) => {
    // The script's own load event fires before importLibrary exists; the
    // callback fires once it is usable.
    window.__ljMapsReady = () => resolve();
    const script = document.createElement("script");
    script.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(key) +
      "&v=weekly&loading=async&callback=__ljMapsReady";
    script.async = true;
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Google Maps could not be loaded."));
    };
    document.head.append(script);
  });
  return loading;
}

// Compass bearing in degrees from point a to point b ({ lat, lng }).
function bearing(a, b) {
  const rad = Math.PI / 180;
  const y = Math.sin((b.lng - a.lng) * rad) * Math.cos(b.lat * rad);
  const x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) -
    Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((b.lng - a.lng) * rad);
  return (Math.atan2(y, x) / rad + 360) % 360;
}

// Show the street view toward `pip` inside `container`. Rejects with a
// readable message when there is no imagery nearby.
export async function showStreetView(container, pip) {
  await loadMapsScript();
  const lib = await google.maps.importLibrary("streetView");
  const { StreetViewPanorama, StreetViewService } = lib;
  // Use the library's own enum values (not guessed strings).
  const Source = lib.StreetViewSource || google.maps.StreetViewSource;
  const Preference = lib.StreetViewPreference || google.maps.StreetViewPreference;
  if (!service) service = new StreetViewService();

  const target = { lat: pip.lat, lng: pip.lng };
  const from = pip.street ? { lat: pip.street.lat, lng: pip.street.lng } : target;
  // "The view from the street": only Google's own outdoor imagery. Multiple
  // `sources` are intersected, so GOOGLE + OUTDOOR excludes user-contributed
  // photospheres and indoor collections. (`source`, singular, is deprecated.)
  const request = {
    location: from,
    radius: 80,
    sources: [Source.GOOGLE, Source.OUTDOOR],
    preference: Preference.NEAREST,
  };
  // getPanorama rejects on ZERO_RESULTS; treat that as "nothing here".
  const find = async (radius) => {
    try {
      const { data } = await service.getPanorama({ ...request, radius });
      return data && data.location && data.location.pano ? data : null;
    } catch (err) {
      console.warn(err);
      return null;
    }
  };
  // The lot may sit back from the road: if nothing is within 80 m, look wider.
  const data = (await find(80)) || (await find(200));
  if (!data) {
    throw new Error("There is no street-level imagery near this place.");
  }
  const at = data.location.latLng;
  const heading = pip.street && pip.street.heading != null
    ? pip.street.heading
    : bearing({ lat: at.lat(), lng: at.lng() }, target);

  if (!panorama) {
    panorama = new StreetViewPanorama(container, {
      pano: data.location.pano,
      pov: { heading, pitch: 4 },
      zoom: 0,
      addressControl: false,
      fullscreenControl: false,
      enableCloseButton: false,
      motionTracking: false,
      motionTrackingControl: false,
      showRoadLabels: false,
    });
  } else {
    panorama.setPano(data.location.pano);
    panorama.setPov({ heading, pitch: 4 });
    panorama.setZoom(0);
  }
  panorama.setVisible(true);
}

export function hideStreetView() {
  if (panorama) panorama.setVisible(false);
}
