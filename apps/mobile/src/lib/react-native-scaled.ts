import { TextInput as RNTextInput } from 'react-native-original'
import { Text, TextInput as ScaledTextInput } from '@/components/ui/ScaledPrimitives'

/**
 * Shim do `react-native` para o código do app (via Metro).
 * Não use `export *` — o bundler puxa APIs deprecadas (ex. PushNotificationIOS) e quebra no Expo Go (iOS).
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const RN = require('react-native-original') as typeof import('react-native')

export const ActivityIndicator = RN.ActivityIndicator
export const Alert = RN.Alert
export const BackHandler = RN.BackHandler
export const Dimensions = RN.Dimensions
export const FlatList = RN.FlatList
export const Image = RN.Image
export const Keyboard = RN.Keyboard
export const KeyboardAvoidingView = RN.KeyboardAvoidingView
export const Linking = RN.Linking
export const Modal = RN.Modal
export const Platform = RN.Platform
export const Pressable = RN.Pressable
export const ScrollView = RN.ScrollView
export const StyleSheet = RN.StyleSheet
export const useWindowDimensions = RN.useWindowDimensions
export const View = RN.View

export { Text }

export const TextInput = Object.assign(ScaledTextInput, {
  State: RNTextInput.State,
})

export type {
  ListRenderItem,
  NativeScrollEvent,
  NativeSyntheticEvent,
  PressableProps,
  ScrollViewProps,
  StyleProp,
  TextInputProps,
  TextProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native-original'