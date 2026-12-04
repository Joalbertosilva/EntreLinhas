import { TextInput as RNTextInput } from 'react-native-original'
import { Text, TextInput as ScaledTextInput } from '@/components/ui/ScaledPrimitives'

export * from 'react-native-original'
export { Text }

// Bibliotecas (ex. gesture-handler) usam TextInput.State — repassar do RN original.
export const TextInput = Object.assign(ScaledTextInput, {
  State: RNTextInput.State,
})
