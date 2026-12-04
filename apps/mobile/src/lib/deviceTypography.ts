import { Platform } from 'react-native-original'

/**
 * Tipografia controlada só pelo app (FAB A+/A-), não pelo tamanho de fonte do sistema.
 * Evita texto gigante + palavras quebradas no meio (Android com fonte grande).
 */
export function typographyMultiplier(accessibilityMultiplier: number): number {
  return accessibilityMultiplier
}

/** @deprecated Mantido para compat — sempre 1. */
export function getDeviceUiScale(): number {
  return 1
}

export const READER_BODY_FONT_PX = Platform.select({ android: 17, ios: 17, default: 17 }) ?? 17

export const READER_LINE_HEIGHT_RATIO = 1.55

export function readerLineHeightPx(fontSize: number): number {
  return Math.round(fontSize * READER_LINE_HEIGHT_RATIO)
}

export const MIN_CAPTION_FONT_PX = 12

const READER_MAX_PX = 19

/** Corpo do leitor: escala só com acessibilidade do app, com teto fixo. */
export function cappedReaderFontSize(accessibilityMultiplier: number): number {
  const raw = Math.round(READER_BODY_FONT_PX * accessibilityMultiplier)
  return Math.min(Math.max(raw, 15), READER_MAX_PX)
}

const SCALE_CAP_RATIO = 1.28

const ABSOLUTE_MAX_BY_BASE: Record<number, number> = {
  24: 28,
  20: 24,
  18: 22,
  17: 21,
  16: 20,
  15: 18,
  14: 17,
  13: 16,
  12: 15,
  11: 14,
  10: 13,
}

/** Limita crescimento após A+ para não estourar cards e botões. */
export function capScaledFontSize(baseSize: number, accessibilityMultiplier: number): number {
  if (accessibilityMultiplier <= 1) return baseSize
  const scaled = Math.round(baseSize * accessibilityMultiplier)
  const ratioCap = Math.round(baseSize * SCALE_CAP_RATIO)
  const absoluteCap = ABSOLUTE_MAX_BY_BASE[baseSize] ?? ratioCap
  return Math.max(MIN_CAPTION_FONT_PX, Math.min(scaled, absoluteCap, ratioCap))
}