import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { cities } from '../data';
import { Store } from '../data/types';
import { useApp } from '../store';
import { colors, typeOf } from '../theme';
import { priceLabel } from '../utils';

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.ink, borderColor: colors.ink }]}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
    >
      {color ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function CityPicker() {
  const { cityId, setCity } = useApp();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {cities.map((c) => (
        <Chip key={c.id} label={c.name} active={c.id === cityId} onPress={() => setCity(c.id)} />
      ))}
    </ScrollView>
  );
}

export function TypeBadge({ type }: { type: string }) {
  const t = typeOf(type);
  return (
    <View style={styles.badge}>
      <View style={[styles.dot, { backgroundColor: t.color }]} />
      <Text style={styles.badgeText}>{t.label}</Text>
    </View>
  );
}

export function StoreCard({ store, onPress, style }: { store: Store; onPress: () => void; style?: ViewStyle }) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(store.id);
  const t = typeOf(store.type);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}>
      <View style={[styles.cardIcon, { backgroundColor: t.color + '22' }]}>
        <Ionicons name={t.icon as any} size={20} color={t.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle} numberOfLines={1}>{store.name}</Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {[t.label, store.neighborhood, priceLabel(store.price, store.city)].filter(Boolean).join(' · ')}
        </Text>
        {store.why ? <Text style={styles.cardWhy} numberOfLines={2}>{store.why}</Text> : null}
        {store.recurring ? <Text style={styles.cardWhen}>{store.recurring}</Text> : null}
      </View>
      <Pressable hitSlop={12} onPress={() => toggleFavorite(store.id)} accessibilityLabel={fav ? 'Remove from saved' : 'Save'}>
        <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? colors.rouge : colors.quiet} />
      </Pressable>
    </Pressable>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.section}>{children}</Text>
      {right}
    </View>
  );
}

export function Empty({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon as any} size={32} color={colors.sage} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

export function Button({ label, icon, onPress, kind = 'primary' }: { label: string; icon?: string; onPress: () => void; kind?: 'primary' | 'ghost' }) {
  const primary = kind === 'primary';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.btn, primary ? styles.btnPrimary : styles.btnGhost, pressed && { opacity: 0.8 }]}>
      {icon ? <Ionicons name={icon as any} size={18} color={primary ? '#fff' : colors.ink} /> : null}
      <Text style={[styles.btnText, { color: primary ? '#fff' : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 16, paddingVertical: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  dot: { width: 8, height: 8, borderRadius: 4 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.sageLight },
  badgeText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  cardIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  cardMeta: { fontSize: 13, color: colors.quiet, marginTop: 2 },
  cardWhy: { fontSize: 13, color: colors.ink, marginTop: 4, lineHeight: 18 },
  cardWhen: { fontSize: 12, color: colors.rouge, marginTop: 4, fontWeight: '600' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 20, marginBottom: 10 },
  section: { fontSize: 18, fontWeight: '700', color: colors.ink },
  empty: { alignItems: 'center', padding: 28, gap: 8, marginHorizontal: 16, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.line },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  emptyText: { fontSize: 14, color: colors.quiet, textAlign: 'center', lineHeight: 20 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 13, paddingHorizontal: 18, borderRadius: 12 },
  btnPrimary: { backgroundColor: colors.sage },
  btnGhost: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  btnText: { fontSize: 15, fontWeight: '600' },
});
