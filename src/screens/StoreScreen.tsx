import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import StoreMap from '../components/StoreMap';
import { Button, TypeBadge } from '../components/ui';
import { storeById } from '../data';
import { useApp } from '../store';
import { colors } from '../theme';
import { openDirections, openInstagram, openUrl, priceLabel } from '../utils';

function Row({ icon, text }: { icon: string; text?: string | null }) {
  if (!text) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 6 }}>
      <Ionicons name={icon as any} size={18} color={colors.sage} style={{ marginTop: 1 }} />
      <Text style={{ flex: 1, fontSize: 15, color: colors.ink, lineHeight: 21 }}>{text}</Text>
    </View>
  );
}

export default function StoreScreen({ route }: any) {
  const store = storeById(route.params.id);
  const { isFavorite, toggleFavorite } = useApp();
  if (!store) return <Text style={{ padding: 20 }}>This place is no longer listed.</Text>;
  const fav = isFavorite(store.id);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.paper }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
      <TypeBadge type={store.type} />
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink }}>{store.name}</Text>
      {store.why ? <Text style={{ fontSize: 16, color: colors.ink, lineHeight: 23 }}>{store.why}</Text> : null}
      <View style={{ backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14 }}>
        <Row icon="location-outline" text={[store.address, store.neighborhood].filter(Boolean).join(', ')} />
        <Row icon="calendar-outline" text={store.recurring} />
        <Row icon="time-outline" text={store.hours ? `${store.hours} (check before you go)` : 'Hours not confirmed yet, check before you go'} />
        <Row icon="cash-outline" text={store.price ? `Prices: ${priceLabel(store.price, store.city)}` : null} />
        <Row icon="pricetags-outline" text={store.tags?.length ? store.tags.join(', ') : null} />
        <Row icon="alert-circle-outline" text={store.verify ? `Heads up: ${store.verify}` : null} />
      </View>
      <View style={{ height: 180, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.line }}>
        <StoreMap stores={[store]} center={[store.lat, store.lng]} zoom={15} onOpen={() => {}} />
      </View>
      <View style={{ gap: 10 }}>
        <Button label="Directions" icon="navigate-outline" onPress={() => openDirections(store)} />
        <Button label={fav ? 'Saved' : 'Save to my spots'} icon={fav ? 'heart' : 'heart-outline'} kind="ghost" onPress={() => toggleFavorite(store.id)} />
        {store.instagram ? <Button label={`@${store.instagram.replace(/^@/, '')}`} icon="logo-instagram" kind="ghost" onPress={() => openInstagram(store.instagram!)} /> : null}
        {store.website ? <Button label="Website" icon="globe-outline" kind="ghost" onPress={() => openUrl(store.website!)} /> : null}
      </View>
      {store.sources?.length ? <Text style={{ fontSize: 12, color: colors.quiet }}>Found via {store.sources.join(', ')}</Text> : null}
    </ScrollView>
  );
}
