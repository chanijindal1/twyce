import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapWithCards from '../components/MapWithCards';
import { Chip, CityPicker, Empty, StoreCard } from '../components/ui';
import { cityById } from '../data';
import { useApp } from '../store';
import { colors, typeOf } from '../theme';

export default function DiscoverScreen({ navigation, route }: any) {
  const { cityId } = useApp();
  const city = cityById(cityId);
  const [q, setQ] = useState('');
  const [type, setType] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'map'>(route?.params?.view ?? 'map');

  React.useEffect(() => {
    if (route?.params?.view) setView(route.params.view);
  }, [route?.params?.view]);
  const types = useMemo(() => Array.from(new Set(city.stores.map((s) => s.type))), [city]);
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return city.stores.filter(
      (s) =>
        (!type || s.type === type) &&
        (!needle ||
          [s.name, s.neighborhood, s.address, s.why, ...(s.tags ?? [])].filter(Boolean).join(' ').toLowerCase().includes(needle)),
    );
  }, [city, q, type]);
  const open = useCallback((id: string) => navigation.navigate('Store', { id }), [navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top']}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>Discover</Text>
        <View style={{ flexDirection: 'row', backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>
          {(['map', 'list'] as const).map((v) => (
            <Pressable key={v} onPress={() => setView(v)} style={{ paddingHorizontal: 12, paddingVertical: 7, backgroundColor: view === v ? colors.sage : 'transparent', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
              <Ionicons name={v === 'list' ? 'list-outline' : 'map-outline'} size={16} color={view === v ? '#fff' : colors.ink} />
              <Text style={{ fontWeight: '600', color: view === v ? '#fff' : colors.ink }}>{v === 'list' ? 'List' : 'Map'}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ marginTop: 10 }}>
        <CityPicker />
      </View>
      <View style={{ marginHorizontal: 16, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 12 }}>
        <Ionicons name="search" size={18} color={colors.quiet} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={`Search ${city.name}: name, area, "designer"…`}
          placeholderTextColor={colors.quiet}
          style={{ flex: 1, paddingVertical: 11, fontSize: 15, color: colors.ink }}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Chip label="All" active={!type} onPress={() => setType(null)} />
          {types.map((t) => (
            <Chip key={t} label={typeOf(t).label} color={typeOf(t).color} active={type === t} onPress={() => setType(type === t ? null : t)} />
          ))}
        </ScrollView>
      </View>
      <Text style={{ paddingHorizontal: 16, color: colors.quiet, fontSize: 13, marginBottom: 6 }}>
        {results.length} {results.length === 1 ? 'place' : 'places'}
      </Text>
      {view === 'map' ? (
        <View style={{ flex: 1, marginHorizontal: 16, marginBottom: 12, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.line }}>
          <MapWithCards key={city.id + (type ?? '') + q} stores={results} center={city.center} zoom={city.zoom} onOpen={open} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 10 }}
          renderItem={({ item }) => <StoreCard store={item} onPress={() => open(item.id)} />}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Empty icon="search-outline" title="No matches" text="Try another word or clear the filter." />}
        />
      )}
    </SafeAreaView>
  );
}
