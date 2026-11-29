import { createElement, useEffect, useMemo, useRef, useState } from "react";
import type { City, Listing } from "../data";
import { venuePins, markerIcon } from '../maps/pins';
import { marketForCity } from "../domain/markets";
import { openNativeMap } from "../maps/native";

type NativeMap = NonNullable<Awaited<ReturnType<typeof openNativeMap>>>;
type MapSession = {
  native: NativeMap;
  markers: Map<string, Listing>;
  entries: Map<string, { id: string; fingerprint: string }>;
  update: Promise<void>;
  close: () => void;
};
let nextMapId = 0;

export function NativeVenueMap({ city, deals, onSelect }: {
  city: City;
  deals: Listing[];
  onSelect: (listing: Listing) => void;
}) {
  const container = useRef<HTMLElement>(null);
  const session = useRef<MapSession | null>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const pins = useMemo(() => venuePins(deals), [deals]);
  const latestPins = useRef(pins);
  latestPins.current = pins;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    setStatus('loading');
    let closed = false;
    let native: NativeMap | null = null;
    let current: MapSession | null = null;
    function close() {
      closed = true;
      if (session.current === current) session.current = null;
      if (native) {
        const { map } = native;
        native = null;
        void (current?.update ?? Promise.resolve()).finally(() => map.destroy()).catch(() => {});
      }
    }
    const timer = window.setTimeout(() => {
      close();
      setStatus("error");
    }, 15000);
    void (async () => {
      try {
        native = await openNativeMap(element, `dusk-venues-${++nextMapId}`, marketForCity(city).center);
        if (closed) {
          close();
          return;
        }
        if (!native) {
          setStatus("missing");
          return;
        }
        const opened: MapSession = { native, markers: new Map(), entries: new Map(), update: Promise.resolve(), close };
        current = opened;
        await native.map.setOnMarkerClickListener(({ markerId }) => {
          const listing = opened.markers.get(markerId);
          const latest = latestPins.current.find(pin => pin.listing.venue.id === listing?.venue.id);
          if (!closed && latest) select.current(latest.listing);
        });
        if (closed) return;
        session.current = opened;
        setStatus("ready");
      } catch {
        if (!closed) {
          close();
          setStatus("error");
        }
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => {
      window.clearTimeout(timer);
      close();
    };
  }, [attempt]);

  useEffect(() => {
    const current = session.current;
    if (status !== "ready" || !current) return;
    let obsolete = false;
    const { native: { map, LatLngBounds }, markers } = current;
    current.update = current.update.then(async () => {
      if (obsolete) return;
      const fingerprints = new Map(pins.map(pin => [pin.listing.venue.id, JSON.stringify([pin.coordinate.lat, pin.coordinate.lng, pin.listing.venue.name, pin.listing.venue.isDemo])]));
      const previous: string[] = [];
      for (const [venueId, entry] of current.entries) {
        if (entry.fingerprint !== fingerprints.get(venueId)) {
          previous.push(entry.id); markers.delete(entry.id); current.entries.delete(venueId);
        }
      }
      if (previous.length) await map.removeMarkers(previous);
      if (obsolete) return;
      for (const pin of pins) {
        const entry = current.entries.get(pin.listing.venue.id);
        if (entry) markers.set(entry.id, pin.listing);
      }
      const added = pins.filter(pin => !current.entries.has(pin.listing.venue.id));
      if (added.length) {
        const ids = await map.addMarkers(added.map(({ coordinate, listing }) => ({
          coordinate,
          title: listing.venue.isDemo ? `${listing.venue.name} — demo location` : listing.venue.name,
          iconUrl: markerIcon.replace(/^\//, ''), iconSize: { width: 48, height: 40 }, iconAnchor: { x: 24, y: 40 },
        })));
        ids.forEach((id, index) => {
          const { listing } = added[index];
          markers.set(id, listing); current.entries.set(listing.venue.id, { id, fingerprint: fingerprints.get(listing.venue.id)! });
        });
      }
      if (obsolete) return;
      if (pins.length > 1) {
        const latitudes = pins.map(({ coordinate }) => coordinate.lat);
        const longitudes = pins.map(({ coordinate }) => coordinate.lng);
        const southwest = { lat: Math.min(...latitudes), lng: Math.min(...longitudes) };
        const northeast = { lat: Math.max(...latitudes), lng: Math.max(...longitudes) };
        const bounds = new LatLngBounds({
          southwest,
          northeast,
          center: {
            lat: (southwest.lat + northeast.lat) / 2,
            lng: (southwest.lng + northeast.lng) / 2,
          },
        });
        // Native SDK padding is physical pixels; keep the 40dp icon inside the map after rotation.
        await map.fitBounds(bounds, Math.round(56 * (window.devicePixelRatio || 1)));
      } else {
        const center = pins[0]?.coordinate ?? marketForCity(city).center;
        await map.setCamera({ coordinate: center, zoom: pins.length ? 15 : 13 });
      }
    }).catch(() => {
      if (session.current === current) {
        current.close();
        setStatus("error");
      }
    });
    return () => { obsolete = true; };
  }, [city, pins, status]);

  const ready = status === "ready";
  return (
    <section className={`map-panel${ready ? " native-map-ready" : ""}`} aria-label="Venue map">
      <div className="map-info"><strong>Venue map</strong></div>
      {createElement("capacitor-google-map", {
        ref: container,
        className: "map-canvas",
        "aria-label": `${city} venue map`,
        hidden: status === "missing" || status === "error",
      })}
      <p role="status">
        {status === "missing" ? "Map unavailable: no Android Maps key is configured. Browse the venue list below."
          : status === "error" ? "Google Maps could not load. Browse the venue list below."
          : status === "loading" ? "Loading Google Maps… The venue list is available below."
          : `${pins.length} ${pins.length === 1 ? "pin" : "pins"} · Browse matching venues below.`}
      </p>
      {(status === 'error' || status === 'ready') && <button className="map-retry" onClick={() => setAttempt(value => value + 1)}>{status === 'ready' ? 'Reload map' : 'Retry map'}</button>}
    </section>
  );
}
