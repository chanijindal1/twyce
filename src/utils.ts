import { Linking, Platform } from 'react-native';
import { Store } from './data/types';

export const openDirections = (s: Store) => {
  const q = encodeURIComponent(`${s.name} ${s.address ?? ''}`.trim());
  const url =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?daddr=${s.lat},${s.lng}&q=${q}`
      : `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
  Linking.openURL(url);
};

export const openInstagram = (handle: string) =>
  Linking.openURL(`https://www.instagram.com/${handle.replace(/^@/, '')}/`);

export const openUrl = (url: string) => Linking.openURL(url.startsWith('http') ? url : `https://${url}`);

const toRad = (d: number) => (d * Math.PI) / 180;
export const distanceKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// Nearest-neighbour ordering, good enough for a walking day of 3-8 stops.
export const orderRoute = (stops: Store[]): Store[] => {
  if (stops.length < 3) return stops;
  const left = [...stops];
  const route = [left.shift()!];
  while (left.length) {
    const last = route[route.length - 1];
    let best = 0;
    left.forEach((s, i) => {
      if (distanceKm(last, s) < distanceKm(last, left[best])) best = i;
    });
    route.push(left.splice(best, 1)[0]);
  }
  return route;
};

export const routeUrl = (stops: Store[]) => {
  if (!stops.length) return '';
  const pts = stops.map((s) => `${s.lat},${s.lng}`);
  const dest = pts[pts.length - 1];
  const way = pts.slice(0, -1).join('|');
  return `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${dest}${way ? `&waypoints=${encodeURIComponent(way)}` : ''}`;
};

export const priceLabel = (p?: number | null, city?: string) =>
  p ? (city === 'la' ? '$' : '€').repeat(Math.max(1, Math.min(3, p))) : '';
