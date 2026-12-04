import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AdminPaginatedSectionProps {
  page: number
  children: ReactNode
  className?: string
}

/** Anima a troca de página da paginação numerada do admin. */
export function AdminPaginatedSection({ page, children, className }: AdminPaginatedSectionProps) {
  return (
    <div key={page} className={cn('admin-paginated-slice', className)}>
      {children}
    </div>
  )
}