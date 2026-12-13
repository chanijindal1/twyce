import { Ionicons } from '@expo/vector-icons';
import MapWithCards from '../components/MapWithCards';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CityPicker, Empty, SectionTitle, StoreCard, Button } from '../components/ui';
import { cityById, storeById } from '../data';
import { useApp } from '../store';
import { colors } from '../theme';

export default function HomeScreen({ navigation }: any) {
  const { favorites, cityId } = useApp();
  const city = cityById(cityId);
  const saved = favorites.map(storeById).filter(Boolean) as any[];
  const savedHere = saved.filter((s) => s.city === cityId);
  const savedElsewhere = saved.filter((s) => s.city !== cityId);
  const picks = city.stores.filter((s) => s.why).slice(0, 6);
  const markets = city.stores.filter((s) => s.recurring).slice(0, 4);
  const open = (id: string) => navigation.navigate('Store', { id });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>Twyce</Text>
          <Text style={{ fontSize: 15, color: colors.quiet, marginTop: 4 }}>Secondhand shops, flea markets and swaps, city by city.</Text>
        </View>
        <View style={{ marginTop: 14 }}>
          <CityPicker />
        </View>

        <SectionTitle right={<Pressable onPress={() => navigation.navigate('Discover', { view: 'map' })}><Text style={{ color: colors.sageDark, fontWeight: '700' }}>Full map</Text></Pressable>}>
          {city.stores.length} spots in {city.name}
        </SectionTitle>
        <View style={{ height: 340, marginHorizontal: 16, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.line }}>
          <MapWithCards key={city.id} stores={city.stores} center={city.center} zoom={city.zoom} onOpen={open} />
        </View>

        <SectionTitle>Your saved spots in {city.name}</SectionTitle>
        {savedHere.length ? (
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            {savedHere.map((s) => <StoreCard key={s.id} store={s} onPress={() => open(s.id)} />)}
            {savedHere.length > 1 ? (
              <View style={{ marginTop: 4 }}>
                <Button label="Plan a thrift day" icon="walk-outline" onPress={() => navigation.navigate('Plan')} />
              </View>
            ) : null}
          </View>
        ) : (
          <Empty icon="heart-outline" title="Nothing saved yet" text={`Tap the heart on any shop in ${city.name} and it will live here.`} />
        )}

        {markets.length ? (
          <>
            <SectionTitle>Markets to plan around</SectionTitle>
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {markets.map((s) => <StoreCard key={s.id} store={s} onPress={() => open(s.id)} />)}
            </View>
          </>
        ) : null}

        {picks.length ? (
          <>
            <SectionTitle>Top picks</SectionTitle>
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {picks.map((s) => <StoreCard key={s.id} store={s} onPress={() => open(s.id)} />)}
            </View>
          </>
        ) : null}

        {savedElsewhere.length ? (
          <>
            <SectionTitle>Saved in other cities</SectionTitle>
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {savedElsewhere.map((s) => <StoreCard key={s.id} store={s} onPress={() => open(s.id)} />)}
            </View>
          </>
        ) : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, marginTop: 24 }}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.quiet} />
          <Text style={{ fontSize: 12, color: colors.quiet }}>The directory is stored on your phone, so lists work offline.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
