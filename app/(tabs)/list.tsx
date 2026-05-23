// app/(tabs)/list.tsx
// Экран списка всех топонимов с поиском, фильтрацией, анимациями и переходом на детальный экран

import { IconSymbol } from '@/components/ui/icon-symbol';
import { PLACES, type Place } from '@/constants/places';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    ListRenderItemInfo,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Категории для фильтрации
const CATEGORIES: { key: Place['category'] | 'all'; label: string; color: string; icon: string }[] = [
  { key: 'all', label: 'Барлығы', color: '#6B7280', icon: 'map.fill' },
  { key: 'hydro', label: 'Өзен/Көл', color: '#3498DB', icon: 'water' },
  { key: 'oronym', label: 'Тау/Үстірт', color: '#27AE60', icon: 'mountain' },
  { key: 'oikonym', label: 'Ауыл/Қоныс', color: '#F39C12', icon: 'house.fill' },
  { key: 'sacred', label: 'Киелі орын', color: '#9B59B6', icon: 'star.fill' },
];

export default function ListScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Place['category'] | 'all'>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [animatedItems, setAnimatedItems] = useState<{ [key: string]: Animated.Value }>({});

  // Фильтрация данных
  const filteredPlaces = useMemo(() => {
    let result = PLACES;
    if (selectedCategory !== 'all') {
      result = result.filter(place => place.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(place =>
        place.name.toLowerCase().includes(query) ||
        place.nameKk.toLowerCase().includes(query) ||
        place.etymology.toLowerCase().includes(query) ||
        place.legend.toLowerCase().includes(query)
      );
    }
    return result;
  }, [selectedCategory, searchQuery]);

  // Анимация появления списка
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  // Создаём анимации для каждого элемента
  useEffect(() => {
    const newAnimations: { [key: string]: Animated.Value } = {};
    filteredPlaces.forEach(place => {
      if (!animatedItems[place.id]) {
        newAnimations[place.id] = new Animated.Value(0);
      }
    });
    setAnimatedItems(prev => ({ ...prev, ...newAnimations }));
  }, [filteredPlaces]);

  // Запуск анимации для появляющихся элементов
  useEffect(() => {
    Object.values(animatedItems).forEach(anim => {
      Animated.spring(anim, {
        toValue: 1,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }).start();
    });
  }, [animatedItems]);

  const handlePlacePress = (place: Place) => {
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

  const renderItem = ({ item, index }: ListRenderItemInfo<Place>) => {
    const catColor = CATEGORIES.find(c => c.key === item.category)?.color || colors.tint;
    const itemAnim = animatedItems[item.id] || new Animated.Value(1);
    const translateY = itemAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [30, 0],
    });
    const opacity = itemAnim;

    return (
      <Animated.View style={{ transform: [{ translateY }], opacity }}>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: colors.card, ...Shadows.small }]}
          onPress={() => handlePlacePress(item)}
          activeOpacity={0.7}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: catColor + '15' }]}>
              <View style={[styles.categoryDot, { backgroundColor: catColor }]} />
              <Text style={[styles.categoryText, { color: catColor }]}>{item.categoryKz}</Text>
            </View>
            {item.facts && item.facts.length > 0 && (
              <IconSymbol name="star.fill" size={14} color={colors.accent} />
            )}
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.etymology, { color: colors.secondaryText }]} numberOfLines={2}>
            {item.etymology}
          </Text>
          <View style={styles.cardFooter}>
            <View style={styles.locationIcon}>
              <IconSymbol name="location.fill" size={12} color={colors.tint} />
              <Text style={[styles.coords, { color: colors.secondaryText }]}>
                {item.coordinates.latitude.toFixed(2)}°, {item.coordinates.longitude.toFixed(2)}°
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderEmpty = () => (
    <Animated.View style={[styles.emptyContainer, { opacity: fadeAnim }]}>
      <IconSymbol name="info.circle" size={64} color={colors.icon} />
      <Text style={[Typography.heading2, { color: colors.text, marginTop: Spacing.md, textAlign: 'center' }]}>
        Ештеңе табылмады
      </Text>
      <Text style={[Typography.body, { color: colors.secondaryText, textAlign: 'center', marginTop: Spacing.sm }]}>
        Іздеу сөзін өзгертіп немесе басқа категория таңдап көріңіз
      </Text>
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {/* Поле поиска */}
        <View style={[styles.searchContainer, { backgroundColor: colors.card, ...Shadows.small }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Атауы, этимология немесе аңыз..."
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <IconSymbol name="trash" size={20} color={colors.icon} />
            </TouchableOpacity>
          )}
        </View>

        {/* Фильтр по категориям (чипсы) */}
        <View style={styles.categoriesWrapper}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={CATEGORIES}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.categoriesList}
            renderItem={({ item }) => {
              const isSelected = selectedCategory === item.key;
              return (
                <TouchableOpacity
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: isSelected ? item.color : colors.card,
                      borderColor: item.color,
                    },
                  ]}
                  onPress={() => setSelectedCategory(item.key as typeof selectedCategory)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#fff' : item.color },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* Счётчик результатов */}
        <View style={styles.counterContainer}>
          <Text style={[Typography.caption, { color: colors.secondaryText }]}>
            {filteredPlaces.length} нысан табылды
          </Text>
        </View>

        {/* Список */}
        <FlatList
          data={filteredPlaces}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
    borderRadius: BorderRadius.xl,
    ...Shadows.small,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    paddingVertical: Spacing.xs,
  },
  categoriesWrapper: {
    marginVertical: Spacing.sm,
  },
  categoriesList: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    borderWidth: 1.2,
    marginRight: Spacing.sm,
  },
  chipText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '600',
  },
  counterContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    gap: Spacing.xs,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: '600',
  },
  title: {
    ...Typography.heading2,
    fontSize: 18,
    marginTop: Spacing.xs,
  },
  etymology: {
    ...Typography.bodySmall,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  locationIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  coords: {
    ...Typography.caption,
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 1.5,
    paddingHorizontal: Spacing.xl,
  },
});