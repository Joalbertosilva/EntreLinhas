import { useMemo } from 'react'
import { Tabs } from 'expo-router'
import { BookOpen, Home, Library, Search } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAccessibility } from '@/features/accessibility/AccessibilityProvider'
import {
  tabBarBottomInset,
  tabBarContentHeight,
  TAB_BAR_LABEL_FONT_SIZE,
  TAB_BAR_PADDING_TOP,
} from '@/lib/layout'

export default function AlunoTabsLayout() {
  const { fontMultiplier, fontScale } = useAccessibility()
  const insets = useSafeAreaInsets()
  const tabBarBottom = tabBarBottomInset(insets)
  const tabContentHeight = tabBarContentHeight(fontMultiplier)
  const tabIconSize = Math.round(22 * Math.min(fontMultiplier, 1.15))

  const screenOptions = useMemo(
    () => ({
      headerShown: false as const,
      tabBarActiveTintColor: '#1c756a',
      tabBarInactiveTintColor: '#5a7282',
      tabBarAllowFontScaling: false,
      tabBarStyle: {
        backgroundColor: '#ffffff',
        borderTopColor: '#d4ebe6',
        borderTopWidth: 1,
        height: tabContentHeight + TAB_BAR_PADDING_TOP + tabBarBottom + 4,
        paddingBottom: tabBarBottom + 2,
        paddingTop: TAB_BAR_PADDING_TOP,
        paddingHorizontal: 4,
      },
      tabBarLabelStyle: {
        fontFamily: 'PlusJakartaSans_600SemiBold',
        fontSize: TAB_BAR_LABEL_FONT_SIZE,
        marginTop: 2,
        marginBottom: 0,
      },
      tabBarItemStyle: {
        paddingVertical: 2,
      },
      tabBarIconStyle: {
        marginTop: 2,
      },
    }),
    [fontScale, tabBarBottom, tabContentHeight, tabIconSize],
  )

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color }) => <Home color={color} size={tabIconSize} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="explorar"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color }) => <Library color={color} size={tabIconSize} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="leituras"
        options={{
          title: 'Leituras',
          tabBarIcon: ({ color }) => <BookOpen color={color} size={tabIconSize} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="pesquisa"
        options={{
          title: 'Pesquisa',
          tabBarIcon: ({ color }) => <Search color={color} size={tabIconSize} strokeWidth={1.75} />,
        }}
      />
    </Tabs>
  )
}
