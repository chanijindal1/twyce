import { City, Store } from './types';
import amsterdam from './amsterdam.json';
import vienna from './vienna.json';
import la from './la.json';
import sellers from './sellers.json';

const withIds = (city: string, list: any[]): Store[] =>
  list
    .filter((s) => typeof s.lat === 'number' && typeof s.lng === 'number')
    .map((s, i) => ({ ...s, city, id: s.id ? String(s.id) : `${city}-${i}-${String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }));

export const cities: City[] = [
  { id: 'amsterdam', name: 'Amsterdam', country: 'Netherlands', center: [52.3676, 4.9041], zoom: 13, stores: withIds('amsterdam', amsterdam as any[]) },
  { id: 'vienna', name: 'Vienna', country: 'Austria', center: [48.2049, 16.3638], zoom: 13, stores: withIds('vienna', vienna as any[]) },
  { id: 'la', name: 'Los Angeles', country: 'USA', center: [34.0522, -118.2837], zoom: 10, stores: withIds('la', la as any[]) },
];

export type Seller = {
  city: string;
  name: string;
  instagram?: string | null;
  tiktok?: string | null;
  website?: string | null;
  what: string;
  where?: string | null;
};
export const allSellers: Seller[] = sellers as Seller[];

export const cityById = (id: string) => cities.find((c) => c.id === id) ?? cities[0];
export const allStores: Store[] = cities.flatMap((c) => c.stores);
const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Saves from v1 used ids like "amsterdam-3-episode-nine-streets"; match them by city and name.
export const storeById = (id: string) =>
  allStores.find((s) => s.id === id) ??
  (() => {
    const m = /^([a-z]+)-\d+-(.+)$/.exec(id);
    return m ? allStores.find((s) => s.city === m[1] && slug(s.name) === m[2]) : undefined;
  })();
