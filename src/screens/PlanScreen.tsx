import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Button, Empty } from '../components/ui';
import { cityById, storeById } from '../data';
import { Store } from '../data/types';
import { useApp } from '../store';
import { colors, typeOf } from '../theme';
import { distanceKm, orderRoute, routeUrl } from '../utils';

export default function PlanScreen({ navigation }: any) {
  const { favorites, cityId } = useApp();
  const city = cityById(cityId);
  const stops = orderRoute((favorites.map(storeById).filter(Boolean) as Store[]).filter((s) => s.city === cityId)).slice(0, 10);
  const total = stops.reduce((sum, s, i) => (i ? sum + distanceKm(stops[i - 1], s) : 0), 0);

  if (stops.length < 2) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.paper, paddingTop: 24 }}>
        <Empty icon="walk-outline" title="Save two or more spots" text={`Save shops in ${city.name} and we'll put them in a walking order for you.`} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.paper }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.ink }}>Your thrift day in {city.name}</Text>
      <Text style={{ fontSize: 14, color: colors.quiet, marginTop: 4, marginBottom: 16 }}>
        {stops.length} stops, about {total.toFixed(1)} km in a straight line. Ordered so you don't double back.
      </Text>
      {stops.map((s, i) => (
        <View key={s.id} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: typeOf(s.type).color, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{i + 1}</Text>
            </View>
            {i < stops.length - 1 ? <View style={{ width: 2, flex: 1, backgroundColor: colors.line, marginVertical: 2 }} /> : null}
          </View>
          <View style={{ flex: 1, paddingBottom: 18 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }} onPress={() => navigation.navigate('Store', { id: s.id })}>{s.name}</Text>
            <Text style={{ fontSize: 13, color: colors.quiet }}>{[typeOf(s.type).label, s.neighborhood, s.hours].filter(Boolean).join(' · ')}</Text>
            {i < stops.length - 1 ? (
              <Text style={{ fontSize: 12, color: colors.quiet, marginTop: 6 }}>
                <Ionicons name="walk-outline" size={12} /> {distanceKm(s, stops[i + 1]).toFixed(1)} km to next stop
              </Text>
            ) : null}
          </View>
        </View>
      ))}
      <View style={{ marginTop: 8 }}>
        <Button label="Open walking route in Maps" icon="navigate-outline" onPress={() => Linking.openURL(routeUrl(stops))} />
      </View>
    </ScrollView>
  );
}
