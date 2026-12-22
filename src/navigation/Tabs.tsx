import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabParamList } from './types';
import Home from '../screens/Home/Home';
import History from '../screens/History/History';
import Settings from '../screens/Settings/Settings';
import HomeIcon from '../assets/icons/Home';
import HistoryIcon from '../assets/icons/History';
import SettingsIcon from '../assets/icons/Settings';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/fonts';

const Tab = createBottomTabNavigator<TabParamList>();

const Tabs = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingTop: 4,
          backgroundColor: colors.surface,
          borderTopColor: colors.divider,
        },
        tabBarLabelStyle: { fontFamily: fonts.semiBold, fontSize: 11, lineHeight: 16 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{ title: 'Início', tabBarIcon: ({ color }) => <HomeIcon color={color} /> }}
      />
      <Tab.Screen
        name="History"
        component={History}
        options={{ title: 'Histórico', tabBarIcon: ({ color }) => <HistoryIcon color={color} /> }}
      />
      <Tab.Screen
        name="Settings"
        component={Settings}
        options={{ title: 'Configurações', tabBarIcon: ({ color }) => <SettingsIcon color={color} /> }}
      />
    </Tab.Navigator>
  );
};

export default Tabs;
