import { Platform } from 'react-native'
import type { EdgeInsets } from 'react-native-safe-area-context'

/** Padding horizontal padrão das telas (evita texto colado na borda). */
export const SCREEN_HORIZONTAL_PADDING = 20

/** Ritmo vertical compartilhado entre abas (paridade com rails da web). */
export const SECTION_GAP = 28
export const RAIL_ITEM_GAP = 12
export const CARD_RADIUS = 16
export const PANEL_RADIUS = 20

/** Altura mínima dos painéis obra + jornada na home (paridade `--home-obra-panel-min-h` na web). */
export const HOME_HERO_PANEL_MIN_HEIGHT = 190

/** Larguras fixas — NativeWind nem sempre aplica w-* em listas horizontais. */
export const CONTENT_CARD_WIDTH = 108
export const CONTENT_COVER_HEIGHT = 144
export const OBRA_CARD_WIDTH = 100
export const OBRA_COVER_HEIGHT = 136
export const DETAIL_COVER_HEIGHT = 168

/** Altura fixa da área de leitura (Resumo, Personagens, páginas do livro, etc.). */
export const READER_TEXT_BOX_MIN_HEIGHT = 260
export const READER_TEXT_BOX_MAX_HEIGHT = 360

export function readerTextBoxHeight(windowHeight: number): number {
  const ratio = Math.round(windowHeight * 0.38)
  return Math.min(READER_TEXT_BOX_MAX_HEIGHT, Math.max(READER_TEXT_BOX_MIN_HEIGHT, ratio))
}

/** Tab bar — fonte única para altura real e padding de scroll. */
export const TAB_BAR_CONTENT_HEIGHT = 56
export const TAB_BAR_PADDING_TOP = 6
export const TAB_BAR_MIN_BOTTOM = { ios: 18, android: 16 } as const
/** Rótulos da tab bar — tamanho fixo (não escala) para não cortar em aparelhos estreitos. */
export const TAB_BAR_LABEL_FONT_SIZE = 11
/** Folga extra no fim do scroll em telas com tab bar (só soma; ver TAB_SCROLL_TAB_BAR_TRIM). */
export const TAB_SCROLL_EXTRA = 0
/** Reduz o padding inferior do scroll nas abas — aproxima o último conteúdo dos botões de navegação. */
export const TAB_SCROLL_TAB_BAR_TRIM = 58

/** Botão flutuante de acessibilidade. */
export const ACCESSIBILITY_FAB_SIZE = 44
export const ACCESSIBILITY_FAB_TAB_GAP = 12
/** Distância acima da safe area inferior em telas sem tab bar (≈ legado +68). */
export const ACCESSIBILITY_FAB_STACK_GAP = 56

export function tabBarBottomInset(insets: Pick<EdgeInsets, 'bottom'>) {
  const min = Platform.OS === 'ios' ? TAB_BAR_MIN_BOTTOM.ios : TAB_BAR_MIN_BOTTOM.android
  return Math.max(insets.bottom, min)
}

/** Barra de abas com altura fixa — rótulos já não escalam com A+. */
export function tabBarContentHeight(_fontMultiplier = 1) {
  return TAB_BAR_CONTENT_HEIGHT
}

export function tabBarTotalHeight(insets: Pick<EdgeInsets, 'bottom'>, fontMultiplier = 1) {
  return tabBarContentHeight(fontMultiplier) + TAB_BAR_PADDING_TOP + tabBarBottomInset(insets)
}

export function accessibilityFabBottomOnTabs(insets: Pick<EdgeInsets, 'bottom'>, fontMultiplier = 1) {
  return tabBarTotalHeight(insets, fontMultiplier) + ACCESSIBILITY_FAB_TAB_GAP
}

export function accessibilityFabBottomOnStack(insets: Pick<EdgeInsets, 'bottom'>) {
  return tabBarBottomInset(insets) + ACCESSIBILITY_FAB_STACK_GAP
}

export function tabScrollPaddingBottom(insets: Pick<EdgeInsets, 'bottom'>, fontMultiplier = 1) {
  const tabBar = tabBarTotalHeight(insets, fontMultiplier)
  const trimmed = tabBar - TAB_SCROLL_TAB_BAR_TRIM + TAB_SCROLL_EXTRA
  // Mínimo: safe area + uma faixa (~ícones/rótulos); permite trim maior sem sumir conteúdo atrás da barra.
  const floor = tabBarBottomInset(insets) + 26
  return Math.max(trimmed, floor)
}

export function stackScrollPaddingBottom(insets: Pick<EdgeInsets, 'bottom'>) {
  const fabClearance =
    accessibilityFabBottomOnStack(insets) + ACCESSIBILITY_FAB_SIZE + TAB_SCROLL_EXTRA
  return Math.max(insets.bottom + 32, fabClearance)
}

export const KEYBOARD_AVOIDING_BEHAVIOR = Platform.select({
  ios: 'padding' as const,
  android: 'padding' as const,
  default: 'padding' as const,
})
