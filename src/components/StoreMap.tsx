import React from 'react';
import { WebView } from 'react-native-webview';
import { Store } from '../data/types';
import { mapHtml } from './mapHtml';

export default function StoreMap({ stores, center, zoom, onOpen }: { stores: Store[]; center: [number, number]; zoom: number; onOpen: (id: string) => void }) {
  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: mapHtml(stores, center, zoom), baseUrl: 'https://twyce.app/' }}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      nestedScrollEnabled
      onMessage={(e) => {
        try {
          const m = JSON.parse(e.nativeEvent.data);
          if (m.open) onOpen(m.open);
        } catch {}
      }}
      style={{ flex: 1 }}
    />
  );
}
