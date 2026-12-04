import { Text, type TextProps } from 'react-native'
import { useScaledFont } from '@/features/accessibility/AccessibilityProvider'

interface A11yTextProps extends TextProps {
  /** Tamanho base em px — a escala global de acessibilidade é aplicada automaticamente. */
  size?: number
  lineHeightRatio?: number
}

export function A11yText({ size, lineHeightRatio = 1.55, style, ...props }: A11yTextProps) {
  const baseStyle =
    size != null
      ? {
          fontSize: size,
          lineHeight: Math.round(size * lineHeightRatio),
        }
      : undefined

  return <Text {...props} style={[baseStyle, style]} />
}

export function useA11yFontSize(baseSize: number) {
  return useScaledFont(baseSize)
}
