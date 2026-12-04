# Gerar APK Android (testes no celular)

Build na nuvem **Expo (EAS)** — plano **Free**: cerca de **15 builds Android/mês**. O projeto já está ligado em [expo.dev → @137588/entrelinhas](https://expo.dev/accounts/137588/projects/entrelinhas).

## Pré-requisitos (uma vez)

1. Login (já costuma estar ok):

   ```bash
   cd tcc-sistema
   pnpm mobile:login
   pnpm mobile:whoami
   ```

2. **Variáveis do Supabase no EAS** (o `.env` local **não** vai sozinho para a nuvem):

   ```bash
   cd apps/mobile
   cp .env.example .env   # se ainda não tiver — mesmo anon key da web
   pnpm exec eas env:push --environment preview --path .env
   ```

   Ou crie manualmente no site Expo → projeto **entrelinhas** → **Environment variables** → ambiente **preview**.

   Obrigatórias:

   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`

   Opcional: `EXPO_PUBLIC_WEB_URL` (IP da máquina se o app abrir links da web).

## Testar layout antes de outro build EAS

Mudanças de tela/fonte são só JavaScript — valide no dia a dia com:

```bash
pnpm mobile:dev
```

(Expo Go no iPhone/Android na mesma rede.) Só depois de ok, gere novo APK.

O script `pnpm mobile:build:apk` usa **`--no-wait`**: sobe o build e você fecha o terminal; acompanhe em expo.dev → Builds. No fim, **não** escolha instalar no emulador (pede `adb`).

## Gerar o APK

### Primeira vez (só uma vez)

O EAS precisa criar o **keystore Android** da assinatura. Rode **no seu terminal** (modo interativo — escolha “Let Expo handle credentials” / deixar a Expo gerenciar):

```bash
cd tcc-sistema
pnpm mobile:build:apk
```

Responda às perguntas na primeira execução. Nas próximas, o comando segue sem pedir keystore de novo.

### Builds seguintes

Na **raiz** do monorepo:

```bash
pnpm mobile:build:apk
```

Ou direto em `apps/mobile`:

```bash
pnpm exec eas build --profile preview --platform android
```

- Perfil **`preview`** → saída **APK** (instala direto, sem Play Store).
- Acompanhe o link no terminal ou em [expo.dev](https://expo.dev) → **Builds**.
- Quando terminar: **Download** → transfira para o Android → abra o arquivo (permita “fontes desconhecidas” se o sistema pedir).

**Não** aparece uma pasta `apk/` no projeto: o binário é gerado nos servidores da Expo; você baixa o `.apk` pelo link (ou em expo.dev → Builds). Para APK local no disco, use build local com Android Studio (`pnpm mobile:run:android`).

No pnpm 11+, builds de dependências são controlados em `pnpm-workspace.yaml` → `allowBuilds` (`dtrace-provider: false`, `esbuild: true`).

## Instalar via USB (opcional)

```bash
adb install -r ~/Downloads/build-xxxxx.apk
```

## Alternativa 100% local (sem cota EAS)

Requer **Android Studio** + SDK:

```bash
pnpm mobile:run:android
```

Gera e instala um **dev build** no aparelho/emulador (não é o mesmo fluxo do APK “preview”, mas serve para testar nativo).

## Perfis no `eas.json`

| Perfil       | Android      | Uso                          |
|-------------|--------------|------------------------------|
| `preview`   | **APK**      | Testes internos / automação  |
| `production`| App Bundle   | Google Play (futuro)         |

## Problemas comuns

| Sintoma | O que fazer |
|--------|-------------|
| Login falha no APK | Conferir `env:push` / variáveis em **preview** |
| Build falha no monorepo | `eas-build-pre-install` instala da raiz; não envie `android/` local (`.easignore`) |
| Gradle `mergeReleaseResources` / AAPT | Capas em `apps/mobile/assets/images/*.png` têm de ser **PNG real** (`file arquivo.png` — não pode ser JPEG com extensão `.png`). |
| Gradle “unknown error” (outros) | Fase **Run gradlew** no expo.dev. `.easignore` evita `android/` local; `eas-build-pre-install` → `scripts/eas-mobile-pre-install.sh`. |
| Fila demorada | Plano free = prioridade baixa; aguarde ou use build local |
| Upload falha (`git clone` 128 / cota disco) | `/tmp` cheio: `df -h /tmp` e opcional `rm -rf /tmp/cursor-sandbox-cache`. O script usa `TMPDIR` em `../.eas-upload-tmp` (fora do repo) |
| Upload EINVAL (subdirectory of self) | Não defina `TMPDIR` dentro de `tcc-sistema/` — o script já aponta para a pasta pai |