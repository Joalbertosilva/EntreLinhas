import { Heart } from 'lucide-react-native'
import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { CommentComposerBox } from '@/components/ui/CommentComposerBox'
import {
  PublicCommentBubble,
  PublicCommentsEmptyState,
  PublicCommentsSectionShell,
} from '@/features/engagement/PublicCommentsUI'
import {
  useMinhaObraCurtida,
  useModerarObraComentario,
  useObraComentarios,
  usePublicarObraComentario,
  useToggleObraCurtida,
} from '@/features/engagement/useObraEngagement'
import { PUBLIC_COMMENT_RULES_HINT } from '@tcc-sistema/schemas'
import { isStaffPerfil, podeComentarPublicamente } from '@/lib/perfilLabels'
import { SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'
import { useAuth } from '@/providers/AuthProvider'

interface ObraEngagementSectionProps {
  obraId: string
  usuarioId: string | undefined
  curtidasCount: number
  scrollToEnd?: () => void
}

export function ObraEngagementSection({
  obraId,
  usuarioId,
  curtidasCount,
  scrollToEnd,
}: ObraEngagementSectionProps) {
  const { data: minha } = useMinhaObraCurtida(obraId, usuarioId)
  const toggle = useToggleObraCurtida(obraId, usuarioId)
  const { data: comentarios = [], isLoading } = useObraComentarios(obraId)
  const publicar = usePublicarObraComentario(obraId, usuarioId)
  const moderar = useModerarObraComentario(obraId)
  const { profile } = useAuth()
  const isStaff = isStaffPerfil(profile?.perfil)
  const podeComentar = Boolean(usuarioId) && podeComentarPublicamente(profile?.perfil)
  const [texto, setTexto] = useState('')
  const curtido = Boolean(minha)

  const totalLabel =
    comentarios.length === 0
      ? 'Nenhum comentário ainda'
      : comentarios.length === 1
        ? '1 comentário'
        : `${comentarios.length} comentários`

  const handleComentar = async () => {
    if (!texto.trim()) {
      Alert.alert('Escreva algo', 'Escreva algo antes de publicar.')
      return
    }
    try {
      await publicar.mutateAsync(texto.trim())
      setTexto('')
      Alert.alert('Comentário publicado', 'Sua mensagem já está visível para quem lê esta obra.')
    } catch (e) {
      const msg =
        e && typeof e === 'object' && 'message' in e && typeof e.message === 'string'
          ? e.message
          : e instanceof Error
            ? e.message
            : null
      Alert.alert(
        'Erro',
        msg ?? 'Não foi possível publicar o comentário. Verifique a conexão e tente de novo.',
      )
    }
  }

  const handleModerar = (id: string) => {
    Alert.alert(
      'Remover comentário indevido',
      'Como professor ou administrador, você pode retirar este comentário público. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            void moderar.mutateAsync(id).catch(() => {
              Alert.alert('Erro', 'Não foi possível remover o comentário.')
            })
          },
        },
      ],
    )
  }

  return (
    <View style={{ marginHorizontal: SCREEN_HORIZONTAL_PADDING }} className="mt-6 pb-2">
      <View className="mb-5 flex-row flex-wrap items-center gap-3">
        {usuarioId ? (
          <Pressable
            onPress={() => toggle.mutate(curtido)}
            disabled={toggle.isPending}
            className="flex-row items-center gap-2 rounded-full border border-primary/20 bg-white px-4 py-2"
          >
            <Heart color={curtido ? '#1c756a' : '#5a7282'} size={18} fill={curtido ? '#1c756a' : 'transparent'} />
            <Text className="font-sans-semibold text-sm text-brand-navy">
              {curtido ? 'Curtida' : 'Curtir obra'}
            </Text>
          </Pressable>
        ) : null}
        <Text className="font-sans text-sm text-text-muted">
          {curtidasCount} {curtidasCount === 1 ? 'curtida' : 'curtidas'}
        </Text>
      </View>

      <PublicCommentsSectionShell
        totalLabel={totalLabel}
        rulesHint={PUBLIC_COMMENT_RULES_HINT}
        isLoading={isLoading}
        composer={
          podeComentar ? (
            <CommentComposerBox
              value={texto}
              onChangeText={setTexto}
              onFocus={scrollToEnd}
              onSubmit={() => void handleComentar()}
              submitting={publicar.isPending}
            />
          ) : undefined
        }
      >
        {comentarios.length > 0 ? (
          <View className="gap-4">
            {comentarios.map((c) => (
              <PublicCommentBubble
                key={c.id}
                nomeCompleto={c.profiles?.nome ?? 'Aluno'}
                texto={c.texto}
                createdAt={c.created_at}
                isMine={c.usuario_id === usuarioId}
                onModerateRemove={
                  isStaff && c.usuario_id !== usuarioId ? () => handleModerar(c.id) : undefined
                }
                moderating={moderar.isPending}
              />
            ))}
          </View>
        ) : (
          <PublicCommentsEmptyState />
        )}
      </PublicCommentsSectionShell>
    </View>
  )
}
