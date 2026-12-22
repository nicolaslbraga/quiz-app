import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface HeaderProps { }

const Header: React.FC<HeaderProps> = () => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.header}>
      <View style={styles.alignment}>
        <View style={styles.avatarIcon} />
        <Text style={styles.title}>
          <Text style={styles.titleVariable}>Olá,</Text> Jessica
        </Text>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '5%',
  },
  alignment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.avatar,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  titleVariable: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
  },
});

export default Header;
