import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Store } from '../data/types';
import { mapHtml } from './mapHtml';

export type StoreMapHandle = { select: (id: string) => void };
type Props = { stores: Store[]; center: [number, number]; zoom: number; onSelect?: (id: string) => void; initial?: string | null };

const StoreMap = forwardRef<StoreMapHandle, Props>(({ stores, center, zoom, onSelect, initial }, ref) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => mapHtml(stores, center, zoom, initial), [stores, center, zoom]);
  useImperativeHandle(ref, () => ({
    select: (id) => frame.current?.contentWindow?.postMessage(JSON.stringify({ select: id }), '*'),
  }));
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const m = JSON.parse(e.data);
        if (m.select) onSelect?.(m.select);
      } catch {}
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [onSelect]);
  return <iframe ref={frame} srcDoc={html} style={{ border: 0, width: '100%', height: '100%', flex: 1 }} title="Map" />;
});
export default StoreMap;
