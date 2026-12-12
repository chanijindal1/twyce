export type Store = {
  id: string;
  city: string;
  name: string;
  type: string;
  neighborhood?: string | null;
  address?: string | null;
  lat: number;
  lng: number;
  price?: number | null;
  hours?: string | null;
  tags?: string[];
  why?: string | null;
  instagram?: string | null;
  website?: string | null;
  sources?: string[];
  recurring?: string | null;
  verify?: string | null;
};

export type City = {
  id: string;
  name: string;
  country: string;
  center: [number, number];
  zoom: number;
  stores: Store[];
};
