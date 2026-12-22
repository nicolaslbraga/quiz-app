import { StatusBar } from 'expo-status-bar';
import { useFonts, Nunito_400Regular } from '@expo-google-fonts/nunito';
import { Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import Tabs from './src/navigation/Tabs';
import Details from './src/screens/Details/Details';
import Quiz from './src/screens/Quiz/Quiz';
import Result from './src/screens/Result/Result';
import ChangeEmail from './src/screens/Settings/ChangeEmail';
import ChangePassword from './src/screens/Settings/ChangePassword';
import QuizEditor from './src/screens/Admin/QuizEditor';
import Quizzes from './src/screens/Admin/Quizzes';
import Users from './src/screens/Admin/Users';
import Login from './src/screens/Auth/Login';
import Register from './src/screens/Auth/Register';
import ForgotPassword from './src/screens/Auth/ForgotPassword';
import ResetPassword from './src/screens/Auth/ResetPassword';
import type { AuthStackParamList, RootStackParamList } from './src/navigation/types';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { QuizzesProvider } from './src/quizzes/QuizzesContext';
import { ProgressProvider } from './src/progress/ProgressContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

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
      <AuthProvider>
        <Navigation />
      </AuthProvider>
    </ThemeProvider>
  );
}

function Navigation() {
  const { user } = useAuth();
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
      {user ? <MainNavigator userId={user.id} /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name='Login' component={Login} options={{ title: 'Entrar' }} />
      <AuthStack.Screen name='Register' component={Register} options={{ title: 'Criar conta' }} />
      <AuthStack.Screen name='ForgotPassword' component={ForgotPassword} options={{ title: 'Esqueci minha senha' }} />
      <AuthStack.Screen name='ResetPassword' component={ResetPassword} options={{ title: 'Criar nova senha' }} />
    </AuthStack.Navigator>
  );
}

function MainNavigator({ userId }: { userId: number }) {
  return (
    <QuizzesProvider>
      <ProgressProvider key={userId} userId={userId}>
        <Stack.Navigator initialRouteName='Tabs' screenOptions={{ headerShown: false }}>
          <Stack.Screen name='Tabs' component={Tabs} options={{ title: 'Quiz App' }} />
          <Stack.Screen name='Details' component={Details} options={{ title: 'Detalhes do quiz' }} />
          <Stack.Screen name='Quiz' component={Quiz} options={{ title: 'Quiz' }} />
          <Stack.Screen name='Result' component={Result} options={{ title: 'Resultado' }} />
          <Stack.Screen name='ChangeEmail' component={ChangeEmail} options={{ title: 'Mudar e-mail' }} />
          <Stack.Screen name='ChangePassword' component={ChangePassword} options={{ title: 'Mudar senha' }} />
          <Stack.Screen name='Users' component={Users} options={{ title: 'Usuários' }} />
          <Stack.Screen name='Quizzes' component={Quizzes} options={{ title: 'Quizzes' }} />
          <Stack.Screen name='QuizEditor' component={QuizEditor} options={{ title: 'Editor de quiz' }} />
        </Stack.Navigator>
      </ProgressProvider>
    </QuizzesProvider>
  );
}
