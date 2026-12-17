import AsyncStorage from '@react-native-async-storage/async-storage';
import { storeById } from './data';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type SwapEvent = {
  id: string;
  city: string;
  title: string;
  date: string;
  place: string;
  kind: string;
  notes: string;
};

export type Gem = { id: string; city: string; name: string; where: string; note: string };

type State = {
  cityId: string;
  favorites: string[];
  events: SwapEvent[];
  gems: Gem[];
};

type Ctx = State & {
  setCity: (id: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addEvent: (e: Omit<SwapEvent, 'id'>) => void;
  removeEvent: (id: string) => void;
  addGem: (g: Omit<Gem, 'id'>) => void;
};

const KEY = 'twyce-state-v1';
const initial: State = { cityId: 'amsterdam', favorites: [], events: [], gems: [] };
const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setState({ ...initial, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const uid = () => Math.random().toString(36).slice(2, 10);
  const value: Ctx = {
    ...state,
    setCity: (cityId) => setState((s) => ({ ...s, cityId })),
    toggleFavorite: (id) =>
      setState((s) => ({
        ...s,
        favorites: s.favorites.some((f) => storeById(f)?.id === id)
          ? s.favorites.filter((f) => storeById(f)?.id !== id)
          : [...s.favorites, id],
      })),
    isFavorite: (id) => state.favorites.some((f) => f === id || storeById(f)?.id === id),
    addEvent: (e) => setState((s) => ({ ...s, events: [{ ...e, id: uid() }, ...s.events] })),
    removeEvent: (id) => setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) })),
    addGem: (g) => setState((s) => ({ ...s, gems: [{ ...g, id: uid() }, ...s.gems] })),
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp outside provider');
  return c;
};
