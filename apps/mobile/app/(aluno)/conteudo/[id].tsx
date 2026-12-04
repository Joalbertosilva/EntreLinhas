import { Stack, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from 'react-native'
import { Speakable } from '@/features/accessibility/Speakable'
import { ExternalLink, FileText, Play } from 'lucide-react-native'
import { A11yScreen } from '@/components/layout/A11yScreen'
import { ScreenBackHeader } from '@/components/layout/ScreenBackHeader'
import {
  useConteudoDetail,
  useConteudoMateriais,
  useConteudoTemas,
} from '@/features/conteudos/useConteudos'
import {
  ConteudoComentariosSection,
  ConteudoCurtidasButton,
  ConteudoReflexoesSection,
} from '@/features/engagement/ConteudoEngagementSections'
import { LivroLeituraIntegralSection } from '@/features/app/LivroLeituraIntegralSection'
import { useMinhaLeituraIntegral } from '@/features/app/useLeituraIntegralAluno'
import {
  buildConteudoJourneySteps,
  ConteudoJourneyNav,
  type ConteudoJourneySection,
} from '@/features/conteudos/ConteudoJourneyNav'
import { LeituraActionsBar } from '@/features/leituras/LeituraActionsBar'
import { useLeiturasMap } from '@/features/leituras/useLeiturasMap'
import { BookPaginatedReader } from '@/features/reader/BookPaginatedReader'
import { buildBookPages } from '@/features/reader/bookPagination'
import { resolveConteudoCoverUrl } from '@/lib/conteudoCover'
import { openVideoExternal } from '@/lib/openVideoUrl'
import { DETAIL_COVER_HEIGHT, SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'
import { isYouTubeUrl } from '@/lib/youtube'
import { conteudoTextoPrincipalLabel, TIPO_CONTEUDO_LABEL, TIPO_MATERIAL_LABEL } from '@/lib/labels'
import type { NativeScrollViewRef, NativeViewRef } from '@/lib/nativeRefs'
import { useKeyboardAwareScroll } from '@/lib/useKeyboardAwareScroll'
import { useStackScreenInsets } from '@/lib/useStackScreenInsets'
import { READER_PARAGRAPH_TEXT_PROPS } from '@/lib/readerTypography'
import { normalizeRouteId } from '@/lib/routeParams'
import { useUsuarioId } from '@/lib/useUsuarioId'

export default function ConteudoDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string | string[] }>()
  const id = normalizeRouteId(rawId)
  const { insets, scrollPaddingBottom: stackScrollPadding } = useStackScreenInsets()
  const usuarioId = useUsuarioId()
  const { data, isLoading, isError } = useConteudoDetail(id)
  const { data: temas = [] } = useConteudoTemas(id)
  const { data: materiais = [] } = useConteudoMateriais(id)
  const { data: leiturasMap, isLoading: loadingLeitura } = useLeiturasMap(usuarioId)
  const { data: leituraRow } = useMinhaLeituraIntegral(id, usuarioId)

  const isVideo = data?.tipo === 'video'
  const usePaginatedReader =
    data != null && ['livro', 'cronica', 'poema', 'musica'].includes(data.tipo)
  const leituraStatus = id ? (leiturasMap?.[id] ?? null) : null
  const coverUrl = data ? resolveConteudoCoverUrl(data) : null

  const metaSections = data
    ? [
        { label: 'Resumo', value: data.resumo },
        { label: 'Personagens', value: data.personagens },
        { label: 'Contexto', value: data.contexto },
        { label: 'Pontos importantes', value: data.pontos_importantes },
        { label: 'Curiosidades', value: data.curiosidades },
      ]
    : []

  const bookPages =
    data && usePaginatedReader
      ? buildBookPages(metaSections, data.conteudo_textual, conteudoTextoPrincipalLabel(data.tipo))
      : []

  const tipoLabel = data ? TIPO_CONTEUDO_LABEL[data.tipo as keyof typeof TIPO_CONTEUDO_LABEL] : ''
  const textoPrincipalTitulo = data ? conteudoTextoPrincipalLabel(data.tipo) : 'Texto'
  const heroSpeakLabel = data
    ? [tipoLabel, data.titulo, data.autor ? `de ${data.autor}` : null].filter(Boolean).join('. ')
    : ''

  const temTexto = Boolean(
    data?.conteudo_textual?.trim() ||
      data?.resumo?.trim() ||
      metaSections.some((s) => s.value?.trim()) ||
      bookPages.length > 0,
  )
  const temasComFrase = temas.filter((t) => t.questionamento?.trim())
  const journeySteps = useMemo(
    () =>
      buildConteudoJourneySteps({
        hasTexto: temTexto,
        hasReflexao: temasComFrase.length > 0,
      }),
    [temTexto, temasComFrase.length],
  )

  const scrollRef = useRef<NativeScrollViewRef>(null)
  const scrollViewportRef = useRef<NativeViewRef>(null)
  const [sectionOffsets, setSectionOffsets] = useState<Partial<Record<ConteudoJourneySection, number>>>({})

  const rememberSectionOffset = useCallback((section: ConteudoJourneySection, y: number) => {
    setSectionOffsets((prev) => (prev[section] === y ? prev : { ...prev, [section]: y }))
  }, [])

  const scrollToSection = useCallback(
    (section: ConteudoJourneySection) => {
      const y = sectionOffsets[section]
      if (y == null) return
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true })
    },
    [sectionOffsets],
  )
  const { scrollPaddingBottom, scrollToEnd, scrollFieldIntoView, onScroll, updateScrollViewPosition } =
    useKeyboardAwareScroll(scrollRef, scrollViewportRef, { basePaddingBottom: stackScrollPadding })

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: true }} />
      <A11yScreen>
        <View className="flex-1 bg-surface" style={{ paddingTop: insets.top }}>
          <ScreenBackHeader title={data?.titulo ?? 'Conteúdo'} />

          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color="#1c756a" size="large" />
            </View>
          ) : isError || !data ? (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-center font-sans text-base text-text-muted">
                Não foi possível carregar este conteúdo.
              </Text>
            </View>
          ) : (
              <View ref={scrollViewportRef} className="flex-1" onLayout={updateScrollViewPosition}>
              <ScrollView
                ref={scrollRef}
                nestedScrollEnabled
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                onScroll={onScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator
                contentContainerStyle={{ paddingBottom: scrollPaddingBottom, flexGrow: 1 }}
              >
                <LinearGradient
                  colors={['#e8f7f4', '#fafefc', '#ffffff']}
                  style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING, paddingTop: 28, paddingBottom: 24 }}
                >
                  <Speakable label={heroSpeakLabel}>
                    {coverUrl ? (
                      <View className="mb-5 items-center pt-2">
                        <Image
                          source={{ uri: coverUrl }}
                          style={{
                            width: isVideo ? 280 : 128,
                            height: isVideo ? Math.round(280 * (9 / 16)) : DETAIL_COVER_HEIGHT,
                            borderRadius: 12,
                          }}
                          contentFit="cover"
                          accessibilityLabel={`Capa de ${data.titulo}`}
                        />
                      </View>
                    ) : null}

                    {isVideo && data.video_url ? (
                      <Pressable
                        onPress={() => void openVideoExternal(data.video_url)}
                        className="mb-4 flex-row items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 active:opacity-90"
                      >
                        <Play color="#fff" size={18} fill="#fff" />
                        <Text className="font-sans-semibold text-sm text-white">Assistir vídeo</Text>
                      </Pressable>
                    ) : null}

                    {data.tipo === 'musica' && data.video_url && isYouTubeUrl(data.video_url) ? (
                      <Pressable
                        onPress={() => void openVideoExternal(data.video_url)}
                        className="mb-4 flex-row items-center justify-center gap-2 rounded-full border border-primary/30 bg-white px-5 py-3"
                      >
                        <Play color="#1c756a" size={18} />
                        <Text className="font-sans-semibold text-sm text-primary">Ouvir / assistir</Text>
                      </Pressable>
                    ) : null}

                    <Text className="font-sans-semibold text-sm uppercase tracking-wider text-primary">
                      {TIPO_CONTEUDO_LABEL[data.tipo as keyof typeof TIPO_CONTEUDO_LABEL]}
                    </Text>
                    <Text className="mt-1 font-sans-bold text-2xl leading-tight text-brand-navy">{data.titulo}</Text>
                    {data.autor ? (
                      <Text className="mt-1 font-sans text-base text-text-muted">{data.autor}</Text>
                    ) : null}

                    <View className="mt-4">
                      <ConteudoCurtidasButton
                        conteudoId={id!}
                        usuarioId={usuarioId}
                        curtidasCount={(data as { curtidas_count?: number }).curtidas_count ?? 0}
                      />
                    </View>
                  </Speakable>
                </LinearGradient>

                {id ? (
                  <LeituraActionsBar
                    conteudoId={id}
                    tipo={data.tipo}
                    status={leituraStatus}
                    loading={loadingLeitura}
                    temTexto={temTexto}
                    onContinuarLendo={() => scrollToSection('texto')}
                  />
                ) : null}

                <ConteudoJourneyNav steps={journeySteps} onGo={scrollToSection} />

                {bookPages.length > 0 && id ? (
                  <View
                    className="mt-6"
                    onLayout={(e) => rememberSectionOffset('texto', e.nativeEvent.layout.y)}
                  >
                    <Speakable
                      label={textoPrincipalTitulo}
                      style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
                      className="mb-3"
                    >
                      <Text className="font-sans-bold text-lg text-brand-navy">{textoPrincipalTitulo}</Text>
                    </Speakable>
                    <BookPaginatedReader
                      pages={bookPages}
                      conteudoId={id}
                      titulo={data.titulo}
                      omitPageTitle={textoPrincipalTitulo}
                    />
                  </View>
                ) : data.conteudo_textual ? (
                  <Speakable
                    label={`${textoPrincipalTitulo}. ${data.conteudo_textual}`}
                    onLayout={(e) => rememberSectionOffset('texto', e.nativeEvent.layout.y)}
                    style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
                    className="mt-5"
                  >
                    <Text className="mb-2 font-sans-bold text-lg text-brand-navy">{textoPrincipalTitulo}</Text>
                    <Text {...READER_PARAGRAPH_TEXT_PROPS}>{data.conteudo_textual}</Text>
                  </Speakable>
                ) : data.resumo || data.descricao ? (
                  <Speakable
                    label={data.resumo ?? data.descricao ?? ''}
                    style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
                    className="mt-5"
                  >
                    <Text {...READER_PARAGRAPH_TEXT_PROPS}>{data.resumo ?? data.descricao}</Text>
                  </Speakable>
                ) : null}

                {data?.tipo === 'livro' ? (
                  <LivroLeituraIntegralSection
                    conteudo={data}
                    usuarioId={usuarioId}
                    statusEstudo={leituraStatus}
                    integralStatus={leituraRow?.integral_status ?? null}
                  />
                ) : null}

                {materiais.length > 0 ? (
                  <View style={{ marginHorizontal: SCREEN_HORIZONTAL_PADDING }} className="mt-8">
                    <Text className="mb-3 font-sans-bold text-lg text-brand-navy">Materiais complementares</Text>
                    {materiais.map((m) => (
                      <Speakable
                        key={m.id}
                        label={`Material complementar. ${m.titulo}. ${TIPO_MATERIAL_LABEL[m.tipo as keyof typeof TIPO_MATERIAL_LABEL] ?? m.tipo}`}
                        className="mb-2"
                      >
                        <Pressable
                          onPress={() => (m.link ? void Linking.openURL(m.link) : undefined)}
                          className="flex-row items-center gap-3 rounded-2xl border border-border bg-white p-4 active:bg-primary-light/20"
                        >
                          <View className="rounded-xl bg-primary-light p-2">
                            <FileText color="#1c756a" size={18} />
                          </View>
                          <View className="min-w-0 flex-1">
                            <Text className="font-sans-semibold text-base text-text">{m.titulo}</Text>
                            <Text className="font-sans text-xs text-text-muted">
                              {TIPO_MATERIAL_LABEL[m.tipo as keyof typeof TIPO_MATERIAL_LABEL] ?? m.tipo}
                            </Text>
                          </View>
                          {m.link ? <ExternalLink color="#5a7282" size={16} /> : null}
                        </Pressable>
                      </Speakable>
                    ))}
                  </View>
                ) : null}

                <View onLayout={(e) => rememberSectionOffset('reflexao', e.nativeEvent.layout.y)}>
                  <ConteudoReflexoesSection
                    conteudoId={id!}
                    usuarioId={usuarioId}
                    temas={temas}
                    scrollFieldIntoView={scrollFieldIntoView}
                  />
                </View>
                <View onLayout={(e) => rememberSectionOffset('comentarios', e.nativeEvent.layout.y)}>
                  <ConteudoComentariosSection
                    conteudoId={id!}
                    usuarioId={usuarioId}
                    scrollToEnd={scrollToEnd}
                  />
                </View>
              </ScrollView>
              </View>
          )}
        </View>
      </A11yScreen>
    </>
  )
}
