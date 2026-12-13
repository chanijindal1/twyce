import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Pressable, Text, View } from 'react-native';
import { Store } from '../data/types';
import { useApp } from '../store';
import { colors, typeOf } from '../theme';
import { priceLabel } from '../utils';
import StoreMap, { StoreMapHandle } from './StoreMap';

const PEEK = 96;

// Full map with name tags, plus a pull-up list of the shops currently in view.
export default function MapWithSheet({ stores, center, zoom, onOpen }: { stores: Store[]; center: [number, number]; zoom: number; onOpen: (id: string) => void }) {
  const map = useRef<StoreMapHandle>(null);
  const list = useRef<FlatList<Store>>(null);
  const [areaH, setAreaH] = useState(500);
  const [visible, setVisible] = useState<string[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const { isFavorite, toggleFavorite } = useApp();

  const openH = Math.max(PEEK, Math.round(areaH * 0.62));
  const h = useRef(new Animated.Value(PEEK)).current;
  const cur = useRef(PEEK);
  const [expanded, setExpanded] = useState(false);
  const snap = useCallback(
    (open: boolean) => {
      cur.current = open ? openH : PEEK;
      setExpanded(open);
      Animated.spring(h, { toValue: cur.current, useNativeDriver: false, bounciness: 0 }).start();
    },
    [h, openH],
  );
  const start = useRef(PEEK);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
        onPanResponderGrant: () => (start.current = cur.current),
        onPanResponderMove: (_, g) => h.setValue(Math.min(openH, Math.max(PEEK, start.current - g.dy))),
        onPanResponderRelease: (_, g) => snap(g.dy < -30 ? true : g.dy > 30 ? false : start.current > PEEK),
      }),
    [h, openH, snap],
  );

  const shown = useMemo(() => {
    const vis = visible ? stores.filter((s) => visible.includes(s.id)) : stores;
    if (!active) return vis;
    const a = stores.find((s) => s.id === active);
    return a ? [a, ...vis.filter((s) => s.id !== active)] : vis;
  }, [stores, visible, active]);

  const onSelect = useCallback(
    (id: string) => {
      setActive(id);
      list.current?.scrollToOffset({ offset: 0, animated: true });
    },
    [],
  );

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setAreaH(e.nativeEvent.layout.height)}>
      <StoreMap ref={map} stores={stores} center={center} zoom={zoom} onSelect={onSelect} onVisible={setVisible} bottomPad={PEEK + 20} />
      <Animated.View
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h, backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: -2 }, elevation: 8 }}
      >
        <View {...pan.panHandlers}>
          <Pressable onPress={() => snap(!expanded)} style={{ paddingTop: 8, paddingBottom: 10, paddingHorizontal: 16 }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: 'center', marginBottom: 10 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>
                {shown.length} {shown.length === 1 ? 'spot' : 'spots'} in this area
              </Text>
              <Ionicons name={expanded ? 'chevron-down' : 'chevron-up'} size={20} color={colors.quiet} />
            </View>
            {!expanded && shown[0] ? (
              <Text style={{ fontSize: 13, color: colors.quiet, marginTop: 4 }} numberOfLines={1}>
                {active ? shown[0].name : 'Pull up to see the list, or tap a name on the map'}
              </Text>
            ) : null}
          </Pressable>
        </View>
        <FlatList
          ref={list}
          data={shown}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          renderItem={({ item }) => {
            const t = typeOf(item.type);
            const on = item.id === active;
            const fav = isFavorite(item.id);
            return (
              <Pressable onPress={() => onOpen(item.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: on ? colors.sageLight : undefined, marginHorizontal: -8, paddingHorizontal: 8, borderRadius: on ? 10 : 0 }}>
                <Pressable hitSlop={8} onPress={() => { setActive(item.id); map.current?.select(item.id); }} accessibilityLabel="Show on map">
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: t.color + '26', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="location" size={16} color={t.color} />
                  </View>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.ink }} numberOfLines={1}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: colors.quiet, marginTop: 2 }} numberOfLines={1}>
                    {[t.label, item.neighborhood, priceLabel(item.price, item.city)].filter(Boolean).join(' · ')}
                  </Text>
                  {item.why ? <Text style={{ fontSize: 13, color: colors.ink, marginTop: 3 }} numberOfLines={1}>{item.why}</Text> : null}
                </View>
                <Pressable hitSlop={10} onPress={() => toggleFavorite(item.id)} accessibilityLabel={fav ? 'Remove from saved' : 'Save'}>
                  <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? colors.rouge : colors.quiet} />
                </Pressable>
              </Pressable>
            );
          }}
          ListEmptyComponent={<Text style={{ color: colors.quiet, paddingVertical: 12 }}>No spots here. Zoom out or move the map.</Text>}
        />
      </Animated.View>
    </View>
  );
}
