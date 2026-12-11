import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      
      <AuthProvider>
        <CartProvider>
          <Stack screenOptions={{ headerShown: false }}>
            {/* Load thư mục (tabs) */}
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="auth" options={{ presentation: 'containedModal' }} />
            
            {/* Load trang thêm hoa dạng trượt lên */}
            <Stack.Screen 
              name="add-watches" 
              options={{ 
                presentation: 'modal',
                headerShown: true, 
                title: 'Thêm Đồng Hồ Mới' 
              }} 
            />
          </Stack>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}