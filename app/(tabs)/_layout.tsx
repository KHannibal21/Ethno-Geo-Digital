import { Tabs } from 'expo-router';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginBottom: 4,
        },
      }}
    >
      {/* Приветственный экран (первая вкладка) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Басты бет',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="house.fill"
              size={28}
              color={color}
              weight={focused ? 'semibold' : 'regular'}
            />
          ),
        }}
      />

      {/* Экран карты */}
      <Tabs.Screen
        name="map"
        options={{
          title: 'Карта',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="map.fill"
              size={28}
              color={color}
              weight={focused ? 'semibold' : 'regular'}
            />
          ),
        }}
      />

      {/* Экран списка */}
      <Tabs.Screen
        name="list"
        options={{
          title: 'Тізім',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="list.bullet"
              size={28}
              color={color}
              weight={focused ? 'semibold' : 'regular'}
            />
          ),
        }}
      />

      {/* Экран чата с ИИ */}
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Сұхбат AI',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="message.fill"
              size={28}
              color={color}
              weight={focused ? 'semibold' : 'regular'}
            />
          ),
        }}
      />
    </Tabs>
  );
}