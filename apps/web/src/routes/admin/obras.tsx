import { createFileRoute, Link } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { ScrollReveal } from '@/features/app'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { AdminPaginatedSection } from '@/components/admin/AdminPaginatedSection'
import { NumberedPagination } from '@/components/ui/NumberedPagination'
import { useAdminPagination } from '@/hooks/useAdminPagination'
import { ADMIN_PAGE_SIZES } from '@/lib/adminPagination'
import { supabase } from '@/lib/supabase'

export const Route = createFileRoute('/admin/obras')({
  component: AdminObrasPage,
})

interface ObraAlunoRow {
  id: string
  titulo: string
  descricao: string | null
  updated_at: string
  profiles: { nome: string; nome_usuario: string } | null
}

function AdminObrasPage() {
  const { data: obras = [], isLoading } = useQuery({
    queryKey: ['admin-obras'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('obras')
        .select('id, titulo, descricao, updated_at, profiles(nome, nome_usuario)')
        .eq('status', true)
        .eq('publicado', true)
        .order('updated_at', { ascending: false })

      if (error) throw error
      return (data ?? []).map((row) => ({
        ...row,
        profiles: Array.isArray(row.profiles) ? row.profiles[0] ?? null : row.profiles,
      })) as ObraAlunoRow[]
    },
  })

  const pagination = useAdminPagination(obras, ADMIN_PAGE_SIZES.obras, 'obras')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Obras dos alunos"
        description="Acompanhe as produções da comunidade. Abra a obra para ler e baixar em PDF ou Word."
      />

      <ScrollReveal>
        <Card className="overflow-hidden p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-text-muted">Carregando obras…</p>
          ) : obras.length === 0 ? (
            <p className="p-6 text-sm text-text-muted">
              Nenhuma obra registrada ainda. Quando os alunos começarem a escrever, elas aparecerão
              aqui.
            </p>
          ) : (
            <AdminPaginatedSection page={pagination.page}>
            <ul className="divide-y divide-border">
              {pagination.pageItems.map((obra) => (
                <li key={obra.id} className="px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-text">{obra.titulo}</p>
                      <p className="mt-0.5 text-sm text-text-muted">
                        {obra.profiles?.nome ?? 'Aluno'} · @{obra.profiles?.nome_usuario ?? '—'}
                      </p>
                      {obra.descricao && (
                        <p className="mt-2 line-clamp-2 text-sm text-text-muted">{obra.descricao}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <time className="text-xs text-text-muted" dateTime={obra.updated_at}>
                        {new Date(obra.updated_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </time>
                      <Link to="/app/obras/$obraId" params={{ obraId: obra.id }}>
                        <Button type="button" variant="outline" size="sm" className="gap-1.5">
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                          Ver e baixar
                        </Button>
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {pagination.showPagination ? (
              <NumberedPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                pageSize={pagination.pageSize}
                onPageChange={pagination.goToPage}
              />
            ) : null}
            </AdminPaginatedSection>
          )}
        </Card>
      </ScrollReveal>
    </div>
  )
}
