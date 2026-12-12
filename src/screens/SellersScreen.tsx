import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CityPicker, Empty, SectionTitle } from '../components/ui';
import { allSellers, cityById } from '../data';
import { useApp } from '../store';
import { colors } from '../theme';
import { openInstagram, openUrl } from '../utils';

export default function SellersScreen() {
  const { cityId, gems, addGem } = useApp();
  const city = cityById(cityId);
  const sellers = allSellers.filter((s) => s.city === cityId);
  const myGems = gems.filter((g) => g.city === cityId);
  const [name, setName] = useState('');
  const [where, setWhere] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const input = { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, color: colors.ink } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>Independent sellers</Text>
          <Text style={{ fontSize: 15, color: colors.quiet, marginTop: 4 }}>Small resellers, pop-ups and online vintage you won't find on a map.</Text>
        </View>
        <View style={{ marginTop: 14 }}><CityPicker /></View>

        <SectionTitle>In {city.name}</SectionTitle>
        {sellers.length ? (
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            {sellers.map((s) => (
              <View key={s.name} style={{ backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14, gap: 6 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{s.name}</Text>
                <Text style={{ fontSize: 14, color: colors.ink, lineHeight: 20 }}>{s.what}</Text>
                {s.where ? <Text style={{ fontSize: 13, color: colors.quiet }}>{s.where}</Text> : null}
                <View style={{ flexDirection: 'row', gap: 16, marginTop: 4 }}>
                  {s.instagram ? (
                    <Pressable onPress={() => openInstagram(s.instagram!)} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                      <Ionicons name="logo-instagram" size={16} color={colors.sageDark} />
                      <Text style={{ color: colors.sageDark, fontWeight: '600' }}>@{s.instagram.replace(/^@/, '')}</Text>
                    </Pressable>
                  ) : null}
                  {s.website ? (
                    <Pressable onPress={() => openUrl(s.website!)} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                      <Ionicons name="globe-outline" size={16} color={colors.sageDark} />
                      <Text style={{ color: colors.sageDark, fontWeight: '600' }}>Website</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Empty icon="person-outline" title="Coming soon" text={`We're still collecting independent sellers in ${city.name}.`} />
        )}

        <SectionTitle>Share a hidden gem</SectionTitle>
        <View style={{ marginHorizontal: 16, gap: 10 }}>
          <TextInput style={input} placeholder="Shop or seller name" placeholderTextColor={colors.quiet} value={name} onChangeText={(t) => { setName(t); setSent(false); }} />
          <TextInput style={input} placeholder="Where (address, area or @handle)" placeholderTextColor={colors.quiet} value={where} onChangeText={setWhere} />
          <TextInput style={[input, { minHeight: 70, textAlignVertical: 'top' }]} multiline placeholder="Why it's worth a visit" placeholderTextColor={colors.quiet} value={note} onChangeText={setNote} />
          <Button
            label={sent ? 'Saved, thank you!' : 'Save hidden gem'}
            icon={sent ? 'checkmark' : 'diamond-outline'}
            onPress={() => {
              if (!name.trim()) return;
              addGem({ city: cityId, name: name.trim(), where: where.trim(), note: note.trim() });
              setName(''); setWhere(''); setNote(''); setSent(true);
            }}
          />
        </View>
        {myGems.length ? (
          <View style={{ paddingHorizontal: 16, gap: 8, marginTop: 14 }}>
            {myGems.map((g) => (
              <Text key={g.id} style={{ fontSize: 14, color: colors.ink }}>
                <Text style={{ fontWeight: '600' }}>{g.name}</Text>
                {g.where ? ` · ${g.where}` : ''}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
