import { READER_INSET_HORIZONTAL } from '@/lib/readerTypography'

/** Estima altura do texto quando o Android não reporta contentSize corretamente. */
export function estimateReaderContentHeight(
  text: string,
  lineHeight: number,
  fontSize: number,
  boxWidth: number,
): number {
  const innerWidth = Math.max(boxWidth - READER_INSET_HORIZONTAL * 2, 160)
  const charsPerLine = Math.max(10, Math.floor(innerWidth / (fontSize * 0.52)))
  const lines = text.split('\n').reduce((sum, paragraph) => {
    const chunk = paragraph.trim()
    if (!chunk) return sum + 1
    return sum + Math.ceil(chunk.length / charsPerLine)
  }, 0)
  const paragraphGap = Math.max(0, text.split(/\n\s*\n/).length - 1) * 12
  return lines * lineHeight + paragraphGap + READER_INSET_HORIZONTAL * 2
}