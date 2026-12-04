import { z } from 'zod'

/** Texto exibido nos compositores de comentário público (web e mobile). */
export const PUBLIC_COMMENT_RULES_HINT =
  'Comentários respeitosos, sobre a leitura: sem links, telefone, xingamentos ou spam.'

export const PUBLIC_COMMENT_MAX_LENGTH = 2000
export const PUBLIC_COMMENT_MIN_LENGTH = 2

const URL_PATTERN = /(?:https?:\/\/|www\.)\S+/i
const PHONE_PATTERN = /(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?\d{4,5}[-\s]?\d{4}/
const REPEATED_CHAR_PATTERN = /(.)\1{14,}/

/** Termos claramente inadequados em ambiente escolar (comparação por token). */
const BLOCKED_TOKENS = [
  'caralho',
  'porra',
  'merda',
  'buceta',
  'viado',
  'puta',
  'fdp',
  'vsf',
  'arrombado',
  'desgraca',
  'desgraça',
] as const

function normalizeForModeration(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9\s]/g, ' ')
}

function hasBlockedLanguage(text: string): boolean {
  const normalized = normalizeForModeration(text)
  const tokens = new Set(normalized.split(/\s+/).filter(Boolean))
  return BLOCKED_TOKENS.some((term) => {
    const bare = term.normalize('NFD').replace(/\p{M}/gu, '')
    if (tokens.has(bare)) return true
    return normalized.includes(bare)
  })
}

export function validatePublicCommentText(raw: string): { ok: true; value: string } | { ok: false; message: string } {
  const value = raw.trim()
  if (value.length < PUBLIC_COMMENT_MIN_LENGTH) {
    return { ok: false, message: 'Escreva pelo menos 2 caracteres.' }
  }
  if (value.length > PUBLIC_COMMENT_MAX_LENGTH) {
    return { ok: false, message: `O comentário pode ter no máximo ${PUBLIC_COMMENT_MAX_LENGTH} caracteres.` }
  }
  if (URL_PATTERN.test(value)) {
    return { ok: false, message: 'Links não são permitidos em comentários públicos.' }
  }
  if (PHONE_PATTERN.test(value)) {
    return { ok: false, message: 'Não publique números de telefone em comentários.' }
  }
  if (REPEATED_CHAR_PATTERN.test(value)) {
    return { ok: false, message: 'Evite repetir o mesmo caractere em excesso.' }
  }
  if (hasBlockedLanguage(value)) {
    return { ok: false, message: 'Linguagem inadequada não é permitida. Mantenha o respeito à turma.' }
  }
  return { ok: true, value }
}

/** Zod para formulários; mensagem vem de `validatePublicCommentText`. */
export const publicCommentTextSchema = z.string().superRefine((raw, ctx) => {
  const result = validatePublicCommentText(raw)
  if (!result.ok) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: result.message })
  }
})