import type { Listing } from '../data';
import { venueMapPosition } from '../domain/catalog';
import symbol from '../assets/dusk-logo-new.png';
export const markerIcon = symbol;

/** One marker per stable venue. Select the first currently filtered preview, never an unrelated offer. */
export function venuePins(listings: readonly Listing[]) {
  const pins = new Map<string, { listing: Listing; coordinate: { lat: number; lng: number }; count: number }>();
  const inconsistent = new Set<string>();
  for (const listing of listings) {
    const coordinate = venueMapPosition(listing.venue);
    if (!coordinate) continue;
    const id = listing.venue.id;
    const previous = pins.get(id);
    if (previous) {
      if (previous.coordinate.lat !== coordinate.lat || previous.coordinate.lng !== coordinate.lng) inconsistent.add(id);
      previous.count++;
    } else pins.set(id, { listing, coordinate, count: 1 });
  }
  return [...pins].filter(([id]) => !inconsistent.has(id)).map(([, pin]) => pin);
}
