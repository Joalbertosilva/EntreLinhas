import { ArrowLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useGoBack } from '@/lib/useGoBack'
import { SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'

const SIDE_SLOT_WIDTH = 40

interface ScreenBackHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  rightSlot?: ReactNode
}

export function ScreenBackHeader({ title, subtitle, onBack, rightSlot }: ScreenBackHeaderProps) {
  const goBack = useGoBack()

  return (
    <View
      className="flex-row items-center border-b border-border py-3"
      style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
    >
      <View style={{ width: SIDE_SLOT_WIDTH, alignItems: 'flex-start' }}>
        <Pressable
          onPress={onBack ?? goBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          className="rounded-full p-2 active:bg-primary-light"
        >
          <ArrowLeft color="#1a3342" size={22} strokeWidth={1.75} />
        </Pressable>
      </View>

      <View className="min-w-0 flex-1 items-center px-1">
        <Text
          className="text-center font-sans-bold text-base text-brand-navy"
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-center font-sans text-xs text-text-muted" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={{ width: SIDE_SLOT_WIDTH, alignItems: 'flex-end' }}>{rightSlot}</View>
    </View>
  )
}
