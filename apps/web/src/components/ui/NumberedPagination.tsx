import { ChevronLeft, ChevronRight } from 'lucide-react'
import { buildPageNumberSlots, paginationRangeLabel } from '@/lib/adminPagination'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface NumberedPaginationProps {
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  className?: string
}

export function NumberedPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className,
}: NumberedPaginationProps) {
  if (totalPages <= 1) return null

  const slots = buildPageNumberSlots(page, totalPages)

  return (
    <nav
      className={cn(
        'flex flex-col gap-3 border-t border-border/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
      aria-label="Paginação"
    >
      <p className="text-xs text-text-muted tabular-nums">
        {paginationRangeLabel(page, pageSize, totalItems)}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {slots.map((slot, index) =>
          slot === null ? (
            <span key={`gap-${index}`} className="px-1 text-sm text-text-muted" aria-hidden>
              …
            </span>
          ) : (
            <Button
              key={slot}
              type="button"
              size="sm"
              variant={slot === page ? 'primary' : 'outline'}
              className="min-w-9 tabular-nums"
              onClick={() => onPageChange(slot)}
              aria-label={`Página ${slot}`}
              aria-current={slot === page ? 'page' : undefined}
            >
              {slot}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Próxima página"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  )
}