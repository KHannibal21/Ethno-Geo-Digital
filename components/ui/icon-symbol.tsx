/**
 * Иконки для Ethno-Geo-Digital.
 * На iOS использует SF Symbols (через expo-symbols), на Android/Web – MaterialIcons.
 * Расширенная версия с поддержкой всех иконок приложения.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolView, SymbolWeight } from 'expo-symbols';
import { OpaqueColorValue, Platform, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

// Тип для имени иконки (на основе SF Symbols + кастомные для Material)
export type IconName =
  // Навигация и действия
  | 'house.fill'
  | 'map.fill'
  | 'list.bullet'
  | 'message.fill'
  | 'location.fill'
  | 'chevron.left'
  | 'chevron.right'
  | 'chevron.backward'
  | 'star.fill'
  // Медиа
  | 'play.fill'
  | 'pause.fill'
  | 'speaker.wave.2.fill'
  | 'speaker.slash.fill'
  // Информация
  | 'info.circle'
  | 'info.circle.fill'
  | 'magnifyingglass'
  | 'arrowshape.turn.up.left.fill'
  // Редактирование
  | 'trash'
  | 'heart'
  | 'heart.fill'
  | 'bookmark'
  | 'bookmark.fill'
  // Шаринг
  | 'share'
  | 'square.and.arrow.up'
  | 'paperplane.fill'
  // Код
  | 'chevron.left.forwardslash.chevron.right'
  // Кастомные (для категорий)
  | 'water'
  | 'mountain'
  | 'quote';

// Маппинг SF Symbol -> MaterialIcons (расширенный)
const MAPPING: Record<IconName, keyof typeof MaterialIcons.glyphMap> = {
  // Навигация
  'house.fill': 'home',
  'map.fill': 'map',
  'list.bullet': 'list',
  'message.fill': 'chat',
  'location.fill': 'location-on',
  'chevron.left': 'chevron-left',
  'chevron.right': 'chevron-right',
  'chevron.backward': 'arrow-back',
  'star.fill': 'star',
  // Медиа
  'play.fill': 'play-arrow',
  'pause.fill': 'pause',
  'speaker.wave.2.fill': 'volume-up',
  'speaker.slash.fill': 'volume-off',
  // Информация
  'info.circle': 'info',
  'info.circle.fill': 'info',
  'magnifyingglass': 'search',
  'arrowshape.turn.up.left.fill': 'reply',
  // Редактирование
  'trash': 'delete',
  'heart': 'favorite-border',
  'heart.fill': 'favorite',
  'bookmark': 'bookmark-border',
  'bookmark.fill': 'bookmark',
  // Шаринг
  'share': 'share',
  'square.and.arrow.up': 'share',
  'paperplane.fill': 'send',
  // Код
  'chevron.left.forwardslash.chevron.right': 'code',
  // Кастомные (используют MaterialIcons по умолчанию)
  'water': 'water',
  'mountain': 'terrain',
  'quote': 'format-quote',
};

export interface IconSymbolProps {
  name: IconName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}

/**
 * Рендерит нативную иконку в зависимости от платформы.
 * На iOS использует SF Symbols (с поддержкой веса), на остальных – MaterialIcons.
 */
export function IconSymbol({ name, size = 24, color, style, weight = 'regular' }: IconSymbolProps) {
  if (Platform.OS === 'ios') {
    // Используем нативный SF Symbol (если имя подходит, иначе MaterialIcons)
    // Для кастомных имён, которых нет в SF Symbols, падаем на MaterialIcons
    const isSfSymbol = !['water', 'mountain', 'quote'].includes(name);
    if (isSfSymbol) {
      return (
        <SymbolView
          name={name as any} // Приведение, так как water/mountain не в SF, но мы их отфильтровали
          size={size}
          tintColor={color}
          weight={weight}
          style={[{ width: size, height: size }, style as ViewStyle]}
        />
      );
    }
  }

  // Fallback: MaterialIcons (для всех платформ, кроме iOS с кастомными именами)
  const materialName = MAPPING[name];
  if (!materialName) {
    console.warn(`Icon "${name}" not mapped to MaterialIcons. Using fallback "help".`);
    return <MaterialIcons name="help" size={size} color={color} style={style} />;
  }
  return <MaterialIcons name={materialName} size={size} color={color} style={style} />;
}