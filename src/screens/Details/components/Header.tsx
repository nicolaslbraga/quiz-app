import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ArrowBack from '../../../assets/icons/ArrowBack';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface HeaderProps { }

const Header: React.FC<HeaderProps> = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.header}>
      <View style={styles.alignment}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar">
          <ArrowBack />
        </TouchableOpacity>
        <Text style={styles.title}>Detalhes do quiz</Text>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 24,
  },
  alignment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
});

export default Header;
