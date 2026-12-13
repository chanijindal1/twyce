import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Store } from '../data/types';
import { useApp } from '../store';
import { colors, typeOf } from '../theme';
import { priceLabel } from '../utils';
import { Ionicons } from '@expo/vector-icons';
import StoreMap, { StoreMapHandle } from './StoreMap';

// Map with a swipeable card carousel. Swiping a card highlights its pin; tapping a pin scrolls to its card.
export default function MapWithCards({ stores, center, zoom, onOpen }: { stores: Store[]; center: [number, number]; zoom: number; onOpen: (id: string) => void }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(300, width - 80);
  const step = cardW + 10;
  const map = useRef<StoreMapHandle>(null);
  const list = useRef<FlatList<Store>>(null);
  const [active, setActive] = useState<string | null>(stores[0]?.id ?? null);
  const { isFavorite, toggleFavorite } = useApp();

  const onSelect = useCallback(
    (id: string) => {
      setActive(id);
      const i = stores.findIndex((s) => s.id === id);
      if (i >= 0) list.current?.scrollToOffset({ offset: i * step, animated: true });
    },
    [stores, step],
  );

  return (
    <View style={{ flex: 1 }}>
      <StoreMap ref={map} stores={stores} center={center} zoom={zoom} onSelect={onSelect} initial={stores[0]?.id} />
      <FlatList
        ref={list}
        data={stores}
        horizontal
        keyExtractor={(s) => s.id}
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 12, gap: 10 }}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 24, flexGrow: 0 }}
        getItemLayout={(_, i) => ({ length: step, offset: i * step, index: i })}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / step);
          const s = stores[Math.max(0, Math.min(stores.length - 1, i))];
          if (s && s.id !== active) {
            setActive(s.id);
            map.current?.select(s.id);
          }
        }}
        renderItem={({ item }) => {
          const t = typeOf(item.type);
          const on = item.id === active;
          const fav = isFavorite(item.id);
          return (
            <Pressable
              onPress={() => onOpen(item.id)}
              style={{ width: cardW, backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: on ? 2 : 1, borderColor: on ? colors.ink : colors.line, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 3 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.color }} />
                <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: colors.ink }} numberOfLines={1}>{item.name}</Text>
                <Pressable hitSlop={10} onPress={() => toggleFavorite(item.id)}>
                  <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? colors.rouge : colors.quiet} />
                </Pressable>
              </View>
              <Text style={{ fontSize: 12, color: colors.quiet, marginTop: 3 }} numberOfLines={1}>
                {[t.label, item.neighborhood, priceLabel(item.price, item.city)].filter(Boolean).join(' · ')}
              </Text>
              <Text style={{ fontSize: 13, color: colors.ink, marginTop: 4, lineHeight: 18 }} numberOfLines={2}>
                {item.why ?? item.recurring ?? item.address ?? ''}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
