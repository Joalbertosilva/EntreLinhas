import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { paginateList } from '@/lib/adminPagination'
import { scrollAdminMainToTop } from '@/lib/scrollAdminMainToTop'

export function useAdminPagination<T>(
  items: T[],
  pageSize: number,
  /** Quando filtros/busca mudam, volta para a página 1. */
  resetKey: string,
) {
  const [page, setPage] = useState(1)
  const skipPageScrollRef = useRef(true)
  const nextScrollBehaviorRef = useRef<ScrollBehavior>('smooth')

  useEffect(() => {
    nextScrollBehaviorRef.current = 'instant'
    setPage(1)
    scrollAdminMainToTop('instant')
  }, [resetKey])

  useEffect(() => {
    if (skipPageScrollRef.current) {
      skipPageScrollRef.current = false
      return
    }
    const behavior = nextScrollBehaviorRef.current
    nextScrollBehaviorRef.current = 'smooth'
    scrollAdminMainToTop(behavior)
  }, [page])

  const slice = useMemo(() => paginateList(items, page, pageSize), [items, page, pageSize])

  useEffect(() => {
    if (page > slice.totalPages) {
      setPage(slice.totalPages)
    }
  }, [page, slice.totalPages])

  const goToPage = useCallback(
    (next: number) => {
      const totalPages = Math.max(1, Math.ceil(items.length / pageSize) || 1)
      const clamped = Math.min(Math.max(1, next), totalPages)
      if (clamped === page) return
      setPage(clamped)
    },
    [items.length, page, pageSize],
  )

  return {
    pageItems: slice.items,
    page: slice.page,
    totalPages: slice.totalPages,
    totalItems: slice.total,
    pageSize: slice.pageSize,
    showPagination: slice.showPagination,
    setPage: goToPage,
    goToPage,
  }
}