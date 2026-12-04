import { Platform, type TextStyle } from 'react-native'

const READER_JUSTIFY_BASE: TextStyle = {
  textAlign: 'justify',
}

/** Parágrafos de leitura — justificado com quebra estável no Android. */
export const READER_PARAGRAPH_STYLE: TextStyle = Platform.select({
  android: {
    ...READER_JUSTIFY_BASE,
    textBreakStrategy: 'balanced',
    includeFontPadding: false,
  } as TextStyle,
  ios: READER_JUSTIFY_BASE,
  default: READER_JUSTIFY_BASE,
}) ?? READER_JUSTIFY_BASE

export const READER_INSET_HORIZONTAL = 16

export function splitReaderParagraphs(body: string): string[] {
  const trimmed = body.trim()
  if (!trimmed) return []
  if (/\n\s*\n/.test(trimmed)) {
    return trimmed
      .split(/\n\s*\n+/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
  }
  return trimmed
    .split('\n')
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

export const READER_PARAGRAPH_TEXT_PROPS = {
  className: 'shrink font-sans text-[16px] leading-6 text-text',
  style: READER_PARAGRAPH_STYLE,
} as const