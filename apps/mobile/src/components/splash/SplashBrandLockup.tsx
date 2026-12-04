import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { Platform, Text, View, useWindowDimensions } from 'react-native-original'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { SplashAccentLine } from '@/components/splash/SplashAmbientBackground'
import { useBrandFontsReady } from '@/providers/FontsProvider'
import { BRAND } from '@/lib/brandTheme'
import { BRAND_INSTITUTION, BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand'

const splashTextProps = {
  allowFontScaling: false as const,
  accessibilityRole: 'text' as const,
  ...(Platform.OS === 'android' ? ({ includeFontPadding: true } as const) : {}),
}

export function SplashBrandLockup() {
  const fontsReady = useBrandFontsReady()
  const { width: screenWidth, height: screenHeight } = useWindowDimensions()
  const horizontalPad = 20
  const textMaxWidth = Math.max(240, screenWidth - horizontalPad * 2)
  const logoWidth = Math.min(Math.round(screenWidth * 0.82), 320)
  const logoHeight = Math.round(logoWidth * (82 / 248))
  const compact = screenHeight < 700
  const taglineSize = compact ? 16 : 18

  const markScale = useSharedValue(0.6)
  const markOpacity = useSharedValue(0)
  const logoOpacity = useSharedValue(0)
  const logoY = useSharedValue(16)
  const textOpacity = useSharedValue(0)

  useEffect(() => {
    if (!fontsReady) return
    markOpacity.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) })
    markScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.back(1.35)) })
    logoOpacity.value = withDelay(280, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }))
    logoY.value = withDelay(280, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }))
    textOpacity.value = withDelay(520, withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) }))
  }, [fontsReady, logoOpacity, logoY, markOpacity, markScale, textOpacity])

  const markStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{ scale: markScale.value }],
  }))

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ translateY: logoY.value }],
  }))

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }))

  return (
    <View style={{ width: '100%', alignItems: 'center', paddingHorizontal: horizontalPad, overflow: 'visible' }}>
      <Animated.View style={markStyle}>
        <LinearGradient
          colors={['#ffffff', '#f0faf8', '#e3f5f0']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            width: compact ? 68 : 76,
            height: compact ? 68 : 76,
            borderRadius: compact ? 34 : 38,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: 'rgba(28,117,106,0.18)',
            shadowColor: BRAND.navy,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 4,
          }}
        >
          <View
            style={{
              width: compact ? 56 : 62,
              height: compact ? 56 : 62,
              borderRadius: compact ? 28 : 31,
              borderWidth: 1.5,
              borderColor: 'rgba(26,51,66,0.08)',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,255,255,0.65)',
            }}
          >
            <Image
              source={require('../../../assets/images/app-icon-manifest.png')}
              style={{ width: compact ? 40 : 44, height: compact ? 40 : 44 }}
              contentFit="contain"
              accessibilityLabel={BRAND_NAME}
            />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[logoStyle, { marginTop: compact ? 16 : 22, width: '100%', alignItems: 'center' }]}>
        <Image
          source={require('../../../assets/images/entrelinhas-logo.png')}
          style={{ width: logoWidth, height: logoHeight, maxWidth: '100%' }}
          contentFit="contain"
          accessibilityLabel={BRAND_NAME}
        />
      </Animated.View>

      <SplashAccentLine />

      <Animated.View
        style={[textStyle, { marginTop: compact ? 12 : 16, width: '100%', maxWidth: textMaxWidth, alignSelf: 'center' }]}
        accessibilityElementsHidden={!fontsReady}
      >
        <Text
          {...splashTextProps}
          style={{
            textAlign: 'center',
            fontFamily: fontsReady ? 'PlusJakartaSans_600SemiBold' : undefined,
            fontSize: taglineSize,
            lineHeight: Math.round(taglineSize * 1.5),
            color: BRAND.navy,
            letterSpacing: 0.15,
            width: '100%',
          }}
        >
          {BRAND_TAGLINE}
        </Text>
        <Text
          {...splashTextProps}
          style={{
            textAlign: 'center',
            marginTop: compact ? 8 : 10,
            fontSize: compact ? 11 : 12,
            fontFamily: fontsReady ? 'PlusJakartaSans_600SemiBold' : undefined,
            letterSpacing: 1.4,
            textTransform: 'uppercase',
            color: BRAND.textMuted,
            width: '100%',
            paddingHorizontal: 4,
          }}
        >
          {BRAND_INSTITUTION}
        </Text>
      </Animated.View>
    </View>
  )
}