import { LinearGradient } from 'expo-linear-gradient'
import { useRouter, type Href } from 'expo-router'
import { ChevronRight, Info, LogOut, X } from 'lucide-react-native'
import { useCallback, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ReaderProfileAvatar } from '@/features/app/ReaderProfileAvatar'
import { useAlunoProgress } from '@/features/progress/useAlunoProgress'
import { ProfileMenuItem } from '@/components/ui/ProfileMenuItem'
import { useAppShell } from '@/components/layout/AppShellProvider'
import { useAccessibility } from '@/features/accessibility/AccessibilityProvider'
import {
  ACCOUNT_MENU_ITEMS,
  ADMIN_ACCOUNT_ITEM,
  PERFIL_LABELS,
} from '@/features/app/accountMenu'
import { isStaffPerfil } from '@/lib/perfilLabels'
import { useAuth } from '@/providers/AuthProvider'

const SHEET_HEADER_BLOCK = 44

export function AccountSheet() {
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const router = useRouter()
  const { profile, signOut } = useAuth()
  const { data: progress } = useAlunoProgress(profile?.id)
  const { accountOpen, closeAccount } = useAppShell()
  const { setModeEnabled } = useAccessibility()
  const [scrollEnabled, setScrollEnabled] = useState(false)
  const [menuScrollMaxHeight, setMenuScrollMaxHeight] = useState<number | undefined>(undefined)

  const sheetMaxHeight = Math.round(windowHeight - insets.top - 12)
  const sheetBottomPad = Math.max(insets.bottom, 12)
  const sheetTopPad = 8

  const onMenuContentSize = useCallback(
    (_width: number, contentHeight: number) => {
      const chrome = SHEET_HEADER_BLOCK + sheetTopPad + sheetBottomPad
      const available = sheetMaxHeight - chrome
      const overflows = contentHeight > available + 2
      setScrollEnabled(overflows)
      setMenuScrollMaxHeight(overflows ? available : undefined)
    },
    [sheetBottomPad, sheetMaxHeight, sheetTopPad],
  )

  if (!profile) return null

  const perfilLabel = PERFIL_LABELS[profile.perfil]
  const isStaff = isStaffPerfil(profile.perfil)
  const menuItems = [
    ...ACCOUNT_MENU_ITEMS.filter((item) => item.href !== '/(aluno)/perfil' && item.href !== '/(aluno)/sobre'),
    ...(isStaff ? [ADMIN_ACCOUNT_ITEM] : []),
  ]

  const handleSignOut = async () => {
    closeAccount()
    await signOut()
    router.replace('/(auth)/login')
  }

  const goTo = (href: Href) => {
    closeAccount()
    router.push(href)
  }

  const handleItem = (item: (typeof menuItems)[number]) => {
    if (item.action === 'accessibility') {
      closeAccount()
      setModeEnabled(true)
      return
    }
    goTo(item.href as Href)
  }

  return (
    <Modal visible={accountOpen} animationType="slide" transparent onRequestClose={closeAccount}>
      <Pressable className="flex-1 justify-end bg-brand-navy/45" onPress={closeAccount}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{ width: '100%', maxHeight: sheetMaxHeight }}
          className="overflow-hidden rounded-t-[28px] bg-[#f4f8f7]"
        >
          <LinearGradient
            colors={['#dcefea', '#eef9f6', '#f4f8f7']}
            locations={[0, 0.55, 1]}
            style={{
              paddingTop: sheetTopPad,
              paddingBottom: sheetBottomPad,
            }}
          >
            <View className="flex-row items-center justify-between px-4 pb-1 pt-0.5">
              <Text className="font-sans-semibold text-[11px] uppercase tracking-wider text-primary/90">
                Minha conta
              </Text>
              <Pressable
                onPress={closeAccount}
                accessibilityLabel="Fechar"
                className="h-8 w-8 items-center justify-center rounded-full bg-white/80 active:opacity-80"
              >
                <X color="#1a3342" size={17} strokeWidth={2} />
              </Pressable>
            </View>

            <ScrollView
              style={menuScrollMaxHeight != null ? { maxHeight: menuScrollMaxHeight } : undefined}
              scrollEnabled={scrollEnabled}
              bounces={scrollEnabled}
              showsVerticalScrollIndicator={scrollEnabled}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              onContentSizeChange={onMenuContentSize}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 4, flexGrow: 0 }}
            >
              <Pressable
                onPress={() => goTo('/(aluno)/perfil')}
                accessibilityRole="button"
                accessibilityLabel="Abrir minha conta"
                className="flex-row items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-3.5 py-3 active:bg-primary-light/20"
              >
                <ReaderProfileAvatar
                  name={profile.nome}
                  imageUrl={profile.avatar_url}
                  nivel={progress?.nivel}
                  showLevelBadge={progress != null}
                  size="sm"
                />
                <View className="min-w-0 flex-1">
                  <Text className="font-sans-bold text-base text-brand-navy" numberOfLines={1}>
                    {profile.nome}
                  </Text>
                  <Text className="mt-0.5 font-sans text-xs text-text-muted" numberOfLines={1}>
                    @{profile.nome_usuario} · {perfilLabel}
                  </Text>
                </View>
                <ChevronRight color="#94a3b8" size={17} />
              </Pressable>

              <View className="mt-2.5 overflow-hidden rounded-2xl border border-border/70 bg-white">
                <Pressable
                  onPress={() => goTo('/(aluno)/sobre')}
                  accessibilityRole="button"
                  accessibilityLabel="Sobre o aplicativo. Créditos, versão e suporte"
                  className="flex-row items-center gap-2.5 border-b border-border/60 px-3.5 py-2.5 active:bg-primary-light/15"
                >
                  <View className="h-8 w-8 items-center justify-center rounded-lg bg-primary-light">
                    <Info color="#1c756a" size={16} strokeWidth={1.75} />
                  </View>
                  <Text className="min-w-0 flex-1 font-sans-medium text-sm text-brand-navy" numberOfLines={1}>
                    Sobre o aplicativo
                  </Text>
                  <ChevronRight color="#94a3b8" size={15} />
                </Pressable>

                {menuItems.map((item, index) => (
                  <ProfileMenuItem
                    key={item.label}
                    variant="list"
                    density="compact"
                    icon={item.icon}
                    label={item.label}
                    hint={item.hint}
                    onPress={() => handleItem(item)}
                    isLast={index === menuItems.length - 1}
                  />
                ))}
              </View>

              <Pressable
                onPress={() => void handleSignOut()}
                className="mt-2.5 flex-row items-center justify-center gap-2 rounded-2xl border border-border/80 bg-white py-3 active:bg-primary-light/25"
              >
                <LogOut color="#5a7282" size={17} strokeWidth={1.75} />
                <Text className="font-sans-semibold text-sm text-text-muted">Sair da conta</Text>
              </Pressable>
            </ScrollView>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  )
}