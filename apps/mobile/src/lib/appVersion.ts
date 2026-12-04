import Constants from 'expo-constants'
import { Platform } from 'react-native'

/** Versão nativa (app.json / EAS), não a string estática do web. */
export function getPlatformAppVersionLabel(): string {
  const version = Constants.expoConfig?.version ?? '—'
  if (Platform.OS === 'android') {
    const code = Constants.expoConfig?.android?.versionCode
    if (typeof code === 'number') {
      return `${version} (${code})`
    }
  }
  return version
}