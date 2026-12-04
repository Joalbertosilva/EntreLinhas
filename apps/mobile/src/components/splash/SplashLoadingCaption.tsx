import { useEffect } from 'react'
import { Platform, Text, View, useWindowDimensions } from 'react-native-original'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useBrandFontsReady } from '@/providers/FontsProvider'
import { BRAND } from '@/lib/brandTheme'

function LoadingDot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.35)

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 380, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.35, { duration: 380, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    )
  }, [delay, opacity])

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }))

  return (
    <Animated.View
      style={[
        style,
        {
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: BRAND.primary,
          marginHorizontal: 3,
        },
      ]}
    />
  )
}

interface SplashLoadingCaptionProps {
  visible?: boolean
  message?: string
}

export function SplashLoadingCaption({
  visible = true,
  message = 'Abrindo sua biblioteca',
}: SplashLoadingCaptionProps) {
  const fontsReady = useBrandFontsReady()
  const { width: screenWidth } = useWindowDimensions()
  const textMaxWidth = Math.max(260, screenWidth - 48)
  const opacity = useSharedValue(0)

  useEffect(() => {
    if (!fontsReady) return
    opacity.value = withDelay(200, withTiming(visible ? 1 : 0, { duration: 450 }))
  }, [fontsReady, opacity, visible])

  const wrapStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  return (
    <Animated.View
      style={[wrapStyle, { alignItems: 'center', width: '100%', maxWidth: textMaxWidth, paddingHorizontal: 16 }]}
    >
      <Text
        allowFontScaling={false}
        accessibilityRole="text"
        {...(Platform.OS === 'android' ? ({ includeFontPadding: true } as const) : {})}
        style={{
          textAlign: 'center',
          width: '100%',
          fontFamily: fontsReady ? 'PlusJakartaSans_500Medium' : undefined,
          fontSize: 14,
          lineHeight: 21,
          color: BRAND.textMuted,
        }}
      >
        {message}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
        <LoadingDot delay={0} />
        <LoadingDot delay={160} />
        <LoadingDot delay={320} />
      </View>
    </Animated.View>
  )
}