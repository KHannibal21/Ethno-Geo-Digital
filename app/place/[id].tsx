// app/place/[id].tsx
// Детальный экран топонима с двумя кнопками шаринга (на изображении и внизу)

import { IconSymbol } from '@/components/ui/icon-symbol';
import { PLACES, type Place } from '@/constants/places';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Alert,
    Animated,
    Image,
    Linking,
    Platform,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORY_COLORS: Record<Place['category'], string> = {
  hydro: '#3498DB',
  oronym: '#27AE60',
  oikonym: '#F39C12',
  sacred: '#9B59B6',
};

const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/800x400/4A6A3B/FFFFFF?text=Ethno-Geo-Digital';

interface Params {
  id: string;
  name: string;
  nameKk: string;
  etymology: string;
  legend: string;
  category: Place['category'];
  categoryKz: string;
  lat: string;
  lng: string;
  facts?: string;
}

export default function PlaceDetailScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const params = useLocalSearchParams<Params>();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const fullPlace = PLACES.find(p => p.id === params.id);
  const place: Place = fullPlace || {
    id: params.id,
    name: params.name || '',
    nameKk: params.nameKk || '',
    etymology: params.etymology || '',
    legend: params.legend || '',
    category: params.category || 'sacred',
    categoryKz: params.categoryKz || 'киелі орын',
    coordinates: {
      latitude: parseFloat(params.lat || '0'),
      longitude: parseFloat(params.lng || '0'),
    },
    facts: params.facts ? JSON.parse(params.facts) : [],
    imageUrl: fullPlace?.imageUrl || '',
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const categoryColor = CATEGORY_COLORS[place.category] || colors.tint;
  const imageUrl = place.imageUrl && place.imageUrl.trim() !== '' ? place.imageUrl : PLACEHOLDER_IMAGE;

  const openInMaps = () => {
    const { latitude, longitude } = place.coordinates;
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}&z=14`,
      android: `geo:${latitude},${longitude}?z=14`,
      default: `https://maps.google.com/?q=${latitude},${longitude}`,
    });
    if (url) Linking.openURL(url).catch(() => Alert.alert('Қате', 'Картаны ашу мүмкін болмады'));
  };

  const handleShare = async () => {
    try {
      let shareText = `📍 ${place.name} (${place.nameKk})\n\n`;
      shareText += `📖 Этимологиясы: ${place.etymology}\n\n`;
      shareText += `🏔️ Аңыз бен тарих: ${place.legend}\n\n`;
      if (place.facts && place.facts.length > 0) {
        shareText += `💡 Қызықты деректер:\n${place.facts.map(f => `• ${f}`).join('\n')}\n\n`;
      }
      shareText += `📍 Координаттар: ${place.coordinates.latitude.toFixed(4)}°, ${place.coordinates.longitude.toFixed(4)}°\n`;
      shareText += `🔗 Ethno-Geo-Digital қосымшасы арқылы бөлісті`;

      await Share.share({
        message: shareText,
        title: place.name,
      });
    } catch (error) {
      Alert.alert('Қате', 'Бөлісу мүмкін болмады');
    }
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.push('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUrl }} style={styles.image} />
          <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card + 'CC', ...Shadows.small }]} onPress={goBack}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.shareButton, { backgroundColor: colors.card + 'CC', ...Shadows.small }]} onPress={handleShare}>
            <IconSymbol name="square.and.arrow.up" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <View style={[styles.content, { paddingBottom: Spacing.xl }]}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
              <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
              <Text style={[styles.categoryText, { color: categoryColor }]}>{place.categoryKz}</Text>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>{place.name}</Text>
            <Text style={[styles.subtitle, { color: colors.secondaryText }]}>{place.nameKk}</Text>

            <TouchableOpacity style={[styles.coordsButton, { backgroundColor: colors.card, ...Shadows.small }]} onPress={openInMaps}>
              <IconSymbol name="location.fill" size={18} color={colors.tint} />
              <Text style={[styles.coordsText, { color: colors.text }]}>
                {place.coordinates.latitude.toFixed(4)}°, {place.coordinates.longitude.toFixed(4)}°
              </Text>
              <IconSymbol name="chevron.right" size={16} color={colors.icon} />
            </TouchableOpacity>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>📖 Этимологиясы</Text>
              <Text style={[styles.sectionText, { color: colors.text }]}>{place.etymology}</Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>🏔️ Аңыз бен тарих</Text>
              <Text style={[styles.sectionText, { color: colors.text }]}>{place.legend}</Text>
            </View>

            {place.facts && place.facts.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>💡 Қызықты деректер</Text>
                {place.facts.map((fact, index) => (
                  <View key={index} style={styles.factRow}>
                    <IconSymbol name="star.fill" size={14} color={colors.accent} />
                    <Text style={[styles.factText, { color: colors.secondaryText }]}>{fact}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Дополнительная кнопка поделиться внизу (для удобства) */}
            <TouchableOpacity style={[styles.shareButtonBottom, { backgroundColor: colors.tint, ...Shadows.medium }]} onPress={handleShare}>
              <IconSymbol name="square.and.arrow.up" size={20} color="#fff" />
              <Text style={styles.shareButtonBottomText}>Бөлісу</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: { position: 'relative', width: '100%', height: 260 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  backButton: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  categoryText: { fontSize: Typography.caption.fontSize, fontWeight: '500' },
  title: { ...Typography.heading1, fontSize: 28, marginBottom: Spacing.xs },
  subtitle: { ...Typography.body, marginBottom: Spacing.md },
  coordsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  coordsText: { ...Typography.bodySmall, flex: 1, marginLeft: Spacing.sm },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { ...Typography.heading2, fontSize: 20, marginBottom: Spacing.sm },
  sectionText: { ...Typography.body, lineHeight: 24 },
  factRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm, flexWrap: 'wrap' },
  factText: { ...Typography.bodySmall, flex: 1 },
  shareButtonBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  shareButtonBottomText: {
    ...Typography.button,
    color: '#fff',
    fontWeight: '600',
  },
});