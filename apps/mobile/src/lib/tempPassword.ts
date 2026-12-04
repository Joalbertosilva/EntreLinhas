/** Gera senha temporária legível (sem caracteres ambíguos). */
export function generateTempPassword(length = 10): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let result = ''
  const array = new Uint32Array(length)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(array)
  } else {
    for (let i = 0; i < length; i++) {
      array[i] = Math.floor(Math.random() * 0xffffffff)
    }
  }
  for (let i = 0; i < length; i++) {
    result += chars[array[i]! % chars.length]
  }
  return result
}