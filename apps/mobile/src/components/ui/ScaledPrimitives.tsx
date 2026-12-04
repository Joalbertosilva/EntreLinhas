import { useEffect, useReducer } from 'react'
import {
  Text as RNText,
  TextInput as RNTextInput,
  StyleSheet,
  type TextInputProps,
  type TextProps,
} from 'react-native-original'
import {
  getFontMultiplier,
  subscribeFontMultiplier,
} from '@/features/accessibility/accessibilityFontScale'
import { capScaledFontSize } from '@/lib/deviceTypography'

const CLASS_FONT_SIZES: Array<[RegExp, number]> = [
  [/\btext-\[16px\]/, 16],
  [/\btext-\[15px\]/, 15],
  [/\btext-\[13px\]/, 13],
  [/\btext-\[12px\]/, 12],
  [/\btext-\[11px\]/, 11],
  [/\btext-\[10px\]/, 10],
  [/\btext-2xl\b/, 24],
  [/\btext-xl\b/, 20],
  [/\btext-lg\b/, 18],
  [/\btext-base\b/, 16],
  [/\btext-sm\b/, 14],
  [/\btext-xs\b/, 12],
]

function inferBaseFontSize(className?: string, style?: TextProps['style']) {
  if (className) {
    for (const [pattern, size] of CLASS_FONT_SIZES) {
      if (pattern.test(className)) return size
    }
  }
  const flat = StyleSheet.flatten(style)
  if (flat && typeof flat.fontSize === 'number') return flat.fontSize
  if (
    className &&
    (/\btext-text/.test(className) ||
      /\btext-brand/.test(className) ||
      /\btext-primary/.test(className) ||
      /\bfont-sans/.test(className))
  ) {
    return 16
  }
  return undefined
}

export function scaleTypographyStyle(
  style: TextProps['style'],
  className?: string,
): TextProps['style'] {
  const a11y = getFontMultiplier()
  const baseSize = inferBaseFontSize(className, style)
  if (!baseSize) return style

  const targetSize = capScaledFontSize(baseSize, a11y)
  if (targetSize === baseSize) return style

  const flat = StyleSheet.flatten(style)
  const baseLine =
    typeof flat?.lineHeight === 'number' ? flat.lineHeight : Math.round(baseSize * 1.5)
  const lineRatio = baseLine / baseSize
  const scaled = {
    fontSize: targetSize,
    lineHeight: Math.max(targetSize + 2, Math.round(targetSize * lineRatio)),
  }

  return [style, scaled]
}

function useFontScaleTick() {
  const [, tick] = useReducer((value: number) => value + 1, 0)
  useEffect(() => {
    const unsubscribe = subscribeFontMultiplier(tick)
    return () => {
      unsubscribe()
    }
  }, [tick])
}

type ScaledTextProps = TextProps & { className?: string }

export function Text(props: ScaledTextProps) {
  useFontScaleTick()
  const { className, style, ...rest } = props
  const a11y = getFontMultiplier()
  const resolvedStyle = a11y > 1.01 ? scaleTypographyStyle(style, className) : style
  return (
    <RNText
      allowFontScaling={false}
      {...rest}
      className={className}
      style={resolvedStyle}
    />
  )
}

type ScaledTextInputProps = TextInputProps & { className?: string }

export function TextInput(props: ScaledTextInputProps) {
  useFontScaleTick()
  const { className, style, ...rest } = props
  const a11y = getFontMultiplier()
  const resolvedStyle = a11y > 1.01 ? scaleTypographyStyle(style, className) : style
  return (
    <RNTextInput
      allowFontScaling={false}
      {...rest}
      className={className}
      style={resolvedStyle}
    />
  )
}