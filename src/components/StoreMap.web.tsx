import React, { useEffect } from 'react';
import { Store } from '../data/types';
import { mapHtml } from './mapHtml';

export default function StoreMap({ stores, center, zoom, onOpen }: { stores: Store[]; center: [number, number]; zoom: number; onOpen: (id: string) => void }) {
  useEffect(() => {
    const h = (e: MessageEvent) => {
      try {
        const m = JSON.parse(e.data);
        if (m.open) onOpen(m.open);
      } catch {}
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [onOpen]);
  return <iframe srcDoc={mapHtml(stores, center, zoom)} style={{ border: 0, width: '100%', height: '100%', flex: 1 }} title="Map" />;
}
