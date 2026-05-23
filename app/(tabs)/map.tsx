// app/(tabs)/index.tsx
// Экран карты с улучшенным UI, анимациями и кастомным Callout

import { IconSymbol } from '@/components/ui/icon-symbol';
import { PLACES, type Place } from '@/constants/places';
import { Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import MapView, { Callout, Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

// Темные стили карты (ночной режим)
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1a1f2b' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8b9bb4' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1f2b' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#e8c48f' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#b0c4de' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#2c3e2b' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#6b9a76' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2b3442' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#202530' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9aa9bf' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4c3f2f' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#2e2a24' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#f3d19c' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2b2f3a' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#1f3a4b' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4f6d8c' }] },
];

const lightMapStyle: any[] = []; // Стандартный стиль для светлой темы

export default function MapScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const mapRef = useRef<MapView>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;

  const initialRegion: Region = {
    latitude: 49.55,
    longitude: 63.55,
    latitudeDelta: 0.9,
    longitudeDelta: 0.9,
  };

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
      setLoading(false);
      // Анимация появления контента
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
      // Анимация баннера с задержкой
      setTimeout(() => {
        Animated.spring(bannerAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();
      }, 500);
    })();
  }, []);

  const centerToUser = async () => {
    if (!location) {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
        mapRef.current?.animateToRegion({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        });
      }
      return;
    }
    mapRef.current?.animateToRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.5,
      longitudeDelta: 0.5,
    });
  };

  const resetToInitialRegion = () => {
    mapRef.current?.animateToRegion(initialRegion, 500);
  };

  const handleMarkerPress = (place: Place) => {
    router.push({
      pathname: '/place/[id]',
      params: {
        id: place.id,
        name: place.name,
        nameKk: place.nameKk,
        etymology: place.etymology,
        legend: place.legend,
        category: place.category,
        categoryKz: place.categoryKz,
        lat: place.coordinates.latitude.toString(),
        lng: place.coordinates.longitude.toString(),
        facts: JSON.stringify(place.facts || []),
      },
    });
  };

  const getMarkerColor = (category: Place['category']): string => {
    switch (category) {
      case 'hydro': return '#3498DB';
      case 'oronym': return '#27AE60';
      case 'oikonym': return '#F39C12';
      case 'sacred': return '#9B59B6';
      default: return colors.tint;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <ActivityIndicator size="large" color={colors.tint} />
        <Text style={[Typography.body, { color: colors.text, marginTop: Spacing.md }]}>
          Қасиетті мекендер жүктелуде...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={initialRegion}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass
          showsScale
          customMapStyle={colorScheme === 'dark' ? darkMapStyle : lightMapStyle}
        >
          {PLACES.map((place) => (
            <Marker
              key={place.id}
              coordinate={place.coordinates}
              pinColor={getMarkerColor(place.category)}
              onPress={() => handleMarkerPress(place)}
              tracksViewChanges={false}
            >
              <Callout tooltip={false} style={{ minWidth: 200, maxWidth: 260 }}>
                <View style={[styles.calloutContainer, { backgroundColor: colors.card }]}>
                  <View style={[styles.calloutColorBar, { backgroundColor: getMarkerColor(place.category) }]} />
                  <Text style={[styles.calloutTitle, { color: colors.text }]}>{place.name}</Text>
                  <Text style={[styles.calloutCategory, { color: colors.secondaryText }]}>
                    {place.categoryKz}
                  </Text>
                  <Text style={[styles.calloutText, { color: colors.text }]} numberOfLines={2}>
                    {place.etymology.length > 80 ? place.etymology.slice(0, 80) + '…' : place.etymology}
                  </Text>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
      </Animated.View>

      {/* Панель кнопок */}
      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.floatingButton, { backgroundColor: colors.card, ...Shadows.medium }]}
          onPress={centerToUser}
          activeOpacity={0.8}
        >
          <IconSymbol name="location.fill" size={22} color={colors.tint} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.floatingButton, { backgroundColor: colors.card, ...Shadows.medium }]}
          onPress={resetToInitialRegion}
          activeOpacity={0.8}
        >
          <IconSymbol name="map.fill" size={22} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {/* Анимированный информационный баннер */}
      <Animated.View
        style={[
          styles.infoBanner,
          {
            backgroundColor: colors.card + 'F2',
            ...Shadows.medium,
            transform: [{ scale: bannerAnim }],
          },
        ]}
      >
        <IconSymbol name="info.circle.fill" size={20} color={colors.tint} />
        <Text style={[Typography.caption, { color: colors.text, marginLeft: Spacing.sm, flex: 1 }]}>
          {PLACES.length} киелі орын | Маркерді басып, тарихқа саяхат жасаңыз
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  map: { flex: 1 },
  buttonGroup: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    gap: Spacing.sm,
  },
  floatingButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 4 },
      android: { elevation: 6 },
    }),
  },
  calloutContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  calloutColorBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 5,
    height: '100%',
  },
  calloutTitle: {
    ...Typography.heading2,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
    marginLeft: 6,
  },
  calloutCategory: {
    ...Typography.caption,
    fontSize: 11,
    marginBottom: 6,
    marginLeft: 6,
  },
  calloutText: {
    ...Typography.bodySmall,
    marginLeft: 6,
    marginBottom: 4,
  },
  infoBanner: {
    position: 'absolute',
    bottom: '3%',
    left: 16,
    right: 80,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 28,
    marginHorizontal: 16,
  },
});