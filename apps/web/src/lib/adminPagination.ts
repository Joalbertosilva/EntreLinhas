/** Tamanhos de página do gerenciador (listas longas → paginação numerada). */
export const ADMIN_PAGE_SIZES = {
  auditoria: 20,
  conteudos: 10,
  usuarios: 15,
  obras: 10,
  alunos: 15,
} as const

export interface PaginatedSlice<T> {
  items: T[]
  page: number
  totalPages: number
  total: number
  pageSize: number
  showPagination: boolean
}

export function paginateList<T>(items: T[], page: number, pageSize: number): PaginatedSlice<T> {
  const total = items.length
  if (total === 0) {
    return { items: [], page: 1, totalPages: 1, total: 0, pageSize, showPagination: false }
  }
  if (total <= pageSize) {
    return { items, page: 1, totalPages: 1, total, pageSize, showPagination: false }
  }
  const totalPages = Math.ceil(total / pageSize)
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    total,
    pageSize,
    showPagination: true,
  }
}

export function paginationRangeLabel(page: number, pageSize: number, total: number): string {
  if (total === 0) return 'Nenhum item'
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  return `${start}–${end} de ${total}`
}

/** Números de página para exibir (com lacunas como null). */
export function buildPageNumberSlots(current: number, totalPages: number): Array<number | null> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const slots: Array<number | null> = [1]
  const left = Math.max(2, current - 1)
  const right = Math.min(totalPages - 1, current + 1)
  if (left > 2) slots.push(null)
  for (let p = left; p <= right; p++) slots.push(p)
  if (right < totalPages - 1) slots.push(null)
  slots.push(totalPages)
  return slots
}