import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PasswordResetRequestStatus, PasswordResetRequestWithProfile } from '@tcc-sistema/types'
import type { AttendPasswordResetInput } from '@tcc-sistema/schemas'
import { supabase } from '@/lib/supabase'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export function usePasswordResetRequests(filter: PasswordResetRequestStatus | 'all') {
  return useQuery({
    queryKey: ['password-reset-requests', filter],
    queryFn: async () => {
      let query = supabase
        .from('password_reset_requests')
        .select('*, profiles!password_reset_requests_profile_id_fkey(nome, perfil)')
        .order('created_at', { ascending: filter === 'pendente' })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query
      if (error) throw error
      return data as PasswordResetRequestWithProfile[]
    },
  })
}

export function usePendingPasswordResetCount() {
  return useQuery({
    queryKey: ['password-reset-requests', 'pendente-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('password_reset_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pendente')
      if (error) throw error
      return count ?? 0
    },
  })
}

export function useAttendPasswordResetRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { requestId: string; form: AttendPasswordResetInput }) => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) throw new Error('Sessão expirada')

      const res = await fetch(`${supabaseUrl}/functions/v1/admin-reset-password`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: supabaseAnonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          request_id: input.requestId,
          senha_temporaria: input.form.senha_temporaria,
        }),
      })

      const body = (await res.json()) as { error?: string; nome?: string; nome_usuario?: string; senha_temporaria?: string }
      if (!res.ok) throw new Error(body.error ?? 'Não foi possível redefinir a senha')
      return body as { nome: string; nome_usuario: string; senha_temporaria: string }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['password-reset-requests'] })
    },
  })
}