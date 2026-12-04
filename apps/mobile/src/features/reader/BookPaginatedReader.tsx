import AsyncStorage from '@react-native-async-storage/async-storage'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { BookOpen, ChevronLeft, ChevronRight, Maximize2, Minimize2, Volume2 } from 'lucide-react-native'
import { useCallback, useEffect, useState } from 'react'
import { Alert, Modal, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { useAccessibility } from '@/features/accessibility/AccessibilityProvider'
import { Speakable } from '@/features/accessibility/Speakable'
import {
  registerSpeakScreen,
  registerSpeakSelection,
} from '@/features/accessibility/accessibilitySpeechRegistry'
import { useSpeechContext } from '@/features/accessibility/SpeechProvider'
import type { BookPage } from '@/features/reader/bookPagination'
import { getBookPageSpeakLabel, getBookPageStorageKey } from '@/features/reader/bookPagination'
import { ReaderPageBody, type ReaderScrollMetrics } from '@/features/reader/ReaderPageBody'
import { estimateReaderContentHeight } from '@/features/reader/readerContentMetrics'
import {
  IMMERSIVE_MODAL_HORIZONTAL_PAD,
  immersiveReadingCardMinHeight,
} from '@/features/reader/immersiveReaderLayout'
import { cappedReaderFontSize, readerLineHeightPx } from '@/lib/deviceTypography'
import { readerTextBoxHeight, SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'

interface BookPaginatedReaderProps {
  pages: BookPage[]
  conteudoId: string
  titulo: string
  storageKey?: string
  allowImmersive?: boolean
  omitPageTitle?: string
}

export function BookPaginatedReader({
  pages,
  conteudoId,
  titulo,
  storageKey: storageKeyProp,
  allowImmersive = true,
  omitPageTitle,
}: BookPaginatedReaderProps) {
  const storageKey = storageKeyProp ?? getBookPageStorageKey(conteudoId)
  const [pageIndex, setPageIndex] = useState(0)
  const [immersive, setImmersive] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const insets = useSafeAreaInsets()
  const emptyScrollMetrics = (): ReaderScrollMetrics => ({
    contentHeight: 0,
    viewportHeight: 0,
    offsetY: 0,
  })
  const [immersiveScrollMetrics, setImmersiveScrollMetrics] = useState(emptyScrollMetrics)
  const { fontMultiplier, audioEnabled } = useAccessibility()
  const { toggleSpeak, stop, isSpeaking } = useSpeechContext()
  const { height: windowHeight, width: windowWidth } = useWindowDimensions()

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const saved = await AsyncStorage.getItem(storageKey)
      if (cancelled) return
      if (saved) {
        const n = Number.parseInt(saved, 10)
        if (!Number.isNaN(n) && n >= 0 && n < pages.length) {
          setPageIndex(n)
        }
      }
      setHydrated(true)
    })()
    return () => {
      cancelled = true
    }
  }, [storageKey, pages.length])

  useEffect(() => {
    if (!hydrated) return
    void AsyncStorage.setItem(storageKey, String(pageIndex))
  }, [pageIndex, storageKey, hydrated])

  useEffect(() => {
    setImmersiveScrollMetrics(emptyScrollMetrics())
    void stop()
  }, [pageIndex, stop])

  const current = pages[pageIndex]

  const patchImmersiveMetrics = useCallback((patch: Partial<ReaderScrollMetrics>) => {
    setImmersiveScrollMetrics((metrics) => ({ ...metrics, ...patch }))
  }, [])

  useEffect(() => {
    if (!current) {
      registerSpeakScreen(null)
      registerSpeakSelection(null)
      return
    }

    registerSpeakScreen(() => getBookPageSpeakLabel(current))
    registerSpeakSelection(null)

    return () => {
      registerSpeakScreen(null)
      registerSpeakSelection(null)
    }
  }, [current])

  const goTo = useCallback(
    (direction: 'next' | 'prev') => {
      const next = direction === 'next' ? pageIndex + 1 : pageIndex - 1
      if (next < 0 || next >= pages.length) return
      setPageIndex(next)
    },
    [pageIndex, pages.length],
  )

  if (pages.length === 0 || !current) return null

  const isCoverPage = current.kind === 'cover'
  const pageHeading = isCoverPage ? 'Capa' : current.title
  const atStart = pageIndex === 0
  const atEnd = pageIndex >= pages.length - 1
  const progress = ((pageIndex + 1) / pages.length) * 100
  const readerFontSize = cappedReaderFontSize(fontMultiplier)
  const readerLineHeight = readerLineHeightPx(readerFontSize)
  const readerBoxWidth = windowWidth - SCREEN_HORIZONTAL_PADDING * 2
  const textBoxHeight = readerTextBoxHeight(windowHeight)
  const immersiveCardMinHeight = immersiveReadingCardMinHeight(windowHeight, insets)
  const immersiveBottomPad = Platform.OS === 'android' ? Math.max(insets.bottom, 6) : insets.bottom + 12
  const immersiveReaderFontSize =
    Platform.OS === 'android' ? Math.min(readerFontSize + 1, 19) : readerFontSize
  const immersiveReaderLineHeight = readerLineHeightPx(immersiveReaderFontSize)

  const immersiveScrollOverflow = (() => {
    if (isCoverPage) return false
    const viewportHeight =
      immersiveScrollMetrics.viewportHeight > 0 ? immersiveScrollMetrics.viewportHeight : 280
    const estimated = estimateReaderContentHeight(
      current.body,
      readerLineHeight,
      readerFontSize,
      readerBoxWidth,
    )
    const contentHeight = Math.max(immersiveScrollMetrics.contentHeight, estimated)
    return contentHeight > viewportHeight + 8
  })()

  const allowImmersiveEdgeTurn = !immersiveScrollOverflow || isCoverPage

  const pageSpeakLabel = getBookPageSpeakLabel(current)

  const ensureAudioReady = () => {
    if (audioEnabled === false) {
      Alert.alert('Áudio desligado', 'Ative o áudio na barra de acessibilidade para ouvir o texto.')
      return false
    }
    return true
  }

  const speakPage = () => {
    if (!ensureAudioReady() && !isSpeaking) return
    void toggleSpeak(pageSpeakLabel)
  }

  const speakSelection = () => {
    if (!ensureAudioReady() && !isSpeaking) return
    void toggleSpeak(
      'Selecione um trecho no texto: segure sobre as palavras e ajuste a seleção. Para ouvir a página inteira, use Ouvir página.',
    )
  }

  const renderPageBody = (immersiveMode: boolean) => {
    const showPageHeading =
      !isCoverPage && (!omitPageTitle || pageHeading.trim() !== omitPageTitle.trim())

    return (
      <>
        {showPageHeading ? (
          <View
            className={
              immersiveMode && Platform.OS === 'android'
                ? 'border-b border-border/60 bg-primary-light/30 px-3 py-2'
                : 'border-b border-border/60 bg-primary-light/30 px-4 py-3'
            }
          >
            <Text
              className={
                immersiveMode && Platform.OS === 'android'
                  ? 'font-sans-semibold text-sm text-brand-navy'
                  : 'font-sans-semibold text-base text-brand-navy'
              }
              numberOfLines={immersiveMode ? 1 : 2}
            >
              {pageHeading}
            </Text>
          </View>
        ) : null}

        {isCoverPage ? (
          <View className="items-center justify-center px-6 py-8">
            {current.coverUrl ? (
              <Image
                source={{ uri: current.coverUrl }}
                accessibilityIgnoresInvertColors
                style={{ width: immersiveMode ? 200 : 168, height: immersiveMode ? 266 : 224, borderRadius: 10 }}
                contentFit="cover"
              />
            ) : (
              <View
                className="items-center justify-center rounded-xl bg-primary-light"
                style={{ width: immersiveMode ? 200 : 168, height: immersiveMode ? 266 : 224 }}
              >
                <BookOpen color="rgba(0,102,204,0.7)" size={36} strokeWidth={1.5} />
              </View>
            )}
            <Text className="mt-5 text-center font-sans-semibold text-base text-brand-navy">{current.title}</Text>
            {current.body.trim() ? (
              <Text className="mt-1 text-center font-sans text-sm text-text-muted">por {current.body.trim()}</Text>
            ) : null}
          </View>
        ) : immersiveMode ? (
          <View className="min-h-0 flex-1">
            <ReaderPageBody
              body={current.body}
              fontSize={immersiveReaderFontSize}
              lineHeight={immersiveReaderLineHeight}
              layout="immersive"
              onScrollMetrics={patchImmersiveMetrics}
            />
          </View>
        ) : (
          <ReaderPageBody
            body={current.body}
            fontSize={readerFontSize}
            lineHeight={readerLineHeight}
            layout="card"
            boxHeight={textBoxHeight}
          />
        )}
      </>
    )
  }

  const renderFooter = (immersiveMode: boolean) => {
    const audioBtnPrimary = immersiveMode
      ? 'flex-row items-center gap-1.5 rounded-full bg-[#1a3342] px-3.5 py-2 active:opacity-90'
      : 'flex-row items-center gap-1.5 rounded-full border border-primary/25 bg-primary-light/40 px-3 py-1.5 active:opacity-80'
    const audioBtnSecondary = immersiveMode
      ? 'flex-row items-center gap-1.5 rounded-full border border-[#1a3342]/30 bg-[#f4e4a8] px-3.5 py-2 active:opacity-90'
      : 'flex-row items-center gap-1.5 rounded-full border border-primary/25 bg-white px-3 py-1.5 active:opacity-80'
    const audioLabelPrimary = immersiveMode ? 'text-xs text-white' : 'text-xs text-primary'
    const audioLabelSecondary = immersiveMode ? 'text-xs text-[#1a3342]' : 'text-xs text-primary'
    const iconPrimary = immersiveMode ? '#ffffff' : '#1c756a'
    const iconSecondary = '#1a3342'

    return (
      <>
        <View
          className={
            immersiveMode && Platform.OS === 'android'
              ? 'flex-row flex-wrap gap-1.5 border-t border-border/40 px-3 py-2'
              : 'flex-row flex-wrap gap-2 border-t border-border/40 px-4 py-3'
          }
        >
          <Pressable onPress={speakPage} className={audioBtnPrimary} accessibilityRole="button">
            <Volume2 color={iconPrimary} size={14} />
            <Text className={`font-sans-semibold ${audioLabelPrimary}`}>
              {isSpeaking ? 'Parar áudio' : 'Ouvir página'}
            </Text>
          </Pressable>
          {!isCoverPage ? (
            <Pressable onPress={speakSelection} className={audioBtnSecondary} accessibilityRole="button">
              <Volume2 color={iconSecondary} size={14} />
              <Text className={`font-sans-semibold ${audioLabelSecondary}`}>
                Ouvir seleção
              </Text>
            </Pressable>
          ) : null}
        </View>

        {!immersiveMode ? (
          <Text className="border-t border-border/40 px-4 py-2 text-center font-sans text-xs text-text-muted">
            {isCoverPage
              ? 'Use Próxima para ver os créditos e começar a leitura'
              : 'Role dentro da caixa para ler tudo · Anterior/Próxima mudam de página'}
          </Text>
        ) : null}
      </>
    )
  }

  const narrowPagination = windowWidth < 400

  const renderPagination = (compact?: boolean, immersiveMode?: boolean) => {
    const showLabels = !compact && !narrowPagination
    const btnClass = (disabled: boolean) =>
      `flex-row items-center justify-center gap-1 rounded-full border px-3 py-2.5 ${
        disabled
          ? 'border-border opacity-40'
          : immersiveMode
            ? 'border-[#1a3342]/25 bg-[#f4e4a8] active:opacity-90'
            : 'border-primary/25 active:bg-primary-light'
      }`

    const paginationTop =
      immersiveMode && Platform.OS === 'android' ? 6 : compact ? 8 : 16

    return (
      <View className="gap-2" style={{ marginTop: paginationTop }}>
        <View className="items-center px-1">
          <Text
            className={
              immersiveMode && Platform.OS === 'android'
                ? 'text-center font-sans-semibold text-xs text-brand-navy'
                : 'text-center font-sans-semibold text-sm text-brand-navy'
            }
          >
            Página {pageIndex + 1} de {pages.length}
          </Text>
          {!compact && current.title ? (
            <Text className="mt-0.5 text-center font-sans text-xs text-text-muted" numberOfLines={2}>
              {current.title}
            </Text>
          ) : null}
        </View>

        <View className="flex-row items-stretch justify-between gap-2">
          <Pressable
            onPress={() => goTo('prev')}
            disabled={atStart}
            accessibilityRole="button"
            accessibilityLabel="Página anterior"
            className={`min-w-[44%] flex-1 ${btnClass(atStart)}`}
          >
            <ChevronLeft color={immersiveMode ? '#1a3342' : '#1c756a'} size={18} />
            {showLabels ? (
              <Text
                className={`font-sans-semibold text-sm ${immersiveMode ? 'text-[#1a3342]' : 'text-primary'}`}
                numberOfLines={1}
              >
                Anterior
              </Text>
            ) : null}
          </Pressable>

          <Pressable
            onPress={() => goTo('next')}
            disabled={atEnd}
            accessibilityRole="button"
            accessibilityLabel="Próxima página"
            className={`min-w-[44%] flex-1 ${btnClass(atEnd)}`}
          >
            {showLabels ? (
              <Text
                className={`font-sans-semibold text-sm ${immersiveMode ? 'text-[#1a3342]' : 'text-primary'}`}
                numberOfLines={1}
              >
                Próxima
              </Text>
            ) : null}
            <ChevronRight color={immersiveMode ? '#1a3342' : '#1c756a'} size={18} />
          </Pressable>
        </View>
      </View>
    )
  }

  const horizontalInset = { paddingHorizontal: SCREEN_HORIZONTAL_PADDING }

  return (
    <View style={{ alignSelf: 'stretch', maxWidth: '100%' }} accessibilityLabel={`Leitura paginada: ${titulo}`}>
      {!immersive ? (
        <View style={horizontalInset}>
          <Speakable
            label={pageSpeakLabel}
            className="overflow-hidden rounded-2xl border border-primary/15 bg-white shadow-sm"
            style={{ alignSelf: 'stretch', maxWidth: '100%' }}
          >
            {renderPageBody(false)}
            {renderFooter(false)}
          </Speakable>
        </View>
      ) : (
        <View style={horizontalInset} className="overflow-hidden rounded-2xl border border-primary/15 bg-primary-light/20 p-4">
          <Text className="text-center font-sans text-sm text-text-muted">Modo leitura em tela cheia</Text>
        </View>
      )}

      <View
        style={horizontalInset}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary/10"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: pages.length, now: pageIndex + 1 }}
      >
        <View className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
      </View>

      <View style={horizontalInset}>{renderPagination(false)}</View>

      {allowImmersive ? (
        <View style={horizontalInset} className="mt-4">
          <Pressable
            onPress={() => setImmersive(true)}
            accessibilityRole="button"
            accessibilityLabel="Modo leitura"
            className="flex-row items-center justify-center gap-2 rounded-full border-2 border-accent bg-brand-navy py-3.5 active:opacity-90"
          >
            <Maximize2 color="#e8c547" size={18} strokeWidth={2} />
            <Text className="font-sans-bold text-base text-white">Modo leitura</Text>
          </Pressable>
        </View>
      ) : null}

      <Modal
        visible={immersive}
        animationType="slide"
        presentationStyle="fullScreen"
        statusBarTranslucent={Platform.OS === 'android'}
        onRequestClose={() => setImmersive(false)}
      >
        <StatusBar style="dark" />
        <LinearGradient
          colors={['#e8f7f4', '#fafefc', '#ffffff']}
          style={{ flex: 1, paddingTop: Platform.OS === 'android' ? insets.top : insets.top }}
        >
          <View
            className={
              Platform.OS === 'android'
                ? 'flex-row items-center gap-2 border-b border-primary/10 px-3 pb-2 pt-1'
                : 'flex-row items-center gap-2 border-b border-primary/10 px-4 pb-3 pt-2'
            }
          >
            <View className="min-w-0 flex-1">
              {Platform.OS !== 'android' ? (
                <Text className="font-sans-semibold text-xs uppercase tracking-wide text-primary">
                  EntreLinhas · leitura
                </Text>
              ) : null}
              <Text
                className={
                  Platform.OS === 'android'
                    ? 'font-sans-bold text-sm text-brand-navy'
                    : 'font-sans-bold text-base text-brand-navy'
                }
                numberOfLines={Platform.OS === 'android' ? 1 : 2}
              >
                {titulo}
              </Text>
            </View>
            <Pressable
              onPress={() => setImmersive(false)}
              accessibilityLabel="Sair do modo leitura"
              className="h-10 w-10 items-center justify-center rounded-full bg-[#f4e4a8]"
            >
              <Minimize2 color="#1a3342" size={20} />
            </Pressable>
          </View>

          <View
            className="min-h-0 flex-1"
            style={{
              paddingHorizontal: IMMERSIVE_MODAL_HORIZONTAL_PAD,
              paddingBottom: immersiveBottomPad,
            }}
          >
            <View className="relative min-h-0 flex-1">
              <View
                className="min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-primary/15 bg-white shadow-sm"
                style={
                  immersiveCardMinHeight > 0
                    ? { flex: 1, minHeight: immersiveCardMinHeight }
                    : { flex: 1, minHeight: 0 }
                }
              >
                {renderPageBody(true)}
                {renderFooter(true)}
              </View>

              {allowImmersiveEdgeTurn && !atStart ? (
                <Pressable
                  onPress={() => goTo('prev')}
                  accessibilityLabel="Página anterior"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 56,
                    bottom: 56,
                    width: '14%',
                    zIndex: 20,
                    elevation: 24,
                  }}
                />
              ) : null}
              {allowImmersiveEdgeTurn && !atEnd ? (
                <Pressable
                  onPress={() => goTo('next')}
                  accessibilityLabel="Próxima página"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 56,
                    bottom: 56,
                    width: '14%',
                    zIndex: 20,
                    elevation: 24,
                  }}
                />
              ) : null}
            </View>

            <View
              className="h-1.5 overflow-hidden rounded-full bg-primary/10"
              style={{ marginTop: Platform.OS === 'android' ? 6 : 12 }}
            >
              <View className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </View>
            {renderPagination(true, true)}
            {Platform.OS !== 'android' ? (
              <Text className="mt-2 text-center font-sans text-[11px] text-text-muted">
                {allowImmersiveEdgeTurn
                  ? 'Toque bem nas beiradas para virar · ou use Anterior/Próxima'
                  : 'Role o texto desta página · use Anterior/Próxima para mudar de página'}
              </Text>
            ) : null}
          </View>
        </LinearGradient>
      </Modal>
    </View>
  )
}