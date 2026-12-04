const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')
const { resolve: resolveRequest } = require('metro-resolver')

const config = getDefaultConfig(__dirname)
const projectRoot = __dirname
const obraExportNative = path.resolve(projectRoot, '../../packages/obra-export/src/index.native.ts')

config.server = {
  ...config.server,
  port: 8081,
}
const scaledRnEntry = path.resolve(projectRoot, 'src/lib/react-native-scaled.ts')

/** Só o código do app usa Text/Input escalados — dependências precisam do RN real (ex.: TextInput.State no RNGH). */
function isMobileAppSource(originModulePath) {
  if (!originModulePath.startsWith(`${projectRoot}${path.sep}`)) return false
  return !originModulePath.includes(`${path.sep}node_modules${path.sep}`)
}

config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  buffer: require.resolve('buffer/'),
  'react-native-original': path.resolve(projectRoot, 'node_modules/react-native'),
}

const defaultResolveRequest = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-original') {
    return resolveRequest(context, 'react-native', platform)
  }

  if (moduleName === '@tcc-sistema/obra-export') {
    return {
      filePath: obraExportNative,
      type: 'sourceFile',
    }
  }

  if (moduleName === 'pdfmake' || moduleName.startsWith('pdfmake/')) {
    return {
      filePath: path.resolve(projectRoot, 'src/lib/obraExportPdfStub.ts'),
      type: 'sourceFile',
    }
  }

  if (moduleName === 'react-native' && isMobileAppSource(context.originModulePath)) {
    return {
      filePath: scaledRnEntry,
      type: 'sourceFile',
    }
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform)
  }

  return resolveRequest(context, moduleName, platform)
}

module.exports = withNativeWind(config, { input: './global.css' })