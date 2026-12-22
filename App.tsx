import { StatusBar } from 'expo-status-bar';
import { useFonts, Nunito_400Regular } from '@expo-google-fonts/nunito';
import { Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import Tabs from './src/navigation/Tabs';
import Details from './src/screens/Details/Details';
import Quiz from './src/screens/Quiz/Quiz';
import Result from './src/screens/Result/Result';
import type { RootStackParamList } from './src/navigation/types';
import { ProgressProvider } from './src/progress/ProgressContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <ProgressProvider>
        <Navigation />
      </ProgressProvider>
    </ThemeProvider>
  );
}

function Navigation() {
  const { colors, isDark } = useTheme();
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.divider,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator initialRouteName='Tabs' screenOptions={{ headerShown: false }}>
        <Stack.Screen name='Tabs' component={Tabs} options={{ title: 'Quiz App' }} />
        <Stack.Screen name='Details' component={Details} options={{ title: 'Detalhes do quiz' }} />
        <Stack.Screen name='Quiz' component={Quiz} options={{ title: 'Quiz' }} />
        <Stack.Screen name='Result' component={Result} options={{ title: 'Resultado' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
