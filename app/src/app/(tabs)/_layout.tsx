import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { TAB_BAR, TABS } from '@/constants/tabs';
import { Colors, FontFamily } from '@/constants/theme';

const icon = (name: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={name} size={28} color={focused ? Colors.primary : Colors.textSecondary} />;
  };

/** Alt menü: günlük kullanılan dört ekran (kararlar.md, ADR-007; sekmeler `constants/tabs.ts`). */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: TAB_BAR.labelSize, fontFamily: FontFamily.bold },
        tabBarAllowFontScaling: TAB_BAR.allowFontScaling,
        tabBarItemStyle: { paddingHorizontal: TAB_BAR.itemPaddingHorizontal },
        tabBarStyle: {
          height: TAB_BAR.height + insets.bottom,
          paddingTop: 8,
          backgroundColor: Colors.card,
          borderTopColor: Colors.hairline,
        },
        sceneStyle: { backgroundColor: Colors.background },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: icon(tab.icon),
            tabBarAccessibilityLabel: tab.title,
          }}
        />
      ))}
    </Tabs>
  );
}
