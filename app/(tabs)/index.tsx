// app/(tabs)/index.tsx
// Главный экран – дашборд с динамическими рекомендациями, анимированными советами,
// карточками категорий, вдохновляющими цитатами и быстрыми действиями

import { IconSymbol } from '@/components/ui/icon-symbol';
import { PLACES, type Place } from '@/constants/places';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// -------------------- ДАННЫЕ ДЛЯ ДИНАМИЧЕСКИХ БЛОКОВ --------------------

// Советы дня (меняются автоматически)
const TIPS = [
  'Тасмола – бұрынғы аты Сәрсен, Қарабас руының жайлауы. 1970 жылы малшылар тастан үйілген молаларға байланысты «Тасмола» атаған.',
  'Милісай жерінің асты бұлаққа толы – қай жерді қазсаң да су шығады. Көшпелі ата-бабаларымыздың жазғы жайлауы болған.',
  'Шағала шабындығында шөп биіктігі адам беліне дейін жетеді. Бұл шөпте емдік қасиет бар, қыста биелерге беріп, қымыз ішкен.',
  'Қандысай атауы рулар арасындағы қанды шайқастан қалған. Дүзей руы мен Табын руы арасында ұрыс болып, жер қанға боялған.',
  'Наурыз бұлақ – 1974 жылы Юбилейный совхозы құрылып, бау-бақшаны Наурыз ағай басқарған. Сол себептен «Наурызбұлақ» атанған.',
  'Бәзілбекте кіші жүз жаппас елінің баласы Бәзілбектің бейіті бар. Бөгет салынып, екі ел араласқан.',
  'Торғай өзенінің ұзындығы 852 км. XVI ғасырға дейін Арал теңізіне құйып келген. Қазір – киелі өзен.',
  'Қырық үйде уақ руының 40 шаңырағы болған. Дәуренбек бидің рұқсатымен осы жерге қоныстанған.',
  'Қара бұтақта Шынтан деген кісі қыстау салған. Бір өзі бір жабағы мен бір қойдың етін жеген деген аңыз бар.',
  'Текетау – биіктігі 310 м. Тау ешкілерінің мекені. Торғай үстіртінің элементі.',
];

// Цитаты из документов (меняются автоматически)
const QUOTES = [
  { text: '«Топырағын басса ми тәрізді бүлкілдеп тұратын, асты қайнар бұлаққа толы сай – Милісай»', author: '– халық аңызы' },
  { text: '«Тасмола деген жердің ескіше атауы Сәрсен. Қарабас руынан шыққан байдың жайлауы»', author: '– шежіреден' },
  { text: '«Қандысайда рулар арасында төбелес болып, жер қанға боялған. Содан аты қалған»', author: '– тарихи жазба' },
  { text: '«Шағала шабындығында шағала көп. Әр көктемде мыңдаған құс ұя салады»', author: '– ел аузынан' },
  { text: '«Милісай – киелі Торғай жері, көшпелі бабалар мекені»', author: '– өлкетану' },
];

// Статистика по категориям (для карточек)
const CATEGORY_STATS = [
  { key: 'hydro', label: 'Өзен және көлдер', icon: 'water', color: '#3498DB', count: PLACES.filter(p => p.category === 'hydro').length, description: 'Су атаулары, бұлақтар, өзен аңғарлары' },
  { key: 'oronym', label: 'Таулар мен үстірттер', icon: 'mountain', color: '#27AE60', count: PLACES.filter(p => p.category === 'oronym').length, description: 'Биіктер, асулар, қыраттар' },
  { key: 'oikonym', label: 'Ауылдар мен қоныстар', icon: 'house.fill', color: '#F39C12', count: PLACES.filter(p => p.category === 'oikonym').length, description: 'Елді мекендер, тарихи ауылдар' },
  { key: 'sacred', label: 'Киелі орындар', icon: 'star.fill', color: '#9B59B6', count: PLACES.filter(p => p.category === 'sacred').length, description: 'Молалар, зиярат орындары, аңыз жерлер' },
];

// -------------------- КОМПОНЕНТЫ --------------------

// Анимированная карточка совета (с затуханием)
const AnimatedTip = ({ tip, colors, onLayout }: { tip: string; colors: any; onLayout?: () => void }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start(() => onLayout?.());
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Animated.View style={[styles.tipCard, { backgroundColor: colors.card, opacity: fadeAnim, ...Shadows.small }]}>
      <IconSymbol name="info.circle.fill" size={22} color={colors.tint} />
      <Text style={[styles.tipLabel, { color: colors.tint }]}>✨ Кеңес</Text>
      <Text style={[styles.tipContent, { color: colors.text }]}>{tip}</Text>
    </Animated.View>
  );
};

// Карточка категории с иконкой, названием и описанием
const CategoryCard = ({ item, colors }: { item: typeof CATEGORY_STATS[0]; colors: any }) => (
  <TouchableOpacity
    style={[styles.categoryCard, { backgroundColor: colors.card, borderLeftColor: item.color, ...Shadows.small }]}
    onPress={() => router.push('/(tabs)/list')}
    activeOpacity={0.7}
  >
    <IconSymbol name={item.icon as any} size={28} color={item.color} />
    <View style={styles.categoryTextContainer}>
      <Text style={[styles.categoryLabel, { color: colors.text }]}>{item.label}</Text>
      <Text style={[styles.categoryDesc, { color: colors.secondaryText }]}>{item.description}</Text>
    </View>
    <View style={[styles.categoryBadge, { backgroundColor: item.color + '20' }]}>
      <Text style={[styles.categoryCount, { color: item.color }]}>{item.count}</Text>
    </View>
  </TouchableOpacity>
);

// Горизонтальный список рекомендуемых мест (меняется каждые 8 секунд)
const RotatingRecommendations = ({ colors }: { colors: any }) => {
  const [recommendations, setRecommendations] = useState<Place[]>([]);
  const [rotationKey, setRotationKey] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Начальная загрузка – случайные 5 мест
    const shuffled = [...PLACES].sort(() => 0.5 - Math.random());
    setRecommendations(shuffled.slice(0, 5));

    // Обновление каждые 8 секунд
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
      const newShuffled = [...PLACES].sort(() => 0.5 - Math.random());
      setRecommendations(newShuffled.slice(0, 5));
      setRotationKey(prev => prev + 1);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const goToPlace = (placeId: string) => {
    router.push({ pathname: '/place/[id]', params: { id: placeId } });
  };

  if (recommendations.length === 0) return null;

  return (
    <View style={styles.recommendSection}>
      <View style={styles.sectionHeader}>
        <IconSymbol name="star.fill" size={20} color={colors.accent} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🏔️ Ұсынылатын орындар</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.secondaryText }]}>әр 8 секунд сайын жаңарады</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
        {recommendations.map((place) => (
          <Animated.View key={`${place.id}-${rotationKey}`} style={{ opacity: fadeAnim }}>
            <TouchableOpacity
              style={[styles.recommendCard, { backgroundColor: colors.card, ...Shadows.small }]}
              onPress={() => goToPlace(place.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.recommendIcon, { backgroundColor: colors.tint + '15' }]}>
                <IconSymbol name="location.fill" size={24} color={colors.tint} />
              </View>
              <Text style={[styles.recommendTitle, { color: colors.text }]} numberOfLines={1}>
                {place.name}
              </Text>
              <Text style={[styles.recommendCategory, { color: colors.secondaryText }]} numberOfLines={1}>
                {place.categoryKz}
              </Text>
              <Text style={[styles.recommendEtymology, { color: colors.secondaryText }]} numberOfLines={2}>
                {place.etymology.slice(0, 60)}…
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
};

// Меняющаяся цитата (ежесекундно)
const RotatingQuote = ({ colors }: { colors: any }) => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  const quote = QUOTES[quoteIndex];
  return (
    <Animated.View style={[styles.quoteCard, { backgroundColor: colors.tint + '10', borderLeftColor: colors.tint, opacity: fadeAnim }]}>
      <IconSymbol name="quote" size={28} color={colors.tint} />
      <Text style={[styles.quoteText, { color: colors.text }]}>{quote.text}</Text>
      <Text style={[styles.quoteAuthor, { color: colors.secondaryText }]}>{quote.author}</Text>
    </Animated.View>
  );
};

// -------------------- ОСНОВНОЙ ЭКРАН --------------------

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [currentTip, setCurrentTip] = useState(0);

  // Смена совета каждые 7 секунд (триггерит AnimatedTip внутри)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % TIPS.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  const goToMap = () => router.push('/(tabs)/map');
  const goToList = () => router.push('/(tabs)/list');
  const goToChat = () => router.push('/(tabs)/chat');
  const randomPlace = () => {
    const randomIndex = Math.floor(Math.random() * PLACES.length);
    router.push({ pathname: '/place/[id]', params: { id: PLACES[randomIndex].id } });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Приветственная шапка */}
        <View style={styles.welcomeHeader}>
          <View style={[styles.welcomeIcon, { backgroundColor: colors.tint + '15' }]}>
            <IconSymbol name="star.fill" size={32} color={colors.tint} />
          </View>
          <View style={styles.welcomeTextBlock}>
            <Text style={[styles.welcomeGreeting, { color: colors.text }]}>Қош келдіңіз!</Text>
            <Text style={[styles.welcomeSubtext, { color: colors.secondaryText }]}>
              Жангелдин ауданының киелі географиясына саяхат жасаңыз. 
              Өзендерді, тауларды, көне қоныстар мен аңызға айналған жерлерді зерттеңіз.
            </Text>
          </View>
        </View>

        {/* Анимированный совет дня */}
        <AnimatedTip tip={TIPS[currentTip]} colors={colors} onLayout={() => {}} />

        {/* Быстрые кнопки-действия */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={[styles.quickButton, { backgroundColor: colors.card, ...Shadows.small }]} onPress={goToMap}>
            <IconSymbol name="map.fill" size={28} color={colors.tint} />
            <Text style={[styles.quickButtonLabel, { color: colors.text }]}>Карта</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickButton, { backgroundColor: colors.card, ...Shadows.small }]} onPress={goToList}>
            <IconSymbol name="list.bullet" size={28} color={colors.tint} />
            <Text style={[styles.quickButtonLabel, { color: colors.text }]}>Тізім</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickButton, { backgroundColor: colors.card, ...Shadows.small }]} onPress={goToChat}>
            <IconSymbol name="message.fill" size={28} color={colors.tint} />
            <Text style={[styles.quickButtonLabel, { color: colors.text }]}>AI Сұхбат</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickButton, { backgroundColor: colors.card, ...Shadows.small }]} onPress={randomPlace}>
            <IconSymbol name="star.fill" size={28} color={colors.accent} />
            <Text style={[styles.quickButtonLabel, { color: colors.text }]}>Кездейсоқ</Text>
          </TouchableOpacity>
        </View>

        {/* Категории с описанием */}
        <View style={styles.categoriesSection}>
          <View style={styles.sectionHeader}>
            <IconSymbol name="map.fill" size={20} color={colors.tint} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Нысан түрлері</Text>
          </View>
          {CATEGORY_STATS.map((item) => (
            <CategoryCard key={item.key} item={item} colors={colors} />
          ))}
        </View>

        {/* Меняющиеся рекомендации */}
        <RotatingRecommendations colors={colors} />

        {/* Меняющаяся цитата */}
        <RotatingQuote colors={colors} />

        {/* Нижняя информационная панель о проекте (краткая) */}
        <View style={[styles.infoPanel, { backgroundColor: colors.card, ...Shadows.small }]}>
          <IconSymbol name="info.circle.fill" size={20} color={colors.tint} />
          <Text style={[styles.infoText, { color: colors.secondaryText }]}>
            Барлығы {PLACES.length} топоним: гидронимдер, оронимдер, ойконимдер және киелі орындар.
            Әрбір атаудың артында ғасырлық тарих, аңыз бен шежіре жатыр.
          </Text>
        </View>

        {/* Дополнительная кнопка-напоминание про AI */}
        <TouchableOpacity style={styles.aiHint} onPress={goToChat}>
          <IconSymbol name="message.fill" size={18} color={colors.tint} />
          <Text style={[styles.aiHintText, { color: colors.secondaryText }]}>Сұрағыңыз бар ма? Жасанды интеллект көмектеседі →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// -------------------- СТИЛИ --------------------

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.lg },
  
  welcomeHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.sm },
  welcomeIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  welcomeTextBlock: { flex: 1 },
  welcomeGreeting: { ...Typography.heading1, fontSize: 24, marginBottom: Spacing.xs },
  welcomeSubtext: { ...Typography.bodySmall, lineHeight: 18 },
  
  tipCard: { padding: Spacing.md, borderRadius: BorderRadius.xl, ...Shadows.small },
  tipLabel: { ...Typography.bodySmall, fontWeight: 'bold', marginTop: Spacing.xs },
  tipContent: { ...Typography.bodySmall, marginTop: Spacing.xs, lineHeight: 18 },
  
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'space-between' },
  quickButton: { flex: 1, minWidth: (width - Spacing.lg * 2 - Spacing.sm * 3) / 4, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, gap: Spacing.xs },
  quickButtonLabel: { ...Typography.bodySmall, fontWeight: '500' },
  
  categoriesSection: { gap: Spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
    flexWrap: 'wrap', // разрешаем перенос элементов на новую строку
  },
  sectionTitle: { ...Typography.heading2, fontSize: 18 },
  sectionSubtitle: {
    ...Typography.caption,
    marginLeft: 0, // убираем левый отступ, чтобы не смещался
    flexShrink: 1, // позволяет сжиматься при необходимости
    width: '100%', // занимает всю ширину, переносясь на новую строку
  },
  
  categoryCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.lg, borderLeftWidth: 4, gap: Spacing.md, marginBottom: Spacing.sm },
  categoryTextContainer: { flex: 1 },
  categoryLabel: { ...Typography.body, fontWeight: 'bold' },
  categoryDesc: { ...Typography.caption, fontSize: 11, marginTop: 2 },
  categoryBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.round },
  categoryCount: { ...Typography.body, fontWeight: 'bold', fontSize: 16 },
  
  recommendSection: { gap: Spacing.sm },
  horizontalScroll: { gap: Spacing.md, paddingVertical: Spacing.xs },
  recommendCard: { width: 160, padding: Spacing.md, borderRadius: BorderRadius.lg, gap: Spacing.xs, alignItems: 'center' },
  recommendIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xs },
  recommendTitle: { ...Typography.body, fontWeight: 'bold', textAlign: 'center' },
  recommendCategory: { ...Typography.caption, fontSize: 11, textAlign: 'center' },
  recommendEtymology: { ...Typography.caption, fontSize: 10, textAlign: 'center', marginTop: Spacing.xs },
  
  quoteCard: { padding: Spacing.md, borderRadius: BorderRadius.lg, borderLeftWidth: 4, gap: Spacing.xs, ...Shadows.small },
  quoteText: { ...Typography.bodySmall, fontStyle: 'italic', lineHeight: 20 },
  quoteAuthor: { ...Typography.caption, textAlign: 'right', marginTop: Spacing.xs },
  
  infoPanel: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.xl, ...Shadows.small },
  infoText: { ...Typography.caption, flex: 1, lineHeight: 16 },
  
  aiHint: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
  aiHintText: { ...Typography.caption, fontSize: 13 },
});