/** Créditos institucionais — espelhar em `apps/web/src/features/auth/platformCredits.ts`. */

import { getPlatformAppVersionLabel } from '@/lib/appVersion'

/** Versão do binário (EAS / app.json), ex.: `1.0.8 (4)`. */
export const PLATFORM_APP_VERSION = getPlatformAppVersionLabel()

export const PLATFORM_SUPPORT_EMAIL = 'entrelinhas@cesmac.edu.br'

export const PLATFORM_CREDITS = {
  professorsResearchers: ['João Alberto', 'Vanessa Ferry', 'Diogo Nascimento'],
  developers: ['João Alberto'],
  designers: ['Dayane Pontes', 'João Alberto'],
  collaboration: [] as string[],
} as const
