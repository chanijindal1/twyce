import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, CityPicker, Empty, SectionTitle, StoreCard } from '../components/ui';
import { cityById } from '../data';
import { useApp } from '../store';
import { colors } from '../theme';

const KINDS = ['Clothing swap', 'Yard sale', 'Estate sale', 'Pop-up market', 'Closet sale'];

const ESTATE_TIPS: Record<string, string> = {
  amsterdam: 'In the Netherlands estate sales are called house clearance sales. Look on Marktplaats for "inboedel" or "woningontruiming" listings, and check auction houses with estate days. Most cleared homes end up in kringloop (thrift) stores, so those restock fast.',
  vienna: 'In Vienna estates usually go to the Dorotheum auction house or to clearance dealers (search "Verlassenschaft" or "Haushaltsauflösung" on willhaben). Viewing days are free to walk around.',
  la: 'Estate sales are common in LA, mostly on weekends. Listings go up a few days ahead on estate sale sites.',
};

function Field(props: any) {
  return (
    <TextInput
      placeholderTextColor={colors.quiet}
      {...props}
      style={[{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, color: colors.ink }, props.style]}
    />
  );
}

export default function SwapScreen({ navigation }: any) {
  const { cityId, events, addEvent, removeEvent } = useApp();
  const city = cityById(cityId);
  const [form, setForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');
  const [notes, setNotes] = useState('');
  const [kind, setKind] = useState(KINDS[0]);
  const mine = events.filter((e) => e.city === cityId);
  const recurring = city.stores.filter((s) => s.recurring || s.type === 'swap' || s.type === 'flea' || s.type === 'market' || s.type === 'estate');

  const save = () => {
    if (!title.trim() || !date.trim() || !place.trim()) {
      const msg = 'Add a name, a date and a place.';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Almost there', msg);
      return;
    }
    addEvent({ city: cityId, title: title.trim(), date: date.trim(), place: place.trim(), notes: notes.trim(), kind });
    setTitle(''); setDate(''); setPlace(''); setNotes(''); setForm(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>Swap</Text>
            <Text style={{ fontSize: 15, color: colors.quiet, marginTop: 4 }}>Clothing swaps, yard sales, estate sales and secondhand markets.</Text>
          </View>
          <View style={{ marginTop: 14 }}><CityPicker /></View>

          <SectionTitle right={!form ? <Pressable onPress={() => setForm(true)}><Text style={{ color: colors.sageDark, fontWeight: '700' }}>+ Host one</Text></Pressable> : null}>
            Your events
          </SectionTitle>
          {form ? (
            <View style={{ marginHorizontal: 16, gap: 10, backgroundColor: colors.sageLight, padding: 14, borderRadius: 14 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {KINDS.map((k) => <Chip key={k} label={k} active={kind === k} onPress={() => setKind(k)} />)}
              </ScrollView>
              <Field placeholder="Event name, e.g. Sunday closet swap or estate sale" value={title} onChangeText={setTitle} />
              <Field placeholder="When, e.g. Sat 14 Feb, 11:00-15:00" value={date} onChangeText={setDate} />
              <Field placeholder={`Where in ${city.name}`} value={place} onChangeText={setPlace} />
              <Field placeholder="Notes: sizes, what to bring, entry fee" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
              <Button label="Save event" icon="checkmark" onPress={save} />
              <Button label="Cancel" kind="ghost" onPress={() => setForm(false)} />
              <Text style={{ fontSize: 12, color: colors.quiet }}>For now events are saved on this phone. Sharing with other users comes with accounts in a later version.</Text>
            </View>
          ) : mine.length ? (
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {mine.map((e) => (
                <View key={e.id} style={{ backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14, flexDirection: 'row', gap: 12 }}>
                  <Ionicons name="swap-horizontal-outline" size={22} color={colors.rose} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{e.title}</Text>
                    <Text style={{ fontSize: 13, color: colors.quiet, marginTop: 2 }}>{e.kind} · {e.date}</Text>
                    <Text style={{ fontSize: 13, color: colors.ink, marginTop: 2 }}>{e.place}</Text>
                    {e.notes ? <Text style={{ fontSize: 13, color: colors.quiet, marginTop: 4 }}>{e.notes}</Text> : null}
                  </View>
                  <Pressable hitSlop={10} onPress={() => removeEvent(e.id)} accessibilityLabel="Delete event">
                    <Ionicons name="trash-outline" size={18} color={colors.quiet} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <Empty icon="people-outline" title="Host a swap" text="Set up a clothing swap or yard sale and keep the details here." />
          )}

          <SectionTitle>Estate and house clearance sales</SectionTitle>
          <View style={{ marginHorizontal: 16, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14, flexDirection: 'row', gap: 12 }}>
            <Ionicons name="home-outline" size={22} color={colors.gold} />
            <Text style={{ flex: 1, fontSize: 14, color: colors.ink, lineHeight: 20 }}>{ESTATE_TIPS[cityId] ?? 'Estate sales are where whole households are sold at once. Add one you find with Host one above.'}</Text>
          </View>

          <SectionTitle>Markets, swaps and estate sales in {city.name}</SectionTitle>
          {recurring.length ? (
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {recurring.map((s) => <StoreCard key={s.id} store={s} onPress={() => navigation.navigate('Store', { id: s.id })} />)}
            </View>
          ) : (
            <Empty icon="calendar-outline" title="Coming soon" text={`We are still collecting markets for ${city.name}.`} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
