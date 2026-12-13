import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { Store } from '../data/types';
import { mapHtml } from './mapHtml';

export type StoreMapHandle = { select: (id: string) => void };
type Props = { stores: Store[]; center: [number, number]; zoom: number; onSelect?: (id: string) => void; onVisible?: (ids: string[]) => void; initial?: string | null; bottomPad?: number };

const StoreMap = forwardRef<StoreMapHandle, Props>(({ stores, center, zoom, onSelect, onVisible, initial, bottomPad }, ref) => {
  const web = useRef<any>(null);
  const html = useMemo(() => mapHtml(stores, center, zoom, initial, bottomPad), [stores, center, zoom, bottomPad]);
  useImperativeHandle(ref, () => ({
    select: (id) => web.current?.injectJavaScript(`window.selectStore && window.selectStore(${JSON.stringify(id)}, true); true;`),
  }));
  return (
    <WebView
      ref={web}
      originWhitelist={['*']}
      source={{ html, baseUrl: 'https://twyce.app/' }}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      nestedScrollEnabled
      onMessage={(e) => {
        try {
          const m = JSON.parse(e.nativeEvent.data);
          if (m.select) onSelect?.(m.select);
          if (m.visible) onVisible?.(m.visible);
        } catch {}
      }}
      style={{ flex: 1 }}
    />
  );
});
export default StoreMap;
