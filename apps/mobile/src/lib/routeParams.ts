/** Expo Router pode devolver `string | string[]` em parâmetros dinâmicos. */
export function normalizeRouteId(id: string | string[] | undefined): string | undefined {
  if (id == null) return undefined
  const raw = Array.isArray(id) ? id[0] : id
  const trimmed = raw?.trim()
  return trimmed || undefined
}