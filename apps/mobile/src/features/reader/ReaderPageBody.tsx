import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Platform,
  ScrollView,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native-original'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronDown } from 'lucide-react-native'
import { estimateReaderContentHeight } from '@/features/reader/readerContentMetrics'
import {
  READER_INSET_HORIZONTAL,
  READER_PARAGRAPH_STYLE,
  splitReaderParagraphs,
} from '@/lib/readerTypography'

export type ReaderScrollMetrics = {
  contentHeight: number
  viewportHeight: number
  offsetY: number
}

export type ReaderBodyLayout = 'card' | 'immersive'

type ReaderPageBodyProps = {
  body: string
  fontSize: number
  lineHeight: number
  layout: ReaderBodyLayout
  /** Obrigatório em `card` — caixa fixa igual em todas as seções. */
  boxHeight?: number
  onScrollMetrics?: (metrics: Partial<ReaderScrollMetrics>) => void
}

const PARAGRAPH_SELECTABLE = Platform.OS === 'ios'

const textBaseStyle = (fontSize: number, lineHeight: number) => ({
  fontFamily: 'PlusJakartaSans_400Regular',
  fontSize,
  lineHeight,
  color: '#1a3342',
  ...READER_PARAGRAPH_STYLE,
})

export function ReaderPageBody({
  body,
  fontSize,
  lineHeight,
  layout,
  boxHeight,
  onScrollMetrics,
}: ReaderPageBodyProps) {
  const textStyle = textBaseStyle(fontSize, lineHeight)
  const paragraphs = useMemo(() => splitReaderParagraphs(body), [body])
  const [offsetY, setOffsetY] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(boxHeight ?? 0)
  const [boxWidth, setBoxWidth] = useState(0)

  const resolvedBoxHeight = Math.max(boxHeight ?? 0, 200)

  const textWidth = Math.max(0, boxWidth - READER_INSET_HORIZONTAL * 2)

  const estimatedHeight = useMemo(
    () => estimateReaderContentHeight(body, lineHeight, fontSize, boxWidth || 280),
    [body, lineHeight, fontSize, boxWidth],
  )

  const emitMetrics = useCallback(
    (patch: Partial<ReaderScrollMetrics>) => {
      if (!onScrollMetrics) return
      queueMicrotask(() => onScrollMetrics(patch))
    },
    [onScrollMetrics],
  )

  useEffect(() => {
    setOffsetY(0)
    setContentHeight(0)
    if (layout === 'card') setViewportHeight(resolvedBoxHeight)
  }, [body, layout, resolvedBoxHeight])

  const effectiveViewport =
    viewportHeight > 0 ? viewportHeight : layout === 'card' ? resolvedBoxHeight : 320
  const totalContentHeight = Math.max(contentHeight, estimatedHeight)
  const canScroll = totalContentHeight > effectiveViewport + 6
  const maxScrollOffset = Math.max(totalContentHeight - effectiveViewport, 0)
  const hasMoreBelow = canScroll && offsetY < maxScrollOffset - 10

  const onBoxLayout = (event: LayoutChangeEvent) => {
    const { height, width } = event.nativeEvent.layout
    setBoxWidth(width)
    if (height > 0) {
      setViewportHeight(height)
      emitMetrics({ viewportHeight: height })
    }
  }

  const onMeasuredContentLayout = (event: LayoutChangeEvent) => {
    const h = event.nativeEvent.layout.height
    if (h <= 0) return
    setContentHeight((prev) => Math.max(prev, h))
  }

  useEffect(() => {
    if (contentHeight > 0) emitMetrics({ contentHeight })
  }, [contentHeight, emitMetrics])

  const onContentSizeChange = (_w: number, h: number) => {
    if (h <= 0) return
    setContentHeight((prev) => Math.max(prev, h))
  }

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y
    setOffsetY(y)
    emitMetrics({ offsetY: y })
  }

  const scrollBox = (
    <View
      onLayout={onBoxLayout}
      collapsable={false}
      style={
        layout === 'immersive'
          ? {
              flex: 1,
              minHeight: 0,
              width: '100%',
              maxWidth: '100%',
              alignSelf: 'stretch',
              overflow: 'hidden',
            }
          : {
              height: resolvedBoxHeight,
              width: '100%',
              maxWidth: '100%',
              alignSelf: 'stretch',
              overflow: 'hidden',
            }
      }
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 0,
          paddingHorizontal: READER_INSET_HORIZONTAL,
          paddingTop: READER_INSET_HORIZONTAL,
          paddingBottom: canScroll ? 44 : READER_INSET_HORIZONTAL,
        }}
        nestedScrollEnabled
        horizontal={false}
        scrollEnabled
        showsVerticalScrollIndicator
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        removeClippedSubviews={false}
        overScrollMode="always"
        onContentSizeChange={onContentSizeChange}
        onScroll={onScroll}
      >
        <View onLayout={onMeasuredContentLayout}>
          {paragraphs.map((paragraph, index) => (
            <Text
              key={`${index}-${paragraph.slice(0, 24)}`}
              selectable={PARAGRAPH_SELECTABLE}
              allowFontScaling={false}
              style={[
                textStyle,
                textWidth > 0
                  ? { width: textWidth, maxWidth: textWidth }
                  : { maxWidth: '100%', alignSelf: 'stretch' },
                index < paragraphs.length - 1 ? { marginBottom: 12 } : undefined,
              ]}
            >
              {paragraph}
            </Text>
          ))}
        </View>
      </ScrollView>

      {hasMoreBelow ? (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.92)', '#ffffff']}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 44 }}
          />
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, bottom: 8 }}
            className="flex-row items-center justify-center gap-1"
          >
            <ChevronDown color="#1c756a" size={14} />
            <Text
              allowFontScaling={false}
              style={{ fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 12, color: '#1c756a' }}
            >
              Role para ler mais
            </Text>
          </View>
        </>
      ) : null}
    </View>
  )

  return scrollBox
}