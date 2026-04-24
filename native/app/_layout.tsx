// バックグラウンドタスクの登録（最初にインポート）
import '../lib/locationTask'

import { useEffect } from 'react'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { TamaguiProvider } from 'tamagui'
import { ToastProvider, ToastViewport } from '@tamagui/toast'
import tamaguiConfig from '../tamagui.config'
import { useFonts } from 'expo-font'
import { FontAwesome } from '@expo/vector-icons'

import { NativeTRPCProvider } from '../lib/trpc'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { DebugNavigation } from '../components/DebugNavigation'

export { ErrorBoundary } from 'expo-router'

export const unstable_settings = {
  initialRouteName: '(public)'
}

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font
  })

  useEffect(() => {
    if (error) throw error
  }, [error])

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync()
    }
  }, [loaded])

  return (
    <TamaguiProvider config={tamaguiConfig}>
      <ToastProvider>
        <GestureHandlerRootView>
          <NativeTRPCProvider>
            <Stack screenOptions={{ headerShown: false }} />
            <ToastViewport />
            <DebugNavigation />
          </NativeTRPCProvider>
        </GestureHandlerRootView>
      </ToastProvider>
    </TamaguiProvider>
  )
}
