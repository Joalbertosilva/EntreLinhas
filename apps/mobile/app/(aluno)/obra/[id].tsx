import { Stack, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { useRef } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { BookOpen, Heart, PenLine } from 'lucide-react-native'
import { ObraEngagementSection } from '@/features/engagement/ObraEngagementSection'
import { useObraPublica } from '@/features/obras/useObraPublica'
import { useUsuarioId } from '@/lib/useUsuarioId'
import { BookPaginatedReader } from '@/features/reader/BookPaginatedReader'
import { buildObraPublicaBookPages, getObraPageStorageKey } from '@/features/reader/bookPagination'
import { CATEGORIA_OBRA_LABEL } from '@/lib/obraCategoriaLabels'
import { A11yScreen } from '@/components/layout/A11yScreen'
import { ScreenBackHeader } from '@/components/layout/ScreenBackHeader'
import { capaImageUri } from '@/lib/imageUrl'
import { DETAIL_COVER_HEIGHT, SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'
import { READER_PARAGRAPH_STYLE } from '@/lib/readerTypography'
import type { NativeScrollViewRef, NativeViewRef } from '@/lib/nativeRefs'
import { useKeyboardAwareScroll } from '@/lib/useKeyboardAwareScroll'
import { useStackScreenInsets } from '@/lib/useStackScreenInsets'
import { TIPO_OBRA_LABEL } from '@/lib/obraLabels'
import { normalizeRouteId } from '@/lib/routeParams'

export default function ObraDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string | string[] }>()
  const id = normalizeRouteId(rawId)
  const { insets, scrollPaddingBottom: stackScrollPadding } = useStackScreenInsets()
  const usuarioId = useUsuarioId()
  const { data, isLoading, isError } = useObraPublica(id)
  const scrollRef = useRef<NativeScrollViewRef>(null)
  const scrollViewportRef = useRef<NativeViewRef>(null)
  const { scrollPaddingBottom, scrollToEnd } = useKeyboardAwareScroll(scrollRef, scrollViewportRef, {
    basePaddingBottom: stackScrollPadding,
  })

  const bookPages =
    data?.capitulos
      ? buildObraPublicaBookPages(
          {
            titulo: data.titulo,
            autorNome: data.autorNome,
            coverUrl: data.capa_url ? capaImageUri(data.capa_url, data.updated_at) : null,
            tipoLabel: TIPO_OBRA_LABEL[data.tipo],
            categoriaLabel: CATEGORIA_OBRA_LABEL[data.categoria],
            descricao: data.descricao,
          },
          data.capitulos.map((c) => ({
            id: c.id,
            ordem: c.ordem,
            titulo: c.titulo,
            texto: c.texto,
          })),
        )
      : []

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: true }} />
      <A11yScreen>
        <View className="flex-1 bg-surface" style={{ paddingTop: insets.top }}>
          <ScreenBackHeader title={data?.titulo ?? 'Obra'} />

          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color="#1c756a" size="large" />
            </View>
          ) : isError || !data ? (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-center font-sans text-base text-text-muted">
                Não foi possível carregar esta obra.
              </Text>
            </View>
          ) : (
              <View ref={scrollViewportRef} className="flex-1">
              <ScrollView
                ref={scrollRef}
                nestedScrollEnabled
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                showsVerticalScrollIndicator
                contentContainerStyle={{ paddingBottom: scrollPaddingBottom, flexGrow: 1 }}
              >
                <View
                  className="items-center bg-accent-light/40 py-6"
                  style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
                >
                  <View className="overflow-hidden rounded-xl border border-primary/10 bg-white shadow-sm">
                    {data.capa_url ? (
                      <Image
                        source={{ uri: capaImageUri(data.capa_url, data.updated_at) }}
                        style={{ width: 120, height: DETAIL_COVER_HEIGHT }}
                        contentFit="cover"
                        recyclingKey={capaImageUri(data.capa_url, data.updated_at)}
                      />
                    ) : (
                      <View
                        style={{ width: 120, height: DETAIL_COVER_HEIGHT }}
                        className="items-center justify-center bg-primary-light"
                      >
                        <PenLine color="#1c756a" size={28} strokeWidth={1.5} />
                      </View>
                    )}
                  </View>
                </View>

                <View style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }} className="gap-2 pt-5">
                  <Text className="font-sans-semibold text-sm uppercase tracking-wider text-accent-hover">
                    Obra da comunidade
                  </Text>
                  <Text className="font-sans-bold text-xl text-brand-navy">{data.titulo}</Text>
                  {data.autorNome ? (
                    <Text className="font-sans text-base text-text-muted">por {data.autorNome}</Text>
                  ) : null}
                  <View className="mt-1 flex-row flex-wrap items-center gap-3">
                    <Text className="font-sans-medium text-sm uppercase tracking-wide text-primary">
                      {TIPO_OBRA_LABEL[data.tipo]}
                    </Text>
                    {data.curtidas_count > 0 ? (
                      <View className="flex-row items-center gap-1">
                        <Heart color="#1c756a" size={14} fill="#1c756a" />
                        <Text className="font-sans text-xs text-text-muted">{data.curtidas_count}</Text>
                      </View>
                    ) : null}
                    {data.capitulos.length > 0 ? (
                      <View className="flex-row items-center gap-1">
                        <BookOpen color="#5a7282" size={14} strokeWidth={1.75} />
                        <Text className="font-sans text-xs text-text-muted">
                          {data.capitulos.length}{' '}
                          {data.capitulos.length === 1 ? 'capítulo' : 'capítulos'}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                {data.descricao ? (
                  <Text
                    style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING, ...READER_PARAGRAPH_STYLE }}
                    className="mt-4 font-sans text-base leading-relaxed text-text-muted"
                  >
                    {data.descricao}
                  </Text>
                ) : null}

                {bookPages.length > 0 && id ? (
                  <View className="mt-6">
                    <Text
                      style={{ paddingHorizontal: SCREEN_HORIZONTAL_PADDING }}
                      className="mb-3 font-sans-bold text-lg text-brand-navy"
                    >
                      Leitura
                    </Text>
                    <BookPaginatedReader
                      pages={bookPages}
                      conteudoId={id}
                      titulo={data.titulo}
                      storageKey={getObraPageStorageKey(id)}
                      allowImmersive
                    />
                  </View>
                ) : (
                  <View
                    style={{ marginHorizontal: SCREEN_HORIZONTAL_PADDING }}
                    className="mt-6 rounded-2xl border border-primary/15 bg-primary-light/40 p-5"
                  >
                    <Text className="font-sans text-base leading-relaxed text-text-muted">
                      Esta obra ainda não tem capítulos publicados.
                    </Text>
                  </View>
                )}

                {id ? (
                  <ObraEngagementSection
                    obraId={id}
                    usuarioId={usuarioId}
                    curtidasCount={data.curtidas_count}
                    scrollToEnd={scrollToEnd}
                  />
                ) : null}
              </ScrollView>
              </View>
          )}
        </View>
      </A11yScreen>
    </>
  )
}
