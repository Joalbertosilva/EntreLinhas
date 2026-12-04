import { Platform } from 'react-native'
import type { EdgeInsets } from 'react-native-safe-area-context'

/** Espaço reservado abaixo do card (progresso + paginação) no modo leitura. */
export function immersiveBottomChromeHeight(insets: Pick<EdgeInsets, 'bottom'>): number {
  const bottomInset = Platform.OS === 'android' ? Math.max(insets.bottom, 8) : insets.bottom + 12
  return Platform.select({
    android: 68 + bottomInset,
    ios: 88 + bottomInset,
    default: 88 + bottomInset,
  })!
}

/** Altura mínima do card branco no Android (flex sozinho às vezes encolhe demais). */
export function immersiveReadingCardMinHeight(
  windowHeight: number,
  insets: Pick<EdgeInsets, 'top' | 'bottom'>,
): number {
  if (Platform.OS !== 'android') return 0

  const topChrome = insets.top + 48
  const bottomChrome = immersiveBottomChromeHeight(insets) + 8
  const horizontalMargins = 8
  return Math.max(280, Math.round(windowHeight - topChrome - bottomChrome - horizontalMargins))
}

export const IMMERSIVE_MODAL_HORIZONTAL_PAD = Platform.select({ android: 8, ios: 16, default: 16 })!