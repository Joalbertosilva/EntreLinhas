import { zodResolver } from '@hookform/resolvers/zod'
import { Redirect, Stack } from 'expo-router'
import { KeyRound, RefreshCw } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import type { PasswordResetRequestStatus, PasswordResetRequestWithProfile } from '@tcc-sistema/types'
import { attendPasswordResetSchema, type AttendPasswordResetInput } from '@tcc-sistema/schemas'
import { A11yScreen } from '@/components/layout/A11yScreen'
import { PlatformBackground } from '@/components/layout/PlatformBackground'
import { ScreenBackHeader } from '@/components/layout/ScreenBackHeader'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  useAttendPasswordResetRequest,
  usePasswordResetRequests,
  usePendingPasswordResetCount,
} from '@/features/admin/usePasswordResetRequests'
import { formatRelativeTime } from '@/lib/formatRelativeTime'
import { SCREEN_HORIZONTAL_PADDING } from '@/lib/layout'
import { isStaffPerfil } from '@/lib/perfilLabels'
import { generateTempPassword } from '@/lib/tempPassword'
import { useStackScreenInsets } from '@/lib/useStackScreenInsets'
import { useAuth } from '@/providers/AuthProvider'

const FILTERS: Array<{ value: PasswordResetRequestStatus | 'all'; label: string }> = [
  { value: 'pendente', label: 'Pendentes' },
  { value: 'atendido', label: 'Atendidos' },
  { value: 'all', label: 'Todos' },
]

export default function PainelAdminScreen() {
  const { profile } = useAuth()
  const { insets, scrollPaddingBottom } = useStackScreenInsets()
  const [filter, setFilter] = useState<PasswordResetRequestStatus | 'all'>('pendente')
  const [attending, setAttending] = useState<PasswordResetRequestWithProfile | null>(null)
  const [delivered, setDelivered] = useState<{
    nome: string
    nome_usuario: string
    senha_temporaria: string
  } | null>(null)

  const { data: requests = [], isLoading } = usePasswordResetRequests(filter)
  const { data: pendentesCount = 0 } = usePendingPasswordResetCount()
  const attend = useAttendPasswordResetRequest()

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AttendPasswordResetInput>({
    resolver: zodResolver(attendPasswordResetSchema),
  })

  const applyGeneratedPassword = () => {
    const senha = generateTempPassword()
    setValue('senha_temporaria', senha, { shouldValidate: true })
    setValue('senha_confirmacao', senha, { shouldValidate: true })
  }

  useEffect(() => {
    if (attending) {
      reset()
      applyGeneratedPassword()
    }
  }, [attending?.id])

  if (!profile || !isStaffPerfil(profile.perfil)) {
    return <Redirect href="/(aluno)/(tabs)" />
  }

  const onSubmit = async (form: AttendPasswordResetInput) => {
    if (!attending) return
    try {
      const data = await attend.mutateAsync({ requestId: attending.id, form })
      setAttending(null)
      setDelivered(data)
    } catch (e) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Não foi possível redefinir a senha.')
    }
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: true }} />
      <A11yScreen>
        <PlatformBackground className="flex-1" style={{ paddingTop: insets.top }}>
          <ScreenBackHeader
            title="Painel administrativo"
            subtitle="Recuperação de senha dos alunos"
          />
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: SCREEN_HORIZONTAL_PADDING,
              paddingBottom: scrollPaddingBottom,
              paddingTop: 8,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <View className="mb-4 flex-row items-start gap-3 rounded-2xl border border-primary/20 bg-white/90 px-4 py-4">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-brand-navy">
                <KeyRound color="#ffffff" size={22} strokeWidth={1.75} />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="font-sans-bold text-base text-brand-navy">Recuperação presencial</Text>
                <Text className="mt-1 font-sans text-sm leading-relaxed text-text-muted">
                  Quando o aluno solicitar em “Esqueci minha senha” no computador, defina uma senha
                  temporária aqui e digite para ele ao lado.
                </Text>
              </View>
            </View>

            <View className="mb-4 flex-row flex-wrap gap-2">
              {FILTERS.map((item) => (
                <Pressable
                  key={item.value}
                  onPress={() => setFilter(item.value)}
                  className={`rounded-full px-4 py-2 ${
                    filter === item.value ? 'bg-brand-navy' : 'border border-border bg-white'
                  }`}
                >
                  <Text
                    className={`font-sans-semibold text-sm ${
                      filter === item.value ? 'text-white' : 'text-text'
                    }`}
                  >
                    {item.label}
                    {item.value === 'pendente' && pendentesCount > 0 ? ` (${pendentesCount})` : ''}
                  </Text>
                </Pressable>
              ))}
            </View>

            {isLoading ? (
              <View className="items-center py-12">
                <ActivityIndicator size="small" color="#1c756a" />
                <Text className="mt-3 font-sans text-sm text-text-muted">Carregando solicitações…</Text>
              </View>
            ) : requests.length === 0 ? (
              <View className="rounded-2xl border border-dashed border-border bg-white/80 px-5 py-10">
                <Text className="text-center font-sans text-sm leading-relaxed text-text-muted">
                  {filter === 'pendente'
                    ? 'Nenhuma solicitação pendente. Quando um aluno usar “Esqueci minha senha”, aparecerá aqui.'
                    : 'Nenhuma solicitação encontrada.'}
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {requests.map((req) => (
                  <View
                    key={req.id}
                    className="rounded-2xl border border-border/80 bg-white px-4 py-4"
                  >
                    <Text className="font-sans-semibold text-base text-text">
                      {req.profiles?.nome ?? '—'}
                    </Text>
                    <Text className="mt-0.5 font-sans text-sm text-text-muted">@{req.nome_usuario}</Text>
                    <Text className="mt-1 font-sans text-xs text-text-muted">
                      Solicitado {formatRelativeTime(req.created_at)}
                    </Text>
                    <View className="mt-2 self-start rounded-full bg-sky px-2.5 py-0.5">
                      <Text className="font-sans-semibold text-[10px] uppercase text-brand-navy">
                        {req.status === 'pendente' ? 'Pendente' : 'Atendido'}
                      </Text>
                    </View>
                    {req.status === 'pendente' ? (
                      <Pressable
                        onPress={() => setAttending(req)}
                        className="mt-3 self-start rounded-full bg-brand-navy px-4 py-2 active:opacity-90"
                      >
                        <Text className="font-sans-semibold text-sm text-white">Atender</Text>
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </PlatformBackground>
      </A11yScreen>

      <Modal visible={Boolean(attending)} animationType="slide" transparent onRequestClose={() => setAttending(null)}>
        <Pressable className="flex-1 justify-end bg-brand-navy/40" onPress={() => setAttending(null)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="rounded-t-3xl bg-white px-5 pb-8 pt-5"
          >
            <Text className="font-sans-bold text-lg text-brand-navy">Atender solicitação</Text>
            <Text className="mt-2 font-sans text-sm leading-relaxed text-text-muted">
              Senha temporária para {attending?.profiles?.nome ?? attending?.nome_usuario}. Entregue
              pessoalmente — o aluno poderá trocá-la depois.
            </Text>

            <Pressable onPress={applyGeneratedPassword} className="mt-4 self-end flex-row items-center gap-1 px-2 py-1">
              <RefreshCw color="#1c756a" size={14} />
              <Text className="font-sans-semibold text-sm text-primary">Gerar outra senha</Text>
            </Pressable>

            <View className="mt-3 gap-3">
              <View>
                <Text className="mb-1 font-sans-semibold text-sm text-text">Senha temporária</Text>
                <Controller
                  control={control}
                  name="senha_temporaria"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} />
                  )}
                />
                {errors.senha_temporaria?.message ? (
                  <Text className="mt-1 font-sans text-xs text-error">{errors.senha_temporaria.message}</Text>
                ) : null}
              </View>
              <View>
                <Text className="mb-1 font-sans-semibold text-sm text-text">Confirmar senha</Text>
                <Controller
                  control={control}
                  name="senha_confirmacao"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} />
                  )}
                />
                {errors.senha_confirmacao?.message ? (
                  <Text className="mt-1 font-sans text-xs text-error">{errors.senha_confirmacao.message}</Text>
                ) : null}
              </View>
            </View>

            <View className="mt-5 flex-row justify-end gap-2">
              <Button variant="outline" label="Cancelar" onPress={() => setAttending(null)} />
              <Button
                variant="brand"
                label={isSubmitting || attend.isPending ? 'Salvando…' : 'Confirmar'}
                loading={isSubmitting || attend.isPending}
                onPress={() => void handleSubmit(onSubmit)()}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={Boolean(delivered)} animationType="fade" transparent onRequestClose={() => setDelivered(null)}>
        <View className="flex-1 items-center justify-center bg-brand-navy/50 px-6">
          <View className="w-full max-w-md rounded-2xl bg-white p-5">
            <Text className="font-sans-bold text-lg text-brand-navy">Senha temporária definida</Text>
            <Text className="mt-2 font-sans text-sm text-text-muted">
              Anote e entregue ao aluno. Esta senha não será exibida novamente.
            </Text>
            {delivered ? (
              <View className="mt-4 rounded-xl border border-border bg-sky-light/40 px-4 py-3">
                <Text className="font-sans text-xs text-text-muted">Aluno</Text>
                <Text className="font-sans-semibold text-text">{delivered.nome}</Text>
                <Text className="mt-2 font-sans text-xs text-text-muted">Usuário</Text>
                <Text className="font-sans-medium text-text">{delivered.nome_usuario}</Text>
                <Text className="mt-2 font-sans text-xs text-text-muted">Senha temporária</Text>
                <Text className="font-sans-bold text-xl text-brand-navy">{delivered.senha_temporaria}</Text>
              </View>
            ) : null}
            <View className="mt-5 items-end">
              <Button variant="brand" label="Entendi" onPress={() => setDelivered(null)} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  )
}